from django.http import HttpResponse
from drf_spectacular.utils import extend_schema
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from catalog import services
from catalog.models import ProductImage
from catalog.serializers import (
    CatalogueFilterSerializer,
    ProductSerializer,
    ProductWriteSerializer,
    present,
)
from common.errors import NotFound
from common.permissions import IsProducer
from common.serializers import DetailSerializer


class PublicReadView(APIView):
    """Anyone may GET; only producers may write."""

    def get_permissions(self):
        return [AllowAny()] if self.request.method == "GET" else [IsProducer()]


class ProductList(PublicReadView):
    @extend_schema(parameters=[CatalogueFilterSerializer], responses=ProductSerializer(many=True))
    def get(self, request):
        filters = CatalogueFilterSerializer(data=request.query_params.dict())
        filters.is_valid(raise_exception=True)
        return Response(present(services.catalogue(**filters.validated_data)))

    @extend_schema(request=ProductWriteSerializer, responses={201: ProductSerializer})
    def post(self, request):
        data = ProductWriteSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        product = services.create_product(request.user.id, data.validated_data)
        return Response(present(product, many=False), status=201)


class ProductDetail(PublicReadView):
    @extend_schema(responses=ProductSerializer)
    def get(self, request, product_id):
        return Response(present(services.get_product(product_id), many=False))

    @extend_schema(request=ProductWriteSerializer, responses=ProductSerializer)
    def patch(self, request, product_id):
        data = ProductWriteSerializer(data=request.data, partial=True)
        data.is_valid(raise_exception=True)
        product = services.update_product(request.user.id, product_id, data.validated_data)
        return Response(present(product, many=False))

    @extend_schema(request=ProductWriteSerializer, responses=ProductSerializer)
    def put(self, request, product_id):
        return self.patch(request, product_id)  # fields not sent stay as they are

    @extend_schema(responses=DetailSerializer)
    def delete(self, request, product_id):
        services.deactivate_product(request.user.id, product_id)
        return Response({"detail": "Product deactivated"})


class ProductPhoto(PublicReadView):
    parser_classes = [MultiPartParser]

    @extend_schema(responses={(200, "image/*"): bytes})
    def get(self, request, product_id):
        image = ProductImage.objects.filter(product_id=product_id, product__is_active=True).first()
        if image is None:
            raise NotFound("Photo introuvable.")
        response = HttpResponse(bytes(image.data), content_type=image.content_type)
        response["Cache-Control"] = "public, max-age=31536000, immutable"
        return response

    @extend_schema(
        request={"multipart/form-data": {"type": "object", "properties": {
            "image": {"type": "string", "format": "binary"}}}},
        responses=ProductSerializer,
    )  # fmt: skip
    def put(self, request, product_id):
        upload = request.FILES.get("image")
        product = services.set_image(request.user.id, product_id, upload)
        return Response(present(product, many=False))


class MyProducts(APIView):
    permission_classes = [IsProducer]

    @extend_schema(responses=ProductSerializer(many=True))
    def get(self, request):
        return Response(present(services.catalogue(producer_id=request.user.id, limit=1000)))
