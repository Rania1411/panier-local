"""The core of the project: one cart -> one order -> one sub-order per producer."""

from collections import defaultdict
from decimal import Decimal
from types import SimpleNamespace

from django.db import transaction
from django.utils import timezone

from catalog.pricing import current_price, round_money
from catalog.quantities import validate_quantity
from catalog.repositories import lock_products
from common.errors import BadRequest, Conflict
from shop import repositories
from shop.models import Order, OrderItem, SubOrder


def group_by_producer(lines: list) -> dict[int, list]:
    """lines is a list of (cart_item, product) pairs."""
    groups = defaultdict(list)
    for item, product in lines:
        groups[product.producer_id].append((item, product))
    return dict(groups)


def merge_lines(requested: list[dict]) -> list:
    """The same product sent twice becomes one line."""
    quantities = defaultdict(Decimal)
    for line in requested:
        quantities[line["product_id"]] += line["quantity"]
    return [SimpleNamespace(product_id=key, quantity=value) for key, value in quantities.items()]


@transaction.atomic  # any exception below cancels EVERY change made here
def checkout(customer_id: int, requested: list[dict] | None = None) -> Order:
    """`requested` is the cart kept by the browser; without it, the server cart is used.

    Prices always come from the database, never from the request.
    """
    cart = repositories.get_cart(customer_id, lock=True)
    items = merge_lines(requested) if requested else list(cart.items.all())
    if not items:
        raise BadRequest("Votre panier est vide.")

    locked = lock_products([item.product_id for item in items])
    if any(item.product_id not in locked for item in items):
        raise Conflict("Un produit du panier n’existe plus.")
    lines = [(item, locked[item.product_id]) for item in items]
    for item, product in lines:
        if not product.is_active:
            raise Conflict(f"{product.name} n’est plus disponible.")
        validate_quantity(product.sale_type, item.quantity)
        if item.quantity > product.stock:
            raise Conflict(f"Stock insuffisant pour {product.name}.")

    now = timezone.now()
    order = Order.objects.create(customer_id=customer_id)
    for producer_id, producer_lines in group_by_producer(lines).items():
        sub_order = SubOrder.objects.create(order=order, producer_id=producer_id)
        for item, product in producer_lines:
            # Price first: reducing the stock first could remove the discount.
            unit_price, percent = current_price(product, now)
            line_total = round_money(unit_price * item.quantity)
            OrderItem.objects.create(
                sub_order=sub_order,
                product=product,
                product_name=product.name,
                quantity=item.quantity,
                base_price=product.price,
                discount_percent=percent,
                unit_price=unit_price,
                line_total=line_total,
            )
            sub_order.subtotal += Decimal(line_total)
            product.stock -= item.quantity
            product.save(update_fields=["stock"])
        sub_order.save(update_fields=["subtotal"])
        order.total += sub_order.subtotal
    order.save(update_fields=["total"])
    if not requested:
        cart.items.all().delete()
    return order
