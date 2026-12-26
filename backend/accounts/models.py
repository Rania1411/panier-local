from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
from django.db import models


class User(AbstractBaseUser):
    """AbstractBaseUser supplies the hashed password, set_password and check_password."""

    class Role(models.TextChoices):
        PRODUCER = "PRODUCER"
        CUSTOMER = "CUSTOMER"

    email = models.EmailField(unique=True)
    full_name = models.CharField(max_length=100)
    role = models.CharField(max_length=20, choices=Role.choices)
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = "email"
    objects = BaseUserManager()


class ProducerProfile(models.Model):
    user = models.OneToOneField(
        User, primary_key=True, on_delete=models.CASCADE, related_name="producer_profile"
    )
    farm_name = models.CharField(max_length=100)
    wilaya = models.CharField(max_length=50)
