from datetime import UTC, datetime, timedelta
from decimal import Decimal
from types import SimpleNamespace

import pytest

from catalog.pricing import current_price, is_anti_gaspi
from catalog.quantities import validate_quantity
from catalog.season_import import parse_rows
from common.errors import Conflict, InvalidInput
from shop.checkout import group_by_producer
from shop.order_status import check_transition

NOW = datetime(2026, 12, 24, 12, 0, tzinfo=UTC)


def hours_ago(hours):
    return NOW - timedelta(hours=hours)


def test_discount_is_40_percent_when_all_conditions_hold():
    product = SimpleNamespace(
        is_fresh=True,
        harvested_at=hours_ago(49),
        stock=Decimal("20"),
        stock_threshold=Decimal("10"),
        price=Decimal("150.00"),
    )
    assert current_price(product, NOW) == (Decimal("90.00"), 40)


@pytest.mark.parametrize(
    "fresh, age, stock",
    [
        (True, 48, "20"),  # exactly 48 h is not "more than 48 h"
        (True, 72, "10"),  # stock equal to the threshold
        (False, 72, "20"),  # not a fresh product
    ],
)
def test_no_discount_when_one_condition_fails(fresh, age, stock):
    assert not is_anti_gaspi(fresh, hours_ago(age), Decimal(stock), Decimal("10"), NOW)


def test_unit_products_refuse_decimal_quantities():
    with pytest.raises(InvalidInput):
        validate_quantity("UNIT", Decimal("1.5"))
    validate_quantity("WEIGHT", Decimal("1.5"))


def test_csv_is_cleaned_and_bad_rows_are_reported():
    lines = ["Produit;Mois", "  POMME   de Terre ;Mai/6", "pomme de terre;mai", "Kiwi;xyz"]
    entries, rejected = parse_rows(lines)
    assert entries == {("pomme de terre", 5), ("pomme de terre", 6)}
    assert len(rejected) == 1


def test_cart_lines_are_grouped_by_producer():
    first, second = SimpleNamespace(producer_id=1), SimpleNamespace(producer_id=2)
    groups = group_by_producer([("a", first), ("b", second), ("c", first)])
    assert [item for item, _ in groups[1]] == ["a", "c"]
    assert len(groups) == 2


def test_status_machine():
    check_transition("PENDING", "CONFIRMED")
    with pytest.raises(Conflict):
        check_transition("DELIVERED", "CANCELLED")
