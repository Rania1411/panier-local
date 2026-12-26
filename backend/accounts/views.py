from drf_spectacular.utils import extend_schema
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.response import Response

from accounts import services
from accounts.serializers import (
    LoginSerializer,
    RegisterSerializer,
    SessionSerializer,
    UserSerializer,
)


@extend_schema(request=RegisterSerializer, responses={201: SessionSerializer})
@api_view(["POST"])
@authentication_classes([])
@permission_classes([])
def register(request):
    data = RegisterSerializer(data=request.data)
    data.is_valid(raise_exception=True)
    user = services.register(**data.validated_data)
    return Response(SessionSerializer(user).data, status=201)


@extend_schema(request=LoginSerializer, responses=SessionSerializer)
@api_view(["POST"])
@authentication_classes([])
@permission_classes([])
def login(request):
    data = LoginSerializer(data=request.data)
    data.is_valid(raise_exception=True)
    user = services.login(**data.validated_data)
    return Response(SessionSerializer(user).data)


@extend_schema(responses=UserSerializer)
@api_view(["GET"])
def me(request):
    return Response(UserSerializer(request.user).data)
