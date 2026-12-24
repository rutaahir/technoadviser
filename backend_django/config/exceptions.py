from rest_framework.exceptions import AuthenticationFailed, NotAuthenticated, PermissionDenied
from rest_framework.response import Response
from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """Normalize DRF error responses to Express `{ "message": ... }` format."""
    response = exception_handler(exc, context)

    if response is None:
        return Response({"message": str(exc) or "Internal Server Error"}, status=500)

    if isinstance(exc, NotAuthenticated):
        return Response({"message": "Unauthorized"}, status=401)
    if isinstance(exc, AuthenticationFailed):
        detail = getattr(exc, "detail", "Invalid or expired token")
        return Response({"message": str(detail)}, status=401)
    if isinstance(exc, PermissionDenied):
        detail = getattr(exc, "detail", "Forbidden")
        return Response({"message": str(detail)}, status=403)

    data = response.data
    if isinstance(data, dict) and "message" in data:
        return response
    if isinstance(data, dict) and "detail" in data:
        return Response({"message": str(data["detail"])}, status=response.status_code)
    return response
