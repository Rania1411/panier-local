from pathlib import Path

from django.core.management.base import BaseCommand

from catalog.season_import import import_file


class Command(BaseCommand):
    help = "python manage.py import_seasons data/seasons.csv"

    def add_arguments(self, parser):
        parser.add_argument("path", nargs="?", default="data/seasons.csv")

    def handle(self, *args, **options):
        added, rejected = import_file(Path(options["path"]))
        self.stdout.write(f"{added} entries added, {len(rejected)} rows rejected")
        for line in rejected:
            self.stdout.write(f" - {line}")
