"""Demo data: python manage.py seed   (all demo accounts use the password demo1234)"""

from datetime import timedelta
from decimal import Decimal
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from accounts import services as accounts
from accounts.models import User
from catalog.season_import import import_file
from catalog.services import create_product
from shop.cart_service import add_item
from shop.checkout import checkout


class Command(BaseCommand):
    help = "Load demo data (safe to run twice)"

    @transaction.atomic
    def handle(self, *args, **options):
        import_file(Path(settings.BASE_DIR) / "data" / "seasons.csv")
        if User.objects.filter(email="client@example.com").exists():
            self.stdout.write("Demo data already present.")
            return

        def account(email, name, role, **farm):
            return accounts.register(email, "demo1234", name, role, **farm)

        karim = account(
            "karim@example.com", "Karim B.", "PRODUCER",
            farm_name="Ferme El Baraka", wilaya="Blida",
        )  # fmt: skip
        amina = account(
            "amina@example.com", "Amina S.", "PRODUCER",
            farm_name="Jardins d'Amina", wilaya="Tipaza",
        )  # fmt: skip
        client = account("client@example.com", "Yacine M.", "CUSTOMER")

        def product(owner, name, sale_type, price, stock, threshold, age_hours, key):
            harvested = timezone.now() - timedelta(hours=age_hours) if age_hours else None
            return create_product(
                owner.id,
                {
                    "name": name,
                    "sale_type": sale_type,
                    "price": Decimal(price),
                    "stock": Decimal(stock),
                    "stock_threshold": Decimal(threshold),
                    "is_fresh": age_hours is not None,
                    "harvested_at": harvested,
                    "season_key": key,
                },
            )

        oranges = product(karim, "Oranges", "WEIGHT", "150.00", "80", "20", 72, "orange")
        product(karim, "Tomates", "WEIGHT", "120.00", "50", "10", 12, "tomate")
        product(karim, "Miel (pot)", "UNIT", "1800.00", "15", "5", None, None)
        salad = product(amina, "Salade", "UNIT", "60.00", "40", "15", 60, "salade")
        product(amina, "Carottes", "WEIGHT", "90.00", "8", "10", 96, "carotte")

        add_item(client.id, oranges.id, Decimal("1.500"))
        add_item(client.id, salad.id, Decimal("2"))
        checkout(client.id)
        self.stdout.write("Demo data created.")
