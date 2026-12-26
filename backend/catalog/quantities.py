from decimal import Decimal

from common.errors import InvalidInput


def is_whole(value: Decimal) -> bool:
    return value == value.to_integral_value()


def validate_quantity(sale_type: str, quantity: Decimal) -> None:
    """UNIT products take whole numbers; WEIGHT products take up to 3 decimals (kg)."""
    if quantity <= 0:
        raise InvalidInput("La quantité doit être positive.")
    if sale_type == "UNIT" and not is_whole(quantity):
        raise InvalidInput("Ce produit se vend à l’unité : la quantité doit être entière.")
