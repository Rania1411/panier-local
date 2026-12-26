"""Cleaning and matching of the seasonal calendar."""

import unicodedata

from django.utils import timezone

MONTH_NAMES = [
    "janvier", "fevrier", "mars", "avril", "mai", "juin",
    "juillet", "aout", "septembre", "octobre", "novembre", "decembre",
]  # fmt: skip


def normalize_name(raw: str) -> str:
    """'  POMME   de  Terre ' -> 'pomme de terre' (accents removed too)."""
    decomposed = unicodedata.normalize("NFKD", raw)
    without_accents = "".join(c for c in decomposed if not unicodedata.combining(c))
    return " ".join(without_accents.lower().split())


def season_name(raw: str) -> str:
    """Key used to match a product with the calendar: 'Pommes de terre (sac)' ->
    'pomme de terre'."""
    name = normalize_name(raw.split("(")[0])
    return " ".join(word.rstrip("s") for word in name.split())


def parse_month(raw: str) -> int | None:
    value = normalize_name(raw)
    if value in MONTH_NAMES:
        return MONTH_NAMES.index(value) + 1
    if value.isdecimal() and 1 <= int(value) <= 12:
        return int(value)
    return None


def current_month() -> int:
    return timezone.localtime().month  # TIME_ZONE is Africa/Algiers
