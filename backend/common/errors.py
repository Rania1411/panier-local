"""Business errors, and one common shape for every error: {"detail": ...}."""

from django.db import DataError
from rest_framework import exceptions
from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_exception_handler


class BadRequest(exceptions.APIException):
    status_code = 400


class Unauthorized(exceptions.APIException):
    status_code = 401


class NotFound(exceptions.APIException):
    status_code = 404


class Conflict(exceptions.APIException):
    status_code = 409


class InvalidInput(exceptions.APIException):
    status_code = 422


def exception_handler(error, context):
    if isinstance(error, DataError):
        return Response({"detail": "Invalid characters or value"}, status=422)
    response = drf_exception_handler(error, context)
    if response is not None and isinstance(error, exceptions.ValidationError):
        # Serializer errors: 422 with one entry per wrong field.
        data = response.data if isinstance(response.data, dict) else {"body": response.data}
        response.status_code = 422
        response.data = {"detail": [{"field": k, "message": v} for k, v in data.items()]}
    return response
