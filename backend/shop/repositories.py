"""Database queries for carts and orders."""

from django.db.models import Prefetch

from shop.models import Cart, Order, OrderItem, SubOrder


def get_cart(customer_id: int, lock: bool = False) -> Cart:
    """lock=True makes simultaneous requests on one cart run one after the other."""
    carts = Cart.objects.select_for_update() if lock else Cart.objects
    return carts.get(customer_id=customer_id)


def cart_items(cart: Cart):
    return cart.items.select_related("product")


def _items():
    return Prefetch("items", queryset=OrderItem.objects.select_related("product"))


def customer_orders(customer_id: int):
    sub_orders = SubOrder.objects.prefetch_related(_items())
    return (
        Order.objects.filter(customer_id=customer_id)
        .prefetch_related(Prefetch("sub_orders", queryset=sub_orders))
        .order_by("-id")
    )


def _sub_orders(**owner):
    return (
        SubOrder.objects.filter(**owner)
        .select_related("order__customer", "producer")
        .prefetch_related(_items())
        .order_by("-id")
    )


# Always filtered by owner: this is the ownership protection.
def producer_sub_orders(producer_id: int):
    return _sub_orders(producer_id=producer_id)


def customer_sub_orders(customer_id: int):
    return _sub_orders(order__customer_id=customer_id)
