
from rest_framework.views import exception_handler
from rest_framework.exceptions import ValidationError, ErrorDetail
from rest_framework import serializers

# Optional: Django core exceptions if needed
from django.core.exceptions import PermissionDenied as DjangoPermissionDenied
from django.http import Http404


def extract_flat_message(error):
    """
    Recursively flatten ValidationError / ErrorDetail messages into a single string.
    """
    if isinstance(error, ErrorDetail):
        return str(error)

    elif isinstance(error, list):
        return ' '.join(extract_flat_message(item) for item in error)

    elif isinstance(error, dict):
        return ' '.join(f"{key}: {extract_flat_message(value)}" for key, value in error.items())

    return str(error)


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        status_code = response.status_code

        # map status codes to your custom error codes
        exception_code_map = {
            400: "bad_request",
            401: "unauthenticated",
            403: "forbidden",
            404: "not_found",
            405: "method_not_allowed",
            409: "conflict",
            500: "internal_error"
        }

        code = exception_code_map.get(status_code, "error")

        # Extract flat message
        message = extract_flat_message(getattr(exc, 'detail', str(exc)))

        # Handle ValidationError separately for error code override
        if isinstance(exc, ValidationError):
            code = "validation_error"

        response.data = {
            "message": message,
            "code": code
        }

    return response
