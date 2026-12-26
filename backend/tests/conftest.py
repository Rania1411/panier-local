from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient


@pytest.fixture
def client():
    return APIClient()  # sends requests to the app without starting a server


@pytest.fixture
def login(client):
    def _login(email, role):
        role = {"CUSTOMER": "CLIENT", "PRODUCER": "PRODUCTEUR"}[role]
        body = {"email": email, "password": "password123", "name": "Test", "role": role}
        assert client.post("/auth/register", body, format="json").status_code == 201
        credentials = {"email": email, "password": "password123"}
        response = client.post("/auth/login", credentials, format="json")
        return {"Authorization": f"Bearer {response.json()['token']}"}

    return _login


@pytest.fixture
def make_product(client):
    def _make(headers, **changes):
        body = {
            "name": "Tomates",
            "unit": "KG",
            "price": "100.00",
            "stock": "20",
            "stock_threshold": "19",
            "is_fresh": True,
            "harvest_date": (timezone.localdate() - timedelta(days=3)).isoformat(),
        } | changes
        response = client.post("/products", body, format="json", headers=headers)
        assert response.status_code == 201, response.content
        return response.json()

    return _make
