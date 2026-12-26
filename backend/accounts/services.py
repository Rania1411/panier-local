from django.db import IntegrityError, transaction

from accounts.models import ProducerProfile, User
from common.errors import Conflict, Unauthorized
from shop.models import Cart


def register(email, password, full_name, role, farm_name=None, wilaya=None) -> User:
    email = email.lower()
    if User.objects.filter(email=email).exists():
        raise Conflict("Cet email est déjà utilisé.")
    try:
        with transaction.atomic():  # user + profile/cart: all or nothing
            user = User(email=email, full_name=full_name, role=role)
            user.set_password(password)  # stores an Argon2 hash, never the password
            user.save()
            if role == User.Role.PRODUCER:
                ProducerProfile.objects.create(
                    user=user, farm_name=farm_name or full_name, wilaya=wilaya or ""
                )
            else:
                Cart.objects.create(customer=user)
    except IntegrityError as error:  # two registrations at the same instant
        raise Conflict("Cet email est déjà utilisé.") from error
    return user


def login(email, password) -> User:
    user = User.objects.filter(email=email.lower()).first()
    # Same message in both cases: do not reveal which emails exist.
    if user is None or not user.check_password(password):
        raise Unauthorized("Email ou mot de passe incorrect.")
    return user
