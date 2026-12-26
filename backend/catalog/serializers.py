from datetime import date, datetime, time
from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers

from catalog.models import Product
from catalog.pricing import current_price
from catalog.seasons import current_month, season_name
from common.api_values import UNITS, to_front
from common.serializers import StrictMixin


class ProductSerializer(serializers.ModelSerializer):
    """Output, with the field names the frontend reads."""

    producer_id = serializers.IntegerField()
    producer_name = serializers.CharField(source="producer.farm_name")
    unit = serializers.SerializerMethodField()
    final_price = serializers.SerializerMethodField()
    discounted = serializers.SerializerMethodField()
    discount_percent = serializers.SerializerMethodField()
    in_season = serializers.SerializerMethodField()
    harvest_date = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id", "producer_id", "producer_name", "name", "description", "unit", "price",
            "final_price", "discounted", "discount_percent", "in_season", "stock",
            "stock_threshold", "is_fresh", "harvest_date", "image_url",
        ]  # fmt: skip

    def get_unit(self, product) -> str:
        return to_front(UNITS, product.sale_type)

    def get_final_price(self, product) -> str:
        return f"{current_price(product)[0]:.2f}"

    def get_discounted(self, product) -> bool:
        return current_price(product)[1] > 0

    def get_discount_percent(self, product) -> int:
        return current_price(product)[1]

    def get_in_season(self, product) -> bool:
        return product.season_key in self.context.get("season_names", set())

    def get_harvest_date(self, product) -> str | None:
        if product.harvested_at is None:
            return None
        return timezone.localdate(product.harvested_at).isoformat()

    def get_image_url(self, product) -> str | None:
        image = getattr(product, "image", None)
        if image is None:
            return None
        # A path, not a full URL: the frontend adds API_URL. "v" refreshes the cache.
        return f"/products/{product.id}/image?v={int(image.updated_at.timestamp())}"


class ProductWriteSerializer(StrictMixin, serializers.ModelSerializer):
    """Input. There is no producer field: the owner comes from the token."""

    name = serializers.CharField(min_length=2, max_length=100)
    unit = serializers.ChoiceField(choices=list(UNITS))
    harvest_date = serializers.DateField(required=False, allow_null=True)
    price = serializers.DecimalField(
        max_digits=10, decimal_places=2, min_value=Decimal("0.01"), max_value=Decimal("1000000")
    )
    stock = serializers.DecimalField(
        max_digits=10, decimal_places=3, min_value=Decimal("0"), max_value=Decimal("100000")
    )
    stock_threshold = serializers.DecimalField(
        max_digits=10,
        decimal_places=3,
        min_value=Decimal("0"),
        max_value=Decimal("100000"),
        required=False,
    )

    class Meta:
        model = Product
        fields = [
            "name", "description", "unit", "price", "stock", "stock_threshold",
            "is_fresh", "harvest_date", "season_key",
        ]  # fmt: skip

    def validate_season_key(self, value):
        return (season_name(value) or None) if value is not None else None

    def validate(self, attrs):
        attrs = super().validate(attrs)
        if "unit" in attrs:
            attrs["sale_type"] = UNITS[attrs.pop("unit")]
        if "harvest_date" in attrs:
            attrs["harvested_at"] = _start_of_day(attrs.pop("harvest_date"))
        return attrs


def _start_of_day(day: date | None) -> datetime | None:
    return timezone.make_aware(datetime.combine(day, time.min)) if day else None


class CatalogueFilterSerializer(serializers.Serializer):
    in_season = serializers.BooleanField(required=False, allow_null=True, default=None)
    producer_id = serializers.IntegerField(required=False, min_value=1, max_value=2**62)
    limit = serializers.IntegerField(required=False, min_value=1, max_value=100, default=100)
    offset = serializers.IntegerField(required=False, min_value=0, max_value=10**6, default=0)


def present(products, many=True):
    """Serialize products, reading the season calendar only once."""
    from catalog.repositories import names_in_season

    context = {"season_names": names_in_season(current_month())}
    return ProductSerializer(products, many=many, context=context).data
