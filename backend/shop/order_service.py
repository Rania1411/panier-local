from django.db import transaction

from catalog.repositories import lock_products
from common.errors import NotFound
from shop import repositories
from shop.models import SubOrder
from shop.order_status import check_transition


def customer_order(customer_id: int, order_id: int):
    order = repositories.customer_orders(customer_id).filter(id=order_id).first()
    if order is None:
        raise NotFound("Commande introuvable.")
    return order


def producer_sub_order(producer_id: int, sub_order_id: int) -> SubOrder:
    sub_order = repositories.producer_sub_orders(producer_id).filter(id=sub_order_id).first()
    if sub_order is None:
        raise NotFound("Lot introuvable.")
    return sub_order


@transaction.atomic
def change_status(producer_id: int, sub_order_id: int, new: str) -> SubOrder:
    # The lock stops two simultaneous cancellations from restoring stock twice.
    sub_order = (
        SubOrder.objects.select_for_update()
        .filter(id=sub_order_id, producer_id=producer_id)
        .first()
    )
    if sub_order is None:
        raise NotFound("Lot introuvable.")
    check_transition(sub_order.status, new)
    if new == SubOrder.Status.CANCELLED:
        items = list(sub_order.items.all())
        locked = lock_products([item.product_id for item in items])
        for item in items:
            product = locked[item.product_id]
            product.stock += item.quantity
            product.save(update_fields=["stock"])
    sub_order.status = new
    sub_order.save(update_fields=["status"])
    return producer_sub_order(producer_id, sub_order_id)
