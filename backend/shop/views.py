from drf_spectacular.utils import extend_schema
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from common.permissions import IsCustomer, IsProducer
from shop import cart_service, order_service, repositories
from shop.checkout import checkout
from shop.serializers import (
    AddItemSerializer,
    CartSerializer,
    CheckoutSerializer,
    OrderSerializer,
    QuantitySerializer,
    StatusSerializer,
    SubOrderListSerializer,
)


def validated(serializer_class, request) -> dict:
    serializer = serializer_class(data=request.data)
    serializer.is_valid(raise_exception=True)
    return serializer.validated_data


@extend_schema(responses=CartSerializer)
@api_view(["GET"])
@permission_classes([IsCustomer])
def cart(request):
    return Response(CartSerializer(cart_service.view(request.user.id)).data)


@extend_schema(request=AddItemSerializer, responses={201: CartSerializer})
@api_view(["POST"])
@permission_classes([IsCustomer])
def add_item(request):
    result = cart_service.add_item(request.user.id, **validated(AddItemSerializer, request))
    return Response(CartSerializer(result).data, status=201)


@extend_schema(methods=["PATCH"], request=QuantitySerializer, responses=CartSerializer)
@extend_schema(methods=["DELETE"], responses=CartSerializer)
@api_view(["PATCH", "DELETE"])
@permission_classes([IsCustomer])
def cart_item(request, item_id):
    if request.method == "PATCH":
        data = validated(QuantitySerializer, request)
        result = cart_service.update_item(request.user.id, item_id, **data)
    else:
        result = cart_service.remove_item(request.user.id, item_id)
    return Response(CartSerializer(result).data)


@extend_schema(methods=["GET"], responses=OrderSerializer(many=True))
@extend_schema(methods=["POST"], request=CheckoutSerializer, responses={201: OrderSerializer})
@api_view(["GET", "POST"])
@permission_classes([IsCustomer])
def orders(request):
    if request.method == "POST":
        items = validated(CheckoutSerializer, request).get("items")
        order = checkout(request.user.id, items)
        order = order_service.customer_order(request.user.id, order.id)
        return Response(OrderSerializer(order).data, status=201)
    found = repositories.customer_orders(request.user.id)
    return Response(OrderSerializer(found, many=True).data)


@extend_schema(responses=OrderSerializer)
@api_view(["GET"])
@permission_classes([IsCustomer])
def order_detail(request, order_id):
    order = order_service.customer_order(request.user.id, order_id)
    return Response(OrderSerializer(order).data)


@extend_schema(responses=SubOrderListSerializer(many=True))
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def sub_orders(request):
    if request.user.role == "PRODUCER":
        found = repositories.producer_sub_orders(request.user.id)
    else:
        found = repositories.customer_sub_orders(request.user.id)
    return Response(SubOrderListSerializer(found, many=True).data)


def _change_status(request, sub_order_id):
    new = validated(StatusSerializer, request)["status"]
    changed = order_service.change_status(request.user.id, sub_order_id, new)
    return Response(SubOrderListSerializer(changed).data)


@extend_schema(methods=["GET"], responses=SubOrderListSerializer)
@extend_schema(methods=["PATCH"], request=StatusSerializer, responses=SubOrderListSerializer)
@api_view(["GET", "PATCH"])
@permission_classes([IsProducer])
def sub_order_detail(request, sub_order_id):
    if request.method == "PATCH":
        return _change_status(request, sub_order_id)
    found = order_service.producer_sub_order(request.user.id, sub_order_id)
    return Response(SubOrderListSerializer(found).data)


@extend_schema(request=StatusSerializer, responses=SubOrderListSerializer)
@api_view(["PATCH"])
@permission_classes([IsProducer])
def sub_order_status(request, sub_order_id):
    return _change_status(request, sub_order_id)
