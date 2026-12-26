from concurrent.futures import ThreadPoolExecutor

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import connection
from rest_framework.test import APIClient

# transaction=True: real commits, so that row locks behave as in production.
pytestmark = pytest.mark.django_db(transaction=True)


def add(client, headers, product, quantity):
    body = {"product_id": product["id"], "quantity": quantity}
    return client.post("/cart/items", body, format="json", headers=headers)


def stock(client, product):
    return client.get(f"/products/{product['id']}").json()["stock"]


def test_checkout_splits_order_by_producer(client, login, make_product):
    p1, p2 = login("p1@example.com", "PRODUCER"), login("p2@example.com", "PRODUCER")
    buyer = login("c@example.com", "CUSTOMER")
    tomatoes = make_product(p1)
    bread = make_product(p2, name="Pain", unit="UNITE", is_fresh=False, stock_threshold="0")
    add(client, buyer, tomatoes, "1.5")
    add(client, buyer, bread, "2")

    response = client.post("/orders", headers=buyer)

    assert response.status_code == 201, response.text
    order = response.json()
    assert len(order["sub_orders"]) == 2
    # 1.5 kg x 60.00 (40 % off) + 2 x 100.00. The discount holds although
    # the stock falls under the threshold because of this very purchase.
    assert order["total"] == "290.00"
    assert stock(client, tomatoes) == "18.500"
    assert client.get("/cart", headers=buyer).json()["items"] == []

    mine = client.get("/producer/sub-orders", headers=p1).json()
    assert len(mine) == 1 and mine[0]["total"] == "90.00"
    other_id = client.get("/producer/sub-orders", headers=p2).json()[0]["id"]
    assert client.get(f"/producer/sub-orders/{other_id}", headers=p1).status_code == 404


def test_failed_checkout_changes_nothing(client, login, make_product):
    producer = login("p@example.com", "PRODUCER")
    buyer = login("c@example.com", "CUSTOMER")
    first = make_product(producer)
    second = make_product(producer, name="Oranges")
    add(client, buyer, first, "2")
    add(client, buyer, second, "5")
    client.patch(f"/products/{second['id']}", {"stock": "1"}, format="json", headers=producer)

    assert client.post("/orders", headers=buyer).status_code == 409
    assert client.get("/orders", headers=buyer).json() == []
    assert stock(client, first) == "20.000"
    assert len(client.get("/cart", headers=buyer).json()["items"]) == 2


def test_cancelling_restores_stock_only_once(client, login, make_product):
    producer = login("p@example.com", "PRODUCER")
    buyer = login("c@example.com", "CUSTOMER")
    product = make_product(producer)
    add(client, buyer, product, "3")
    sub_id = client.post("/orders", headers=buyer).json()["sub_orders"][0]["id"]
    url = f"/producer/sub-orders/{sub_id}/status"

    assert (
        client.patch(url, {"status": "ANNULEE"}, format="json", headers=producer).status_code == 200
    )
    assert (
        client.patch(url, {"status": "ANNULEE"}, format="json", headers=producer).status_code == 409
    )
    assert stock(client, product) == "20.000"


def test_two_customers_cannot_buy_the_same_last_stock(client, login, make_product):
    producer = login("p@example.com", "PRODUCER")
    buyers = [login(f"c{i}@example.com", "CUSTOMER") for i in range(2)]
    product = make_product(producer, stock="1")
    for buyer in buyers:
        add(client, buyer, product, "1")

    def order(headers):
        try:
            return APIClient().post("/orders", headers=headers).status_code
        finally:
            connection.close()

    with ThreadPoolExecutor(2) as pool:
        codes = list(pool.map(order, buyers))

    assert sorted(codes) == [201, 409]
    assert stock(client, product) == "0.000"


def test_security_rules(client, login, make_product):
    owner = login("p1@example.com", "PRODUCER")
    intruder = login("p2@example.com", "PRODUCER")
    buyer = login("c@example.com", "CUSTOMER")
    product = make_product(owner)
    url = f"/products/{product['id']}"

    assert client.get("/cart").status_code == 401
    assert client.get("/cart", headers={"Authorization": "Bearer fake"}).status_code == 401
    assert client.get("/cart", headers=owner).status_code == 403
    assert client.post("/products", {}, format="json", headers=buyer).status_code == 403
    assert client.patch(url, {"price": "1.00"}, format="json", headers=intruder).status_code == 404
    assert client.delete(url, headers=intruder).status_code == 404
    assert client.patch(url, {"price": None}, format="json", headers=owner).status_code == 422


PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 20


def test_the_calls_made_by_the_frontend(client, login, make_product):
    producer = login("p@example.com", "PRODUCER")
    buyer = login("c@example.com", "CUSTOMER")
    product = make_product(producer, name="Tomates", stock_threshold="0")
    url = f"/products/{product['id']}"

    # "Mes produits": the list, then "Enregistrer", which resends the unit and the day
    assert len(client.get("/products/mine", headers=producer).json()) == 1
    body = {key: product[key] for key in ("name", "unit", "is_fresh", "harvest_date")}
    body |= {"price": "200.00", "stock": "10"}
    saved = client.put(url, body, format="json", headers=producer)
    assert saved.status_code == 200, saved.content
    assert saved.json()["final_price"] == "120.00" and saved.json()["discounted"]

    # Photo upload and display
    photo = SimpleUploadedFile("a.png", PNG, "image/png")
    sent = client.put(f"{url}/image", {"image": photo}, format="multipart", headers=producer)
    assert sent.status_code == 200, sent.content
    shown = client.get(sent.json()["image_url"])
    assert shown.content == PNG and shown["Content-Type"] == "image/png"
    fake = SimpleUploadedFile("a.png", b"<script>", "image/png")
    refused = client.put(f"{url}/image", {"image": fake}, format="multipart", headers=producer)
    assert refused.status_code == 422

    # "Panier": the browser sends its cart with numbers
    cart = {"items": [{"product_id": product["id"], "quantity": 1.5}]}
    assert client.post("/orders", cart, format="json", headers=buyer).status_code == 201

    # "Commandes": same address for both roles
    [lot] = client.get("/sub-orders", headers=buyer).json()
    assert lot["status"] == "EN_ATTENTE" and lot["total"] == "180.00"
    assert lot["producer_name"] == "Test" and lot["items"][0]["unit"] == "KG"
    address = f"/sub-orders/{lot['id']}"
    change = {"status": "CONFIRMEE"}
    assert client.patch(address, change, format="json", headers=buyer).status_code == 403
    done = client.patch(address, change, format="json", headers=producer)
    assert done.json()["status"] == "CONFIRMEE"
