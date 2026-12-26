from decimal import Decimal

from rest_framework import serializers

from common.api_values import STATUSES, UNITS, to_front
from common.serializers import StrictMixin
from shop.models import Order, OrderItem, SubOrder

QUANTITY = dict(max_digits=10, decimal_places=3)
MONEY = dict(max_digits=14, decimal_places=2)


class QuantitySerializer(StrictMixin, serializers.Serializer):
    quantity = serializers.DecimalField(
        min_value=Decimal("0.001"), max_value=Decimal("100000"), **QUANTITY
    )


class AddItemSerializer(QuantitySerializer):
    product_id = serializers.IntegerField(min_value=1, max_value=2**62)


class CartLineSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    product_id = serializers.IntegerField()
    name = serializers.CharField()
    quantity = serializers.DecimalField(**QUANTITY)
    unit_price = serializers.DecimalField(**MONEY)
    line_total = serializers.DecimalField(**MONEY)
    is_available = serializers.BooleanField()


class CartSerializer(serializers.Serializer):
    items = CartLineSerializer(many=True)
    total = serializers.DecimalField(**MONEY)


class CheckoutSerializer(StrictMixin, serializers.Serializer):
    items = AddItemSerializer(many=True, required=False, allow_empty=False, max_length=100)


class OrderItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField()
    unit = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            "id", "product_id", "product_name", "quantity", "unit", "base_price",
            "discount_percent", "unit_price", "line_total",
        ]  # fmt: skip

    def get_unit(self, item) -> str:
        return to_front(UNITS, item.product.sale_type)  # sale_type can never change


class FrontStatusMixin(serializers.Serializer):
    status = serializers.SerializerMethodField()

    def get_status(self, sub_order) -> str:
        return to_front(STATUSES, sub_order.status)


class SubOrderSerializer(FrontStatusMixin, serializers.ModelSerializer):
    producer_id = serializers.IntegerField()
    items = OrderItemSerializer(many=True)

    class Meta:
        model = SubOrder
        fields = ["id", "producer_id", "status", "subtotal", "items"]


class OrderSerializer(serializers.ModelSerializer):
    sub_orders = SubOrderSerializer(many=True)

    class Meta:
        model = Order
        fields = ["id", "total", "created_at", "sub_orders"]


class SubOrderListSerializer(FrontStatusMixin, serializers.ModelSerializer):
    """One line of the "Commandes" page, for a customer or a producer."""

    order_id = serializers.IntegerField()
    total = serializers.DecimalField(source="subtotal", **MONEY)
    producer_name = serializers.CharField(source="producer.farm_name")
    customer_name = serializers.CharField(source="order.customer.full_name")
    created_at = serializers.DateTimeField(source="order.created_at")
    items = OrderItemSerializer(many=True)

    class Meta:
        model = SubOrder
        fields = [
            "id", "order_id", "producer_name", "customer_name", "created_at",
            "status", "total", "items",
        ]  # fmt: skip


class StatusSerializer(StrictMixin, serializers.Serializer):
    status = serializers.ChoiceField(choices=list(STATUSES))

    def validate(self, attrs):
        attrs = super().validate(attrs)
        attrs["status"] = STATUSES[attrs["status"]]
        return attrs
