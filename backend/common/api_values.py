"""The frontend speaks French values, the database keeps the English ones.

Translation happens only in serializers, so no rule or table has to change.
"""

ROLES = {"CLIENT": "CUSTOMER", "PRODUCTEUR": "PRODUCER"}
UNITS = {"KG": "WEIGHT", "UNITE": "UNIT"}
STATUSES = {
    "EN_ATTENTE": "PENDING",
    "CONFIRMEE": "CONFIRMED",
    "PRETE": "READY",
    "LIVREE": "DELIVERED",
    "ANNULEE": "CANCELLED",
}


def to_front(mapping: dict[str, str], value: str) -> str:
    return next(front for front, back in mapping.items() if back == value)
