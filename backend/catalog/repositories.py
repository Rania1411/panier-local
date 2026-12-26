"""Database queries for the catalogue."""

from catalog.models import Product, SeasonalEntry
from catalog.seasons import season_name


def names_in_season(month: int) -> set[str]:
    names = SeasonalEntry.objects.filter(month=month).values_list("name", flat=True)
    return {season_name(name) for name in names}


def active_products():
    # select_related joins the producer in the same query: no N+1.
    return (
        Product.objects.filter(is_active=True)
        .select_related("producer", "image")
        .defer("image__data")  # never load the photo bytes in a list
        .order_by("id")
    )


def lock_products(product_ids) -> dict[int, Product]:
    """SELECT ... FOR UPDATE, in id order to limit deadlocks. Needs a transaction."""
    query = Product.objects.select_for_update().filter(id__in=product_ids).order_by("id")
    return {product.id: product for product in query}
