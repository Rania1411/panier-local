"""Anti-Gaspi rule. Pure functions: no database, so they are easy to test."""

from datetime import UTC, datetime, timedelta
from decimal import ROUND_HALF_UP, Decimal

ANTI_GASPI_PERCENT = 40
ANTI_GASPI_AGE = timedelta(hours=48)


def round_money(amount: Decimal) -> Decimal:
    return amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def is_anti_gaspi(
    is_fresh: bool,
    harvested_at: datetime | None,
    stock: Decimal,
    stock_threshold: Decimal,
    now: datetime | None = None,
) -> bool:
    if not is_fresh or harvested_at is None:
        return False
    now = now or datetime.now(UTC)
    # Both comparisons are strict: "more than 48 h" and "above the threshold".
    return now - harvested_at > ANTI_GASPI_AGE and stock > stock_threshold


def current_price(product, now: datetime | None = None) -> tuple[Decimal, int]:
    """Return (price to pay, discount percent). Computed on every read: no cron job."""
    eligible = is_anti_gaspi(
        product.is_fresh, product.harvested_at, product.stock, product.stock_threshold, now
    )
    percent = ANTI_GASPI_PERCENT if eligible else 0
    return round_money(product.price * (100 - percent) / 100), percent
