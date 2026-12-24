import json
import re
import time
from threading import Lock
from django.db import IntegrityError, connection
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from core.authentication import (
    parse_permissions,
    resolve_effective_permissions,
    sign_admin_jwt,
)
from core.hasher import hash_password, verify_password
from core.permissions import IsAuthenticatedAdmin, IsSuperadmin
from core.serialization import format_iso_datetime

_VISIT_LOCK = Lock()
_VISIT_BUCKETS: dict[str, list[float]] = {}
_WINDOW_SEC = 60.0
_MAX_VISITS = 20


def _normalize_ip(request) -> str:
    xff = request.META.get("HTTP_X_FORWARDED_FOR")
    raw = (
        xff.split(",")[0].strip()
        if xff
        else (request.META.get("HTTP_X_REAL_IP") or request.META.get("REMOTE_ADDR") or "unknown")
    )
    if not raw or raw == "unknown":
        return "unknown"
    if raw == "::1":
        return "127.0.0.1"
    if raw.startswith("::ffff:"):
        return raw[7:]
    return raw


def log_activity(request, *, event_type: str, page_path=None, user_id=None, username=None, full_name=None):
    try:
        user = getattr(request, "admin_user", None)
        cleaned_path = str(page_path or "").strip().split("?")[0] or None
        ip = _normalize_ip(request)
        ua = request.META.get("HTTP_USER_AGENT", "") or ""
        uid = userId = user_id if user_id is not None else getattr(user, "id", None)
        uname = username if username is not None else getattr(user, "username", None)
        fname = full_name if full_name is not None else getattr(user, "full_name", None)
        with connection.cursor() as cur:
            cur.execute(
                """
                INSERT INTO activity_logs (user_id, username, full_name, event_type, page_path, ip_address, user_agent)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                """,
                [uid, uname, fname, event_type, cleaned_path, ip, ua],
            )
    except Exception:
        pass


def _serialize_admin_user_row(row_dict: dict) -> dict:
    role = row_dict.get("role") or "superadmin"
    access_mode = "role" if str(row_dict.get("access_mode") or "custom").lower() == "role" else "custom"
    perms = resolve_effective_permissions(
        role,
        access_mode,
        row_dict.get("permissions"),
        row_dict.get("role_permissions"),
    )
    return {
        "id": row_dict["id"],
        "email": row_dict["email"],
        "username": row_dict["username"],
        "full_name": row_dict["full_name"],
        "role": role,
        "access_mode": access_mode,
        "role_template_id": row_dict.get("role_template_id"),
        "role_template_name": row_dict.get("role_template_name"),
        "is_active": (1 if row_dict.get("is_active") is None else int(row_dict["is_active"])) == 1,
        "permissions": perms,
        "email_can_reset": row_dict.get("email_can_reset", True),
        "created_at": format_iso_datetime(row_dict.get("created_at")),
    }


def _dictfetchall(cur) -> list[dict]:
    cols = [c[0] for c in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    body = request.data if isinstance(request.data, dict) else {}
    identifier = str(body.get("identifier") or body.get("email") or body.get("username") or "").strip()
    password = body.get("password")
    if not identifier or not password:
        return Response({"message": "Email or username and password are required"}, status=400)

    with connection.cursor() as cur:
        cur.execute(
            """
            SELECT u.id, u.email, u.username, u.full_name, u.role, u.access_mode,
                   u.role_template_id, u.permissions, u.password, u.is_active,
                   t.permissions AS role_permissions
            FROM admin_users u
            LEFT JOIN admin_role_templates t ON t.id = u.role_template_id
            WHERE BINARY TRIM(u.email) = BINARY %s OR BINARY TRIM(u.username) = BINARY %s
            LIMIT 1
            """,
            [identifier, identifier],
        )
        rows = _dictfetchall(cur)

    if not rows:
        log_activity(request, event_type="login_failed", username=identifier, full_name=None, user_id=None)
        return Response({"message": "Invalid credentials"}, status=401)

    admin = rows[0]
    is_active = (1 if admin.get("is_active") is None else int(admin["is_active"])) == 1
    if not is_active:
        return Response({"message": "This account is disabled"}, status=403)

    if not verify_password(password, admin["password"]):
        log_activity(request, event_type="login_failed", username=identifier, full_name=None, user_id=admin["id"])
        return Response({"message": "Invalid credentials"}, status=401)

    token = sign_admin_jwt(admin["id"])
    role = admin.get("role") or "superadmin"
    perms = resolve_effective_permissions(
        role,
        admin.get("access_mode"),
        admin.get("permissions"),
        admin.get("role_permissions"),
    )

    log_activity(
        request,
        event_type="login",
        user_id=admin["id"],
        username=admin.get("username"),
        full_name=admin.get("full_name"),
    )

    return Response(
        {
            "token": token,
            "admin": {
                "id": admin["id"],
                "email": admin["email"],
                "username": admin["username"],
                "full_name": admin["full_name"],
                "role": role,
                "access_mode": admin.get("access_mode") or "custom",
                "role_template_id": admin.get("role_template_id"),
                "is_active": is_active,
                "permissions": perms,
            },
        }
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def logout_view(_request):
    return Response({"message": "Logged out successfully"})


@api_view(["GET"])
@permission_classes([IsAuthenticatedAdmin])
def me_view(request):
    u = request.admin_user
    resp = Response(
        {
            "admin": {
                "id": u.id,
                "email": u.email,
                "username": u.username,
                "full_name": u.full_name,
                "role": u.role,
                "access_mode": u.access_mode,
                "role_template_id": u.role_template_id,
                "is_active": u.is_active,
                "permissions": u.permissions,
            }
        }
    )
    resp["Cache-Control"] = "no-store, no-cache, must-revalidate, proxy-revalidate"
    resp["Pragma"] = "no-cache"
    resp["Expires"] = "0"
    return resp


def _find_user_by_identifier(raw: str):
    ident = str(raw or "")
    if not ident:
        return None
    with connection.cursor() as cur:
        cur.execute(
            """
            SELECT id, email, username, full_name FROM admin_users
            WHERE BINARY TRIM(email) = BINARY %s OR BINARY TRIM(username) = BINARY %s
            LIMIT 1
            """,
            [ident, ident],
        )
        rows = _dictfetchall(cur)
    return rows[0] if rows else None


@api_view(["POST"])
@permission_classes([AllowAny])
def password_reset_lookup_view(request):
    body = request.data if isinstance(request.data, dict) else {}
    raw = body.get("identifier") or body.get("email") or ""
    if not raw:
        return Response({"found": False, "message": "Email or username is required"}, status=400)
    user = _find_user_by_identifier(raw)
    if not user:
        return Response({"found": False, "message": "No account found with that email or username"}, status=404)
    return Response(
        {
            "found": True,
            "displayName": user.get("full_name") or user.get("username") or user.get("email"),
        }
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def password_reset_set_view(request):
    body = request.data if isinstance(request.data, dict) else {}
    raw = body.get("identifier") or body.get("email") or ""
    password = body.get("password")
    confirm = body.get("confirmPassword") if "confirmPassword" in body else body.get("confirm_password")

    if not raw:
        return Response({"message": "Email or username is required"}, status=400)
    if not password or not confirm:
        return Response({"message": "Password and confirm password are required"}, status=400)
    if str(password) != str(confirm):
        return Response({"message": "Passwords do not match"}, status=400)
    if len(str(password)) < 8:
        return Response({"message": "Password must be at least 8 characters"}, status=400)

    user = _find_user_by_identifier(raw)
    if not user:
        return Response({"message": "No account found with that email or username"}, status=404)

    hashed = hash_password(str(password))
    with connection.cursor() as cur:
        cur.execute("UPDATE admin_users SET password = %s WHERE id = %s", [hashed, user["id"]])
        cur.execute("DELETE FROM admin_password_reset_tokens WHERE user_id = %s", [user["id"]])
    return Response({"ok": True, "message": "Password updated. You can sign in now."})


# --- Admin Users ---

@api_view(["GET", "POST"])
@permission_classes([IsSuperadmin])
def admin_users_list_create_view(request):
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute(
                """
                SELECT u.id, u.email, u.username, u.full_name, u.role, u.access_mode,
                       u.role_template_id, u.permissions, u.is_active, u.created_at,
                       t.name AS role_template_name, t.permissions AS role_permissions
                FROM admin_users u
                LEFT JOIN admin_role_templates t ON t.id = u.role_template_id
                ORDER BY (u.role = 'superadmin') DESC, u.created_at DESC
                """
            )
            rows = _dictfetchall(cur)
        return Response({"users": [_serialize_admin_user_row(r) for r in rows]})

    body = request.data if isinstance(request.data, dict) else {}
    username = str(body.get("username") or "").strip().lower()
    email = str(body.get("email") or "").strip()
    full_name = str(body.get("full_name") or "").strip() or None
    password = body.get("password")
    access_mode = "role" if str(body.get("access_mode") or "custom").lower() == "role" else "custom"
    role_template_id = body.get("role_template_id")

    if not re.fullmatch(r"[a-z0-9_]{3,32}", username):
        return Response(
            {"message": "username must be 3–32 characters (letters, numbers, underscore)"},
            status=400,
        )
    if not email or "@" not in email:
        return Response({"message": "Valid email is required"}, status=400)
    if not password or len(str(password)) < 8:
        return Response({"message": "password must be at least 8 characters"}, status=400)

    perms_json = None
    tpl_id = None
    if access_mode == "role":
        try:
            tpl_id = int(role_template_id)
        except Exception:
            return Response({"message": "Select a valid role preset"}, status=400)
        with connection.cursor() as cur:
            cur.execute("SELECT id FROM admin_role_templates WHERE id = %s LIMIT 1", [tpl_id])
            if not cur.fetchone():
                return Response({"message": "Select a valid role preset"}, status=400)
    else:
        raw_perms = body.get("permissions")
        if not isinstance(raw_perms, list) or not raw_perms:
            return Response({"message": "Select at least one page permission"}, status=400)
        perms_json = json.dumps(raw_perms)

    hashed = hash_password(str(password))
    try:
        with connection.cursor() as cur:
            cur.execute(
                """
                INSERT INTO admin_users (email, username, full_name, role, access_mode, role_template_id, permissions, password, is_active)
                VALUES (%s, %s, %s, 'staff', %s, %s, %s, %s, 1)
                """,
                [email, username, full_name, access_mode, tpl_id, perms_json, hashed],
            )
            new_id = cur.lastrowid
            cur.execute(
                """
                SELECT u.id, u.email, u.username, u.full_name, u.role, u.access_mode,
                       u.role_template_id, u.permissions, u.is_active, u.created_at,
                       t.name AS role_template_name, t.permissions AS role_permissions
                FROM admin_users u
                LEFT JOIN admin_role_templates t ON t.id = u.role_template_id
                WHERE u.id = %s
                """,
                [new_id],
            )
            created = _dictfetchall(cur)[0]
    except IntegrityError:
        return Response({"message": "Username or email already exists"}, status=409)

    return Response({"user": _serialize_admin_user_row(created)}, status=201)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsSuperadmin])
def admin_users_detail_view(request, user_id):
    try:
        uid = int(user_id)
    except ValueError:
        return Response({"message": "Invalid id"}, status=400)

    if request.method == "DELETE":
        if uid == request.admin_user.id:
            return Response({"message": "You cannot delete your own account"}, status=400)
        with connection.cursor() as cur:
            cur.execute("SELECT id, role FROM admin_users WHERE id = %s LIMIT 1", [uid])
            row = cur.fetchone()
            if not row:
                return Response({"message": "User not found"}, status=404)
            if row[1] == "superadmin":
                cur.execute("SELECT COUNT(*) FROM admin_users WHERE role = 'superadmin'")
                if cur.fetchone()[0] <= 1:
                    return Response({"message": "Cannot delete the only superadmin account"}, status=403)
            cur.execute("DELETE FROM admin_users WHERE id = %s", [uid])
        return Response({"ok": True})

    # PATCH
    with connection.cursor() as cur:
        cur.execute("SELECT id, role, access_mode, role_template_id, permissions FROM admin_users WHERE id = %s LIMIT 1", [uid])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "User not found"}, status=404)
    target = rows[0]
    if target["role"] == "superadmin":
        return Response({"message": "Cannot edit superadmin accounts here"}, status=403)

    body = request.data if isinstance(request.data, dict) else {}
    sets = []
    params = []

    if "full_name" in body:
        sets.append("full_name = %s")
        params.append(str(body["full_name"] or "").strip() or None)
    if "email" in body:
        email = str(body["email"] or "").strip()
        if not email or "@" not in email:
            return Response({"message": "Valid email is required"}, status=400)
        sets.append("email = %s")
        params.append(email)
    if "password" in body and body["password"]:
        if len(str(body["password"])) < 8:
            return Response({"message": "password must be at least 8 characters"}, status=400)
        sets.append("password = %s")
        params.append(hash_password(str(body["password"])))

    if "access_mode" in body or "role_template_id" in body or "permissions" in body:
        mode = "role" if str(body.get("access_mode") or target["access_mode"] or "custom").lower() == "role" else "custom"
        sets.append("access_mode = %s")
        params.append(mode)
        if mode == "role":
            try:
                tpl_id = int(body.get("role_template_id") or target["role_template_id"])
            except Exception:
                return Response({"message": "Select a valid role preset"}, status=400)
            sets.append("role_template_id = %s")
            params.append(tpl_id)
        else:
            raw_perms = body.get("permissions")
            if not isinstance(raw_perms, list) or not raw_perms:
                return Response({"message": "Select at least one page permission"}, status=400)
            sets.append("permissions = %s")
            params.append(json.dumps(raw_perms))
            sets.append("role_template_id = NULL")

    if not sets:
        return Response({"message": "Nothing to update"}, status=400)

    params.append(uid)
    try:
        with connection.cursor() as cur:
            cur.execute(f"UPDATE admin_users SET {', '.join(sets)} WHERE id = %s", params)
            cur.execute(
                """
                SELECT u.id, u.email, u.username, u.full_name, u.role, u.access_mode,
                       u.role_template_id, u.permissions, u.is_active, u.created_at,
                       t.name AS role_template_name, t.permissions AS role_permissions
                FROM admin_users u
                LEFT JOIN admin_role_templates t ON t.id = u.role_template_id
                WHERE u.id = %s
                """,
                [uid],
            )
            updated = _dictfetchall(cur)[0]
    except IntegrityError:
        return Response({"message": "Email already in use"}, status=409)

    return Response({"user": _serialize_admin_user_row(updated)})


@api_view(["PATCH"])
@permission_classes([IsSuperadmin])
def admin_users_status_view(request, user_id):
    try:
        uid = int(user_id)
    except ValueError:
        return Response({"message": "Invalid id"}, status=400)

    body = request.data if isinstance(request.data, dict) else {}
    if not isinstance(body.get("is_active"), bool):
        return Response({"message": "is_active must be boolean"}, status=400)

    with connection.cursor() as cur:
        cur.execute("SELECT id, role FROM admin_users WHERE id = %s LIMIT 1", [uid])
        row = cur.fetchone()
        if not row:
            return Response({"message": "User not found"}, status=404)
        if row[1] == "superadmin":
            return Response({"message": "Cannot disable superadmin accounts here"}, status=403)
        if uid == request.admin_user.id:
            return Response({"message": "You cannot disable your own account"}, status=400)
        cur.execute("UPDATE admin_users SET is_active = %s WHERE id = %s", [1 if body["is_active"] else 0, uid])
        cur.execute(
            """
            SELECT u.id, u.email, u.username, u.full_name, u.role, u.access_mode,
                   u.role_template_id, u.permissions, u.is_active, u.created_at,
                   t.name AS role_template_name, t.permissions AS role_permissions
            FROM admin_users u
            LEFT JOIN admin_role_templates t ON t.id = u.role_template_id
            WHERE u.id = %s
            """,
            [uid],
        )
        updated = _dictfetchall(cur)[0]
    return Response({"user": _serialize_admin_user_row(updated)})


# --- Admin Roles ---

def _serialize_role(row: dict) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "description": row.get("description"),
        "permissions": parse_permissions(row.get("permissions")),
        "created_at": format_iso_datetime(row.get("created_at")),
        "updated_at": format_iso_datetime(row.get("updated_at")),
    }


@api_view(["GET", "POST"])
@permission_classes([IsSuperadmin])
def admin_roles_list_create_view(request):
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute("SELECT * FROM admin_role_templates ORDER BY name ASC")
            rows = _dictfetchall(cur)
        return Response({"roles": [_serialize_role(r) for r in rows]})

    body = request.data if isinstance(request.data, dict) else {}
    name = str(body.get("name") or "").strip()
    description = str(body.get("description") or "").strip() or None
    perms = body.get("permissions")
    if not name:
        return Response({"message": "name is required"}, status=400)
    if not isinstance(perms, list) or not perms:
        return Response({"message": "Select at least one page permission"}, status=400)

    try:
        with connection.cursor() as cur:
            cur.execute(
                "INSERT INTO admin_role_templates (name, description, permissions) VALUES (%s, %s, %s)",
                [name, description, json.dumps(perms)],
            )
            new_id = cur.lastrowid
            cur.execute("SELECT * FROM admin_role_templates WHERE id = %s", [new_id])
            row = _dictfetchall(cur)[0]
    except IntegrityError:
        return Response({"message": "Role name already exists"}, status=409)
    return Response({"role": _serialize_role(row)}, status=201)


@api_view(["PATCH", "DELETE"])
@permission_classes([IsSuperadmin])
def admin_roles_detail_view(request, role_id):
    try:
        rid = int(role_id)
    except ValueError:
        return Response({"message": "Invalid id"}, status=400)

    if request.method == "DELETE":
        with connection.cursor() as cur:
            cur.execute("SELECT id FROM admin_role_templates WHERE id = %s LIMIT 1", [rid])
            if not cur.fetchone():
                return Response({"message": "Role not found"}, status=404)
            cur.execute("SELECT COUNT(*) FROM admin_users WHERE role_template_id = %s", [rid])
            if cur.fetchone()[0] > 0:
                return Response(
                    {"message": "This role is assigned to users. Reassign them before deleting."},
                    status=409,
                )
            cur.execute("DELETE FROM admin_role_templates WHERE id = %s", [rid])
        return Response({"ok": True})

    body = request.data if isinstance(request.data, dict) else {}
    sets = []
    params = []
    if "name" in body:
        name = str(body["name"] or "").strip()
        if not name:
            return Response({"message": "name is required"}, status=400)
        sets.append("name = %s")
        params.append(name)
    if "description" in body:
        sets.append("description = %s")
        params.append(str(body["description"] or "").strip() or None)
    if "permissions" in body:
        perms = body["permissions"]
        if not isinstance(perms, list) or not perms:
            return Response({"message": "Select at least one page permission"}, status=400)
        sets.append("permissions = %s")
        params.append(json.dumps(perms))
    if not sets:
        return Response({"message": "Nothing to update"}, status=400)

    params.append(rid)
    try:
        with connection.cursor() as cur:
            cur.execute(f"UPDATE admin_role_templates SET {', '.join(sets)} WHERE id = %s", params)
            cur.execute("SELECT * FROM admin_role_templates WHERE id = %s", [rid])
            rows = _dictfetchall(cur)
    except IntegrityError:
        return Response({"message": "Role name already exists"}, status=409)
    if not rows:
        return Response({"message": "Role not found"}, status=404)
    return Response({"role": _serialize_role(rows[0])})


# --- Activity Logs & Website Visit ---

@api_view(["GET", "DELETE"])
@permission_classes([IsSuperadmin])
def admin_logs_view(request):
    if request.method == "GET":
        try:
            limit = max(1, min(1000, int(request.query_params.get("limit") or 1000)))
        except ValueError:
            limit = 1000
        event_type = request.query_params.get("event_type") or None
        date_from = request.query_params.get("date_from") or None
        date_to = request.query_params.get("date_to") or None

        where = []
        params = []
        if event_type:
            where.append("event_type = %s")
            params.append(event_type)
        if date_from:
            where.append("created_at >= %s")
            params.append(f"{date_from} 00:00:00")
        if date_to:
            where.append("created_at <= %s")
            params.append(f"{date_to} 23:59:59")

        where_sql = f" WHERE {' AND '.join(where)}" if where else ""
        with connection.cursor() as cur:
            cur.execute(f"SELECT * FROM activity_logs{where_sql} ORDER BY created_at DESC LIMIT {limit}", params)
            rows = _dictfetchall(cur)
            cur.execute(f"SELECT COUNT(*) FROM activity_logs{where_sql}", params)
            total = int(cur.fetchone()[0] or 0)

        for r in rows:
            r["created_at"] = format_iso_datetime(r.get("created_at"))
        return Response({"logs": rows, "total": total})

    body = request.data if isinstance(request.data, dict) else {}
    ids = body.get("ids") if isinstance(body.get("ids"), list) else []
    norm_ids = []
    seen = set()
    for v in ids:
        try:
            iv = int(v)
            if iv > 0 and iv not in seen:
                seen.add(iv)
                norm_ids.append(iv)
        except Exception:
            pass
    if not norm_ids:
        return Response({"message": "Please select at least one log to delete"}, status=400)

    placeholders = ",".join(["%s"] * len(norm_ids))
    with connection.cursor() as cur:
        cur.execute(f"DELETE FROM activity_logs WHERE id IN ({placeholders})", norm_ids)
    return Response({"message": "Selected logs deleted successfully", "deleted": len(norm_ids)})


@api_view(["POST"])
@permission_classes([AllowAny])
def website_visit_view(request):
    body = request.data if isinstance(request.data, dict) else {}
    page_path = body.get("page_path") or body.get("path") or body.get("url") or "unknown"
    key = f"{_normalize_ip(request)}:{page_path}"
    now = time.time()

    with _VISIT_LOCK:
        bucket = [ts for ts in _VISIT_BUCKETS.get(key, []) if now - ts < _WINDOW_SEC]
        if len(bucket) >= _MAX_VISITS:
            return Response({"message": "Too many visit events"}, status=429)
        bucket.append(now)
        _VISIT_BUCKETS[key] = bucket

    log_activity(request, event_type="website_visit", page_path=page_path)
    return Response({"ok": True})
