"""Clean the dirty seasonal calendar CSV and load it.

Expected columns: produit, mois. "mois" holds one or several months (names or
numbers) separated by "/" or "|". The delimiter may be "," or ";".
Running it twice does not create duplicates.
"""

import csv
from pathlib import Path

from catalog.models import SeasonalEntry
from catalog.seasons import normalize_name, parse_month


def parse_rows(lines: list[str]) -> tuple[set[tuple[str, int]], list[str]]:
    """Pure function: returns clean (name, month) pairs and a list of rejected rows."""
    if not lines:
        return set(), ["empty file"]
    delimiter = ";" if ";" in lines[0] else ","
    reader = csv.reader(lines, delimiter=delimiter)
    header = [normalize_name(column) for column in next(reader)]
    if "produit" not in header or "mois" not in header:
        raise ValueError("The CSV needs the columns 'produit' and 'mois'")
    name_column, month_column = header.index("produit"), header.index("mois")

    entries, rejected = set(), []
    for number, row in enumerate(reader, start=2):
        if not any(cell.strip() for cell in row):
            continue
        if len(row) != len(header):
            rejected.append(f"line {number}: wrong number of columns")
            continue
        name = normalize_name(row[name_column])
        months = [parse_month(m) for m in row[month_column].replace("|", "/").split("/")]
        if not name or len(name) > 100 or None in months:
            rejected.append(f"line {number}: invalid product or month {row}")
            continue
        entries.update((name, month) for month in months)
    return entries, rejected


def import_file(path: Path) -> tuple[int, list[str]]:
    entries, rejected = parse_rows(path.read_text(encoding="utf-8-sig").splitlines())
    existing = set(SeasonalEntry.objects.values_list("name", "month"))
    new = entries - existing
    SeasonalEntry.objects.bulk_create(
        [SeasonalEntry(name=name, month=month) for name, month in sorted(new)]
    )
    return len(new), rejected
