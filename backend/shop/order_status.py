"""Sub-order state machine."""

from common.errors import Conflict

ALLOWED_TRANSITIONS: dict[str, set[str]] = {
    "PENDING": {"CONFIRMED", "CANCELLED"},
    "CONFIRMED": {"READY", "CANCELLED"},
    "READY": {"DELIVERED"},
    "DELIVERED": set(),
    "CANCELLED": set(),
}


def check_transition(current: str, new: str) -> None:
    if new not in ALLOWED_TRANSITIONS[current]:
        raise Conflict("Ce changement de statut n’est pas autorisé.")
