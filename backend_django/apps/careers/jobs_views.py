from django.db import connection
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from core.permissions import require_any_permission, require_permission
from core.serialization import format_iso_datetime


def _dictfetchall(cur) -> list[dict]:
    cols = [c[0] for c in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


def _serialize_job(row: dict) -> dict:
    out = dict(row)
    if "created_at" in out:
        out["created_at"] = format_iso_datetime(out["created_at"])
    return out


@api_view(["GET", "POST"])
def jobs_root_view(request):
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute("SELECT * FROM job_listings WHERE status = 'active' ORDER BY created_at DESC")
            rows = _dictfetchall(cur)
        return Response([_serialize_job(r) for r in rows])

    perm = require_permission("jobs")()
    if not getattr(request, "user", None) or not getattr(request.user, "is_authenticated", False):
        return Response({"message": "Unauthorized"}, status=401)
    if not perm.has_permission(request, None):
        return Response({"message": "Forbidden"}, status=403)

    body = request.data if isinstance(request.data, dict) else {}
    title = str(body.get("title") or "").strip()
    if not title:
        return Response({"message": "Title is required"}, status=400)

    with connection.cursor() as cur:
        cur.execute(
            """
            INSERT INTO job_listings (title, department, job_type, location, experience, skills, description, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """,
            [
                title,
                body.get("department") or None,
                body.get("job_type") or None,
                body.get("location") or None,
                body.get("experience") or None,
                body.get("skills") or None,
                body.get("description") or None,
                body.get("status") or "active",
            ],
        )
        new_id = cur.lastrowid
        cur.execute("SELECT * FROM job_listings WHERE id = %s", [new_id])
        created = _dictfetchall(cur)[0]
    return Response(_serialize_job(created), status=201)


@api_view(["GET"])
@permission_classes([require_any_permission(["jobs", "applications"])])
def jobs_all_view(_request):
    with connection.cursor() as cur:
        cur.execute("SELECT * FROM job_listings ORDER BY created_at DESC")
        rows = _dictfetchall(cur)
    return Response([_serialize_job(r) for r in rows])


@api_view(["PUT", "DELETE"])
@permission_classes([require_permission("jobs")])
def jobs_detail_view(request, job_id):
    if request.method == "DELETE":
        with connection.cursor() as cur:
            cur.execute("DELETE FROM job_listings WHERE id = %s", [job_id])
        return Response({"message": "Job deleted"})

    with connection.cursor() as cur:
        cur.execute("SELECT * FROM job_listings WHERE id = %s LIMIT 1", [job_id])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Job not found"}, status=404)
    ex = rows[0]
    body = request.data if isinstance(request.data, dict) else {}

    with connection.cursor() as cur:
        cur.execute(
            """
            UPDATE job_listings
            SET title = %s, department = %s, job_type = %s, location = %s,
                experience = %s, skills = %s, description = %s, status = %s
            WHERE id = %s
            """,
            [
                body.get("title", ex["title"]),
                body.get("department", ex["department"]),
                body.get("job_type", ex["job_type"]),
                body.get("location", ex["location"]),
                body.get("experience", ex["experience"]),
                body.get("skills", ex["skills"]),
                body.get("description", ex["description"]),
                body.get("status", ex["status"]),
                job_id,
            ],
        )
        cur.execute("SELECT * FROM job_listings WHERE id = %s", [job_id])
        updated = _dictfetchall(cur)[0]
    return Response(_serialize_job(updated))


@api_view(["PATCH"])
@permission_classes([require_permission("jobs")])
def jobs_status_view(request, job_id):
    body = request.data if isinstance(request.data, dict) else {}
    status = body.get("status")
    if status not in ("active", "closed"):
        return Response({"message": "Invalid status"}, status=400)
    with connection.cursor() as cur:
        cur.execute("UPDATE job_listings SET status = %s WHERE id = %s", [status, job_id])
        cur.execute("SELECT * FROM job_listings WHERE id = %s", [job_id])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Job not found"}, status=404)
    return Response(_serialize_job(rows[0]))
