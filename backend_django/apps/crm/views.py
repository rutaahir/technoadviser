import re
from django.db import connection
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from core.permissions import IsSuperadmin, require_permission
from core.serialization import format_iso_datetime

LEAD_FIELD_DEFS = [
    {"key": "first_name", "label": "First Name", "required": True},
    {"key": "last_name", "label": "Last Name", "required": True},
    {"key": "company_name", "label": "Company Name", "required": False},
    {"key": "address_line_1", "label": "Address Line 1", "required": False},
    {"key": "address_line_2", "label": "Address Line 2", "required": False},
    {"key": "city", "label": "City", "required": False},
    {"key": "state", "label": "State", "required": False},
    {"key": "country", "label": "Country", "required": False},
    {"key": "pincode", "label": "Pincode", "required": False},
    {"key": "phone_number_1", "label": "Phone Number 1", "required": False},
    {"key": "phone_number_2", "label": "Phone Number 2", "required": False},
    {"key": "email_1", "label": "Email 1", "required": False},
    {"key": "email_2", "label": "Email 2", "required": False},
    {"key": "website", "label": "Website", "required": False},
]


def _dictfetchall(cur) -> list[dict]:
    cols = [c[0] for c in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


def _serialize_lead(row: dict) -> dict:
    out = dict(row)
    if "created_at" in out:
        out["created_at"] = format_iso_datetime(out["created_at"])
    return out


def _serialize_action(row: dict) -> dict:
    out = dict(row)
    for k in ("created_at", "updated_at", "next_action_date", "next_action_time"):
        if k in out:
            out[k] = format_iso_datetime(out[k])
    return out


@api_view(["GET"])
@permission_classes([require_permission("leads")])
def bulk_fields_view(_request):
    return Response({"fields": LEAD_FIELD_DEFS})


@api_view(["POST"])
@permission_classes([require_permission("leads")])
def bulk_preview_view(request):
    body = request.data if isinstance(request.data, dict) else {}
    rows = body.get("rows")
    if not isinstance(rows, list) or not rows:
        return Response({"message": "rows are required"}, status=400)

    valid_rows = []
    invalid_rows = []
    for idx, r in enumerate(rows):
        if not isinstance(r, dict):
            invalid_rows.append({"row": idx + 1, "errors": ["Invalid row format"]})
            continue
        fn = str(r.get("first_name") or "").strip()
        ln = str(r.get("last_name") or "").strip()
        errs = []
        if not fn:
            errs.append("first_name is required")
        if not ln:
            errs.append("last_name is required")
        if errs:
            invalid_rows.append({"row": idx + 1, "errors": errs})
        else:
            valid_rows.append(r)

    return Response(
        {
            "total": len(rows),
            "valid_count": len(valid_rows),
            "invalid_count": len(invalid_rows),
            "invalid_rows": invalid_rows[:50],
            "preview": valid_rows[:20],
        }
    )


@api_view(["POST"])
@permission_classes([require_permission("leads")])
def bulk_import_view(request):
    body = request.data if isinstance(request.data, dict) else {}
    rows = body.get("rows")
    if not isinstance(rows, list) or not rows:
        return Response({"message": "rows are required"}, status=400)

    cat_id = body.get("category_id")
    resolved_cat_id = None
    if cat_id not in (None, ""):
        try:
            resolved_cat_id = int(cat_id)
        except Exception:
            return Response({"message": "category_id must be a valid number"}, status=400)
        with connection.cursor() as cur:
            cur.execute("SELECT id FROM admin_lead_categories WHERE id = %s LIMIT 1", [resolved_cat_id])
            if not cur.fetchone():
                return Response({"message": "Category not found"}, status=404)

    dataset_name = str(body.get("dataset_name") or "").strip() or None
    inserted = 0
    with connection.cursor() as cur:
        for r in rows:
            if not isinstance(r, dict):
                continue
            fn = str(r.get("first_name") or "").strip()
            ln = str(r.get("last_name") or "").strip()
            if not fn or not ln:
                continue
            cur.execute(
                """
                INSERT INTO admin_leads
                (first_name, last_name, company_name, address_line_1, address_line_2, city, state, country,
                 pincode, phone_number_1, phone_number_2, email_1, email_2, website, dataset_name,
                 category_id, assigned_by_user_id)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                """,
                [
                    fn,
                    ln,
                    r.get("company_name") or None,
                    r.get("address_line_1") or None,
                    r.get("address_line_2") or None,
                    r.get("city") or None,
                    r.get("state") or None,
                    r.get("country") or None,
                    r.get("pincode") or None,
                    r.get("phone_number_1") or None,
                    r.get("phone_number_2") or None,
                    r.get("email_1") or None,
                    r.get("email_2") or None,
                    r.get("website") or None,
                    dataset_name or r.get("dataset_name") or None,
                    resolved_cat_id,
                    request.admin_user.id,
                ],
            )
            inserted += 1

    return Response({"ok": True, "inserted_count": inserted}, status=201)


@api_view(["GET"])
@permission_classes([require_permission("leads")])
def list_assignees_view(_request):
    with connection.cursor() as cur:
        cur.execute(
            """
            SELECT id, email, username, full_name, role
            FROM admin_users
            WHERE is_active = 1
            ORDER BY full_name ASC, username ASC
            """
        )
        rows = _dictfetchall(cur)
    return Response({"assignees": rows, "users": rows})


@api_view(["GET", "POST"])
@permission_classes([require_permission("leads")])
def lead_categories_view(request):
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute("SELECT id, name, sort_order, created_at FROM admin_lead_categories ORDER BY sort_order ASC, name ASC")
            rows = _dictfetchall(cur)
        for r in rows:
            r["created_at"] = format_iso_datetime(r.get("created_at"))
        return Response({"categories": rows, "items": rows})

    body = request.data if isinstance(request.data, dict) else {}
    name = str(body.get("name") or "").strip()
    if not name:
        return Response({"message": "name is required"}, status=400)
    with connection.cursor() as cur:
        cur.execute("SELECT id, name FROM admin_lead_categories WHERE LOWER(TRIM(name)) = LOWER(%s) LIMIT 1", [name])
        existing = _dictfetchall(cur)
        if existing:
            return Response({"id": existing[0]["id"], "name": existing[0]["name"]}, status=200)
        cur.execute("INSERT INTO admin_lead_categories (name) VALUES (%s)", [name])
        new_id = cur.lastrowid
    return Response({"id": new_id, "name": name}, status=201)


@api_view(["POST"])
@permission_classes([require_permission("leads")])
def assign_leads_view(request):
    body = request.data if isinstance(request.data, dict) else {}
    lead_ids = body.get("lead_ids")
    assigned_to = body.get("assigned_to_user_id")
    if not isinstance(lead_ids, list) or not lead_ids:
        return Response({"message": "lead_ids are required"}, status=400)
    if not assigned_to:
        return Response({"message": "assigned_to_user_id is required"}, status=400)

    with connection.cursor() as cur:
        cur.execute("SELECT id FROM admin_users WHERE id = %s LIMIT 1", [assigned_to])
        if not cur.fetchone():
            return Response({"message": "User not found"}, status=404)
        placeholders = ",".join(["%s"] * len(lead_ids))
        cur.execute(
            f"UPDATE admin_leads SET assigned_to_user_id = %s, assigned_by_user_id = %s WHERE id IN ({placeholders})",
            [assigned_to, request.admin_user.id, *lead_ids],
        )
        updated = cur.rowcount or 0
    return Response({"ok": True, "updated_count": updated})


@api_view(["POST"])
@permission_classes([require_permission("leads")])
def unassign_leads_view(request):
    body = request.data if isinstance(request.data, dict) else {}
    lead_ids = body.get("lead_ids")
    if not isinstance(lead_ids, list) or not lead_ids:
        return Response({"message": "lead_ids are required"}, status=400)
    placeholders = ",".join(["%s"] * len(lead_ids))
    with connection.cursor() as cur:
        cur.execute(f"UPDATE admin_leads SET assigned_to_user_id = NULL WHERE id IN ({placeholders})", lead_ids)
        updated = cur.rowcount or 0
    return Response({"ok": True, "updated_count": updated})


@api_view(["GET", "POST"])
@permission_classes([require_permission("leads")])
def leads_list_create_view(request):
    if request.method == "GET":
        where = []
        params = []
        category_id = request.query_params.get("category_id")
        assigned_to = request.query_params.get("assigned_to_user_id")
        search = request.query_params.get("search")

        if category_id:
            where.append("l.category_id = %s")
            params.append(category_id)
        if assigned_to == "unassigned":
            where.append("l.assigned_to_user_id IS NULL")
        elif assigned_to:
            where.append("l.assigned_to_user_id = %s")
            params.append(assigned_to)
        if search:
            like = f"%{search}%"
            where.append(
                "(l.first_name LIKE %s OR l.last_name LIKE %s OR l.company_name LIKE %s OR l.email_1 LIKE %s OR l.phone_number_1 LIKE %s)"
            )
            params.extend([like, like, like, like, like])

        where_sql = f"WHERE {' AND '.join(where)}" if where else ""
        with connection.cursor() as cur:
            cur.execute(
                f"""
                SELECT l.*, c.name AS category_name,
                       u_to.full_name AS assigned_to_name, u_to.username AS assigned_to_username,
                       u_by.full_name AS assigned_by_name, u_by.username AS assigned_by_username
                FROM admin_leads l
                LEFT JOIN admin_lead_categories c ON c.id = l.category_id
                LEFT JOIN admin_users u_to ON u_to.id = l.assigned_to_user_id
                LEFT JOIN admin_users u_by ON u_by.id = l.assigned_by_user_id
                {where_sql}
                ORDER BY l.created_at DESC, l.id DESC
                """,
                params,
            )
            rows = _dictfetchall(cur)
            cur.execute(
                """
                SELECT DISTINCT u.id, u.full_name, u.username
                FROM admin_leads l
                INNER JOIN admin_users u ON u.id = l.assigned_by_user_id
                ORDER BY u.full_name ASC
                """
            )
            assigned_by_options = _dictfetchall(cur)
        return Response({"items": [_serialize_lead(r) for r in rows], "assigned_by_options": assigned_by_options})

    body = request.data if isinstance(request.data, dict) else {}
    fn = str(body.get("first_name") or "").strip()
    ln = str(body.get("last_name") or "").strip()
    if not fn or not ln:
        return Response({"message": "first_name and last_name are required"}, status=400)

    with connection.cursor() as cur:
        cur.execute(
            """
            INSERT INTO admin_leads
            (first_name, last_name, company_name, address_line_1, address_line_2, city, state, country,
             pincode, phone_number_1, phone_number_2, email_1, email_2, website, dataset_name,
             category_id, assigned_by_user_id, assigned_to_user_id)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
            """,
            [
                fn,
                ln,
                body.get("company_name") or None,
                body.get("address_line_1") or None,
                body.get("address_line_2") or None,
                body.get("city") or None,
                body.get("state") or None,
                body.get("country") or None,
                body.get("pincode") or None,
                body.get("phone_number_1") or None,
                body.get("phone_number_2") or None,
                body.get("email_1") or None,
                body.get("email_2") or None,
                body.get("website") or None,
                body.get("dataset_name") or None,
                body.get("category_id") or None,
                request.admin_user.id,
                body.get("assigned_to_user_id") or None,
            ],
        )
        new_id = cur.lastrowid
        cur.execute("SELECT * FROM admin_leads WHERE id = %s", [new_id])
        row = _dictfetchall(cur)[0]
    return Response({"item": _serialize_lead(row)}, status=201)


@api_view(["GET", "POST"])
@permission_classes([require_permission("leads")])
def lead_actions_view(request, lead_id):
    try:
        lid = int(lead_id)
    except ValueError:
        return Response({"message": "Invalid lead id"}, status=400)

    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute(
                """
                SELECT a.*, u.full_name AS created_by_name, u.username AS created_by_username
                FROM admin_lead_actions a
                LEFT JOIN admin_users u ON u.id = a.created_by_user_id
                WHERE a.lead_id = %s
                ORDER BY a.created_at DESC, a.id DESC
                """,
                [lid],
            )
            rows = _dictfetchall(cur)
        return Response({"actions": [_serialize_action(r) for r in rows]})

    body = request.data if isinstance(request.data, dict) else {}
    action_type = str(body.get("action_type") or "").strip()
    outcome = str(body.get("outcome") or "").strip()
    if not action_type:
        return Response({"message": "action_type is required"}, status=400)
    if not outcome:
        return Response({"message": "outcome is required"}, status=400)

    with connection.cursor() as cur:
        cur.execute("SELECT id FROM admin_leads WHERE id = %s LIMIT 1", [lid])
        if not cur.fetchone():
            return Response({"message": "Lead not found"}, status=404)
        cur.execute(
            """
            INSERT INTO admin_lead_actions
            (lead_id, action_type, outcome, time_taken, client_feedback, status,
             next_action_type, next_action_date, next_action_time, next_action_period,
             next_action_description, created_by_user_id)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
            """,
            [
                lid,
                action_type,
                outcome,
                body.get("time_taken") or None,
                body.get("client_feedback") or None,
                body.get("status") or "interested",
                body.get("next_action_type") or None,
                body.get("next_action_date") or None,
                body.get("next_action_time") or None,
                body.get("next_action_period") or None,
                body.get("next_action_description") or None,
                request.admin_user.id,
            ],
        )
        aid = cur.lastrowid
        cur.execute("SELECT * FROM admin_lead_actions WHERE id = %s", [aid])
        row = _dictfetchall(cur)[0]
    return Response({"action": _serialize_action(row)}, status=201)


@api_view(["DELETE"])
@permission_classes([IsSuperadmin])
def delete_lead_view(_request, lead_id):
    try:
        lid = int(lead_id)
    except ValueError:
        return Response({"message": "Invalid id"}, status=400)
    with connection.cursor() as cur:
        cur.execute("DELETE FROM admin_leads WHERE id = %s", [lid])
        if cur.rowcount == 0:
            return Response({"message": "Lead not found"}, status=404)
    return Response({"ok": True})
