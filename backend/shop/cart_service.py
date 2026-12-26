from decimal import Decimal

from django.db import transaction

from catalog.models import Product
from catalog.pricing import current_price, round_money
from catalog.quantities import validate_quantity
from common.errors import Conflict, NotFound
from shop import repositories
from shop.models import CartItem


def view(customer_id: int) -> dict:
    cart = repositories.get_cart(customer_id)
    lines, total = [], Decimal("0.00")
    for item in repositories.cart_items(cart):
        price, _ = current_price(item.product)  # the cart always shows today's price
        line_total = round_money(price * item.quantity)
        total += line_total
        lines.append(
            {
                "id": item.id,
                "product_id": item.product_id,
                "name": item.product.name,
                "quantity": item.quantity,
                "unit_price": price,
                "line_total": line_total,
                "is_available": item.product.is_active and item.product.stock >= item.quantity,
            }
        )
    return {"items": lines, "total": total}


def _check(product: Product, quantity: Decimal) -> None:
    validate_quantity(product.sale_type, quantity)
    if quantity > product.stock:
        raise Conflict(f"Stock insuffisant pour {product.name}.")


@transaction.atomic
def add_item(customer_id: int, product_id: int, quantity: Decimal) -> dict:
    cart = repositories.get_cart(customer_id, lock=True)
    product = Product.objects.filter(id=product_id, is_active=True).first()
    if product is None:
        raise NotFound("Produit introuvable.")
    validate_quantity(product.sale_type, quantity)
    item = cart.items.filter(product=product).first()
    # Adding the same product twice increases the line instead of duplicating it.
    new_quantity = quantity + (item.quantity if item else 0)
    _check(product, new_quantity)
    if item:
        item.quantity = new_quantity
        item.save()
    else:
        CartItem.objects.create(cart=cart, product=product, quantity=quantity)
    return view(customer_id)


def _own_item(customer_id: int, item_id: int) -> CartItem:
    cart = repositories.get_cart(customer_id, lock=True)
    item = repositories.cart_items(cart).filter(id=item_id).first()
    if item is None:
        raise NotFound("Article introuvable.")
    return item


@transaction.atomic
def update_item(customer_id: int, item_id: int, quantity: Decimal) -> dict:
    item = _own_item(customer_id, item_id)
    if not item.product.is_active:
        raise Conflict(f"{item.product.name} n’est plus disponible.")
    _check(item.product, quantity)
    item.quantity = quantity
    item.save()
    return view(customer_id)


@transaction.atomic
def remove_item(customer_id: int, item_id: int) -> dict:
    _own_item(customer_id, item_id).delete()
    return view(customer_id)
