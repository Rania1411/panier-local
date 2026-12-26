"""Product rules."""

from django.db import transaction
from django.utils import timezone

from catalog import repositories
from catalog.images import MAX_BYTES, image_type
from catalog.models import Product, ProductImage
from catalog.quantities import is_whole
from catalog.seasons import current_month, season_name
from common.errors import InvalidInput, NotFound


def catalogue(in_season=None, producer_id=None, limit=100, offset=0):
    products = repositories.active_products()
    if producer_id is not None:
        products = products.filter(producer_id=producer_id)
    if in_season is not None:
        names = repositories.names_in_season(current_month())
        if in_season:
            products = products.filter(season_key__in=names)
        else:
            products = products.exclude(season_key__in=names)
    return products[offset : offset + limit]


def get_product(product_id: int) -> Product:
    product = repositories.active_products().filter(id=product_id).first()
    if product is None:
        raise NotFound("Produit introuvable.")
    return product


def _validate(product: Product) -> None:
    """Rules involving several fields, checked on the final state of the product."""
    if product.sale_type == Product.SaleType.UNIT and not (
        is_whole(product.stock) and is_whole(product.stock_threshold)
    ):
        raise InvalidInput("Le stock doit être un nombre entier pour une vente à l’unité.")
    if product.is_fresh and product.harvested_at is None:
        raise InvalidInput("Un produit frais a besoin d’une date de récolte.")
    if product.harvested_at and product.harvested_at > timezone.now():
        raise InvalidInput("La date de récolte ne peut pas être dans le futur.")


def create_product(producer_id: int, data: dict) -> Product:
    data = {**data, "season_key": data.get("season_key") or season_name(data["name"])}
    product = Product(producer_id=producer_id, **data)
    _validate(product)
    product.save()
    return product


def _owned_for_update(producer_id: int, product_id: int) -> Product:
    # Locked, so that a restock and a checkout cannot overwrite each other.
    product = repositories.lock_products([product_id]).get(product_id)
    if product is None or not product.is_active or product.producer_id != producer_id:
        raise NotFound("Produit introuvable.")  # someone else's product "does not exist"
    return product


@transaction.atomic
def update_product(producer_id: int, product_id: int, data: dict) -> Product:
    product = _owned_for_update(producer_id, product_id)
    data = dict(data)
    # The frontend sends the unit back on every save: only a real change is refused.
    if data.pop("sale_type", product.sale_type) != product.sale_type:
        raise InvalidInput("L’unité d’un produit ne peut pas changer.")
    # It also sends back the day only: keep the original time if the day is the same.
    new_date, old_date = data.get("harvested_at"), product.harvested_at
    if new_date and old_date:
        if timezone.localdate(new_date) == timezone.localdate(old_date):
            del data["harvested_at"]
    if data.get("name", product.name) != product.name and "season_key" not in data:
        data["season_key"] = season_name(data["name"])
    for field, value in data.items():
        setattr(product, field, value)
    _validate(product)
    product.save()
    return get_product(product.id)


@transaction.atomic
def set_image(producer_id: int, product_id: int, upload) -> Product:
    _owned_for_update(producer_id, product_id)
    if upload is None:
        raise InvalidInput("Aucune photo reçue.")
    if upload.size > MAX_BYTES:
        raise InvalidInput("La photo dépasse 2 Mo.")
    data = upload.read()
    ProductImage.objects.update_or_create(
        product_id=product_id, defaults={"data": data, "content_type": image_type(data)}
    )
    return get_product(product_id)


@transaction.atomic
def deactivate_product(producer_id: int, product_id: int) -> None:
    product = _owned_for_update(producer_id, product_id)
    product.is_active = False
    product.save(update_fields=["is_active"])
