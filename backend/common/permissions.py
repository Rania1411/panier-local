"""Role checks. A missing token gives 401; the wrong role gives 403."""

from rest_framework.permissions import BasePermission


class IsProducer(BasePermission):
    message = "Producer account required"

    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == "PRODUCER"


class IsCustomer(BasePermission):
    message = "Customer account required"

    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == "CUSTOMER"
