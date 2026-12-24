import threading
from django.db import connection
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from core.permissions import require_permission
from core.recaptcha import verify_recaptcha
from core.serialization import format_iso_datetime
from core.smtp import send_outgoing_mail


def _dictfetchall(cur) -> list[dict]:
    cols = [c[0] for c in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


def _serialize_enquiry(row: dict) -> dict:
    out = dict(row)
    if "created_at" in out:
        out["created_at"] = format_iso_datetime(out["created_at"])
    return out


@api_view(["POST"])
@permission_classes([AllowAny])
def submit_enquiry_view(request):
    ok, recaptcha_err = verify_recaptcha(request)
    if not ok:
        return Response(recaptcha_err, status=400)

    body = request.data if isinstance(request.data, dict) else {}
    name = str(body.get("name") or "").strip()
    email = str(body.get("email") or "").strip()
    phone = str(body.get("phone") or "").strip()
    service = str(body.get("service") or "").strip()
    message = str(body.get("message") or "").strip()

    if not (name and email and phone and service and message):
        return Response(
            {"error": "name, email, phone, service and message are required"},
            status=400,
        )

    with connection.cursor() as cur:
        cur.execute(
            "INSERT INTO enquiries (name, email, phone, service, message) VALUES (%s, %s, %s, %s, %s)",
            [name, email, phone, service, message],
        )
        new_id = cur.lastrowid

    def _send_mail():
        try:
            html = (
                f"<h3>New Website Enquiry</h3>"
                f"<p><b>Name:</b> {name}</p><p><b>Email:</b> {email}</p>"
                f"<p><b>Phone:</b> {phone}</p><p><b>Service:</b> {service}</p>"
                f"<p><b>Message:</b> {message}</p>"
            )
            send_outgoing_mail(
                "Enquiry@technoadviser.com",
                f"New Enquiry: {service} - {name}",
                html,
            )
        except Exception:
            pass

    threading.Thread(target=_send_mail, daemon=True).start()
    return Response({"ok": True, "id": new_id}, status=201)


@api_view(["GET"])
@permission_classes([require_permission("enquiries")])
def admin_enquiries_list_view(request):
    status = request.query_params.get("status")
    search = request.query_params.get("search")
    try:
        page = max(1, int(request.query_params.get("page") or 1))
    except ValueError:
        page = 1
    try:
        limit = max(1, min(200, int(request.query_params.get("limit") or 20)))
    except ValueError:
        limit = 20
    offset = (page - 1) * limit

    where = []
    params = []
    if status and status in ("new", "read", "replied"):
        where.append("status = %s")
        params.append(status)
    if search:
        like = f"%{search}%"
        where.append("(name LIKE %s OR email LIKE %s OR phone LIKE %s OR service LIKE %s OR message LIKE %s)")
        params.extend([like, like, like, like, like])

    where_sql = f"WHERE {' AND '.join(where)}" if where else ""
    with connection.cursor() as cur:
        cur.execute(
            f"SELECT * FROM enquiries {where_sql} ORDER BY created_at DESC LIMIT {limit} OFFSET {offset}",
            params,
        )
        rows = _dictfetchall(cur)
        cur.execute(f"SELECT COUNT(*) FROM enquiries {where_sql}", params)
        total = int(cur.fetchone()[0] or 0)

    return Response(
        {
            "items": [_serialize_enquiry(r) for r in rows],
            "page": page,
            "limit": limit,
            "total": total,
        }
    )


@api_view(["PATCH"])
@permission_classes([require_permission("enquiries")])
def admin_enquiry_status_view(request, enq_id):
    body = request.data if isinstance(request.data, dict) else {}
    status = body.get("status")
    if status not in ("new", "read", "replied"):
        return Response({"message": "Invalid status"}, status=400)
    with connection.cursor() as cur:
        cur.execute("UPDATE enquiries SET status = %s WHERE id = %s", [status, enq_id])
        cur.execute("SELECT * FROM enquiries WHERE id = %s", [enq_id])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Enquiry not found"}, status=404)
    return Response(_serialize_enquiry(rows[0]))


@api_view(["DELETE"])
@permission_classes([require_permission("enquiries")])
def admin_enquiry_delete_view(_request, enq_id):
    with connection.cursor() as cur:
        cur.execute("DELETE FROM enquiries WHERE id = %s", [enq_id])
        if cur.rowcount == 0:
            return Response({"message": "Enquiry not found"}, status=404)
    return Response({"message": "Enquiry deleted successfully"})


@api_view(["GET"])
@permission_classes([require_permission("enquiries")])
def admin_stats_view(_request):
    with connection.cursor() as cur:
        cur.execute("SELECT COUNT(*) FROM enquiries")
        total = int(cur.fetchone()[0] or 0)
        cur.execute(
            "SELECT COUNT(*) FROM enquiries WHERE MONTH(created_at)=MONTH(CURDATE()) AND YEAR(created_at)=YEAR(CURDATE())"
        )
        this_month = int(cur.fetchone()[0] or 0)
        cur.execute("SELECT COUNT(*) FROM enquiries WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)")
        this_week = int(cur.fetchone()[0] or 0)
        cur.execute("SELECT COUNT(*) FROM enquiries WHERE DATE(created_at)=CURDATE()")
        today = int(cur.fetchone()[0] or 0)
        cur.execute("SELECT COUNT(*) FROM enquiries WHERE status='new'")
        new_unread = int(cur.fetchone()[0] or 0)
        cur.execute(
            "SELECT IFNULL(service,'(empty)') AS service, COUNT(*) AS count FROM enquiries GROUP BY service ORDER BY count DESC LIMIT 5"
        )
        by_service = _dictfetchall(cur)

    return Response(
        {
            "enquiries": {
                "total": total,
                "this_month": this_month,
                "this_week": this_week,
                "today": today,
                "new_unread": new_unread,
                "by_service": by_service,
            }
        }
    )
