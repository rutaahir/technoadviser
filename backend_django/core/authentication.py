import json
import jwt
from django.conf import settings
from django.db import connection
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed, PermissionDenied


class AdminPrincipal:
    """Authenticated admin user object attached to `request.user` and `request.admin_user`."""

    def __init__(self, data: dict):
        self.id = data["id"]
        self.email = data["email"]
        self.username = data["username"]
        self.full_name = data["full_name"]
        self.role = data["role"]
        self.access_mode = data["access_mode"]
        self.role_template_id = data["role_template_id"]
        self.is_active = data["is_active"]
        self.permissions = data["permissions"]
        self.is_authenticated = True

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "email": self.email,
            "username": self.username,
            "full_name": self.full_name,
            "role": self.role,
            "access_mode": self.access_mode,
            "role_template_id": self.role_template_id,
            "is_active": self.is_active,
            "permissions": self.permissions,
        }


def parse_permissions(value) -> list:
    if value is None or value == "":
        return []
    try:
        parsed = json.loads(value) if isinstance(value, str) else value
        return parsed if isinstance(parsed, list) else []
    except Exception:
        return []


def resolve_effective_permissions(role: str, access_mode: str, permissions_raw, role_permissions_raw):
    if role == "superadmin":
        return None
    mode = str(access_mode or "custom").lower()
    if mode == "role":
        return parse_permissions(role_permissions_raw)
    return parse_permissions(permissions_raw)


def sign_admin_jwt(admin_id: int) -> str:
    """Sign HS256 JWT identical to Express `jwt.sign({ id: admin.id }, process.env.JWT_SECRET)`."""
    token = jwt.encode({"id": admin_id}, settings.JWT_SECRET, algorithm="HS256")
    return token.decode("utf-8") if isinstance(token, bytes) else token


class ExpressJWTAuthentication(BaseAuthentication):
    """Stateless Bearer JWT authentication matching `middleware/authMiddleware.js`."""

    def authenticate(self, request):
        auth_header = request.META.get("HTTP_AUTHORIZATION", "") or ""
        if not auth_header.startswith("Bearer "):
            return None

        token = auth_header[7:]
        if not token:
            raise AuthenticationFailed("Unauthorized")

        try:
            decoded = jwt.decode(
                token,
                settings.JWT_SECRET,
                algorithms=["HS256"],
                options={"verify_exp": False},
            )
        except Exception:
            raise AuthenticationFailed("Invalid or expired token")

        admin_id = decoded.get("id") if isinstance(decoded, dict) else None
        if admin_id is None:
            raise AuthenticationFailed("Unauthorized")

        with connection.cursor() as cur:
            cur.execute(
                """
                SELECT u.id, u.email, u.username, u.full_name, u.role, u.access_mode,
                       u.role_template_id, u.permissions, u.is_active,
                       t.permissions AS role_permissions
                FROM admin_users u
                LEFT JOIN admin_role_templates t ON t.id = u.role_template_id
                WHERE u.id = %s
                LIMIT 1
                """,
                [admin_id],
            )
            row = cur.fetchone()

        if not row:
            raise AuthenticationFailed("Unauthorized")

        (
            uid,
            email,
            username,
            full_name,
            role,
            access_mode,
            role_template_id,
            permissions_raw,
            is_active_raw,
            role_permissions_raw,
        ) = row

        is_active = (1 if is_active_raw is None else int(is_active_raw)) == 1
        if not is_active:
            raise PermissionDenied("This account is disabled")

        role_str = role or "superadmin"
        perms = resolve_effective_permissions(
            role_str, access_mode, permissions_raw, role_permissions_raw
        )

        principal = AdminPrincipal(
            {
                "id": uid,
                "email": email,
                "username": username,
                "full_name": full_name,
                "role": role_str,
                "access_mode": access_mode or "custom",
                "role_template_id": role_template_id,
                "is_active": is_active,
                "permissions": perms,
            }
        )
        request.admin_user = principal
        return (principal, token)

    def authenticate_header(self, request):
        return "Bearer"
