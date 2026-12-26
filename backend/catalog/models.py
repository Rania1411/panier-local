from django.db import models
from django.db.models import Q

from accounts.models import ProducerProfile


class Product(models.Model):
    class SaleType(models.TextChoices):
        UNIT = "UNIT"
        WEIGHT = "WEIGHT"

    producer = models.ForeignKey(ProducerProfile, on_delete=models.PROTECT, related_name="products")
    name = models.CharField(max_length=100)
    description = models.CharField(max_length=500, blank=True, default="")
    sale_type = models.CharField(max_length=10, choices=SaleType.choices)
    price = models.DecimalField(max_digits=10, decimal_places=2)  # per unit or per kg
    stock = models.DecimalField(max_digits=10, decimal_places=3)
    stock_threshold = models.DecimalField(max_digits=10, decimal_places=3, default=0)
    is_fresh = models.BooleanField(default=False)
    harvested_at = models.DateTimeField(null=True, blank=True)
    season_key = models.CharField(max_length=100, null=True, blank=True, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.CheckConstraint(condition=Q(price__gt=0), name="product_price_positive"),
            models.CheckConstraint(condition=Q(stock__gte=0), name="product_stock_positive"),
            models.CheckConstraint(
                condition=Q(stock_threshold__gte=0), name="product_threshold_positive"
            ),
        ]


class ProductImage(models.Model):
    """Stored in the database: Vercel has no permanent disk."""

    product = models.OneToOneField(
        Product, primary_key=True, on_delete=models.CASCADE, related_name="image"
    )
    data = models.BinaryField()
    content_type = models.CharField(max_length=20)
    updated_at = models.DateTimeField(auto_now=True)


class SeasonalEntry(models.Model):
    name = models.CharField(max_length=100, db_index=True)
    month = models.PositiveSmallIntegerField(db_index=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["name", "month"], name="season_name_month_unique"),
            models.CheckConstraint(
                condition=Q(month__gte=1) & Q(month__lte=12), name="season_month_valid"
            ),
        ]
