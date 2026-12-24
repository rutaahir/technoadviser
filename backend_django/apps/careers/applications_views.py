import csv
import io
import re
import threading
from django.db import connection
from django.http import HttpResponse
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from core.permissions import require_permission
from core.recaptcha import verify_recaptcha
from core.serialization import as_tinyint, format_iso_datetime
from core.smtp import send_outgoing_mail
from core.uploads import UploadValidationError, save_uploaded_resume


def _dictfetchall(cur) -> list[dict]:
    cols = [c[0] for c in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


def _serialize_app(row: dict) -> dict:
    out = dict(row)
    if "created_at" in out:
        out["created_at"] = format_iso_datetime(out["created_at"])
    if "is_read" in out:
        out["is_read"] = as_tinyint(out["is_read"])
    return out


@api_view(["GET", "POST"])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def applications_root_view(request):
    if request.method == "GET":
        perm = require_permission("applications")()
        if not getattr(request, "user", None) or not getattr(request.user, "is_authenticated", False):
            return Response({"message": "Unauthorized"}, status=401)
        if not perm.has_permission(request, None):
            return Response({"message": "Forbidden"}, status=403)

        with connection.cursor() as cur:
            cur.execute(
                """
                SELECT a.*, j.title AS job_title
                FROM job_applications a
                LEFT JOIN job_listings j ON a.job_id = j.id
                ORDER BY a.created_at DESC
                """
            )
            rows = _dictfetchall(cur)
        return Response([_serialize_app(r) for r in rows])

    # POST /api/applications (public)
    ok, recaptcha_err = verify_recaptcha(request)
    if not ok:
        return Response(recaptcha_err, status=400)

    body = request.data
    raw_job_id = body.get("job_id")
    resolved_job_id = None
    if raw_job_id not in (None, "", "null"):
        try:
            resolved_job_id = int(raw_job_id)
            if resolved_job_id <= 0:
                raise ValueError()
        except Exception:
            return Response({"message": "Invalid job listing"}, status=400)

    name = str(body.get("name") or "").strip()
    email = str(body.get("email") or "").strip()
    phone = str(body.get("phone") or "").strip()
    total_exp = str(body.get("total_experience") or "").strip()
    rel_exp = str(body.get("relevant_experience") or "").strip()
    curr_ctc = str(body.get("current_ctc") or "").strip()
    exp_ctc = str(body.get("expected_ctc") or "").strip()

    if not name or not email:
        return Response({"message": "name and email are required"}, status=400)
    if len(re.sub(r"\D", "", phone)) < 10:
        return Response({"message": "Valid phone number is required (at least 10 digits)"}, status=400)
    if not total_exp:
        return Response({"message": "Total experience is required"}, status=400)
    if not rel_exp:
        return Response({"message": "Relevant experience is required"}, status=400)
    if not curr_ctc:
        return Response({"message": "Current CTC (per annum) is required"}, status=400)
    if not exp_ctc:
        return Response({"message": "Expected CTC (per annum) is required"}, status=400)

    resume_file = request.FILES.get("resume")
    if not resume_file:
        return Response({"message": "Resume PDF is required"}, status=400)
    try:
        fname = save_uploaded_resume(resume_file)
    except UploadValidationError as exc:
        return Response({"message": str(exc)}, status=400)

    resume_url = f"/uploads/resumes/{fname}"

    with connection.cursor() as cur:
        cur.execute(
            """
            INSERT INTO job_applications (
              job_id, name, email, phone, cover_letter, resume_url,
              position_applied, total_experience, relevant_experience, current_ctc, expected_ctc,
              last_academic_degree, last_result, last_company, notice_period,
              reason_leaving, reason_joining, why_hire_you, project_reference,
              reference_source, extra_comment
            ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
            """,
            [
                resolved_job_id,
                name,
                email,
                phone,
                body.get("cover_letter") or None,
                resume_url,
                body.get("position_applied") or None,
                total_exp,
                rel_exp,
                curr_ctc,
                exp_ctc,
                body.get("last_academic_degree") or None,
                body.get("last_result") or None,
                body.get("last_company") or None,
                body.get("notice_period") or None,
                body.get("reason_leaving") or None,
                body.get("reason_joining") or None,
                body.get("why_hire_you") or None,
                body.get("project_reference") or None,
                body.get("reference_source") or None,
                body.get("extra_comment") or None,
            ],
        )
        new_id = cur.lastrowid
        cur.execute("SELECT * FROM job_applications WHERE id = %s", [new_id])
        created = _dictfetchall(cur)[0]

    def _notify():
        try:
            send_outgoing_mail(
                "Enquiry@technoadviser.com",
                f"New Job Application: {name}",
                f"<p>New application from <b>{name}</b> ({email}, {phone}).</p>",
            )
        except Exception:
            pass

    threading.Thread(target=_notify, daemon=True).start()
    return Response(_serialize_app(created), status=201)


@api_view(["GET"])
@permission_classes([require_permission("applications")])
def applications_export_csv_view(_request):
    with connection.cursor() as cur:
        cur.execute(
            """
            SELECT a.id, a.name, a.email, a.phone, a.status, a.is_read, a.created_at, j.title AS job_title
            FROM job_applications a
            LEFT JOIN job_listings j ON a.job_id = j.id
            ORDER BY a.created_at DESC
            """
        )
        rows = _dictfetchall(cur)

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["ID", "Name", "Email", "Phone", "Job Title", "Status", "Read", "Created At"])
    for r in rows:
        writer.writerow(
            [
                r["id"],
                r["name"],
                r["email"],
                r.get("phone") or "",
                r.get("job_title") or "",
                r.get("status") or "",
                "Yes" if as_tinyint(r.get("is_read")) else "No",
                format_iso_datetime(r.get("created_at")) or "",
            ]
        )

    resp = HttpResponse(buf.getvalue(), content_type="text/csv")
    resp["Content-Disposition"] = "attachment; filename=applications.csv"
    return resp


@api_view(["GET", "DELETE"])
@permission_classes([require_permission("applications")])
def applications_detail_view(request, app_id):
    if request.method == "DELETE":
        with connection.cursor() as cur:
            cur.execute("DELETE FROM job_applications WHERE id = %s", [app_id])
            if cur.rowcount == 0:
                return Response({"message": "Application not found"}, status=404)
        return Response({"ok": True})

    with connection.cursor() as cur:
        cur.execute(
            """
            SELECT a.*, j.title AS job_title
            FROM job_applications a
            LEFT JOIN job_listings j ON a.job_id = j.id
            WHERE a.id = %s
            LIMIT 1
            """,
            [app_id],
        )
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Application not found"}, status=404)
    return Response(_serialize_app(rows[0]))


@api_view(["PATCH"])
@permission_classes([require_permission("applications")])
def applications_status_view(request, app_id):
    body = request.data if isinstance(request.data, dict) else {}
    status = body.get("status")
    if status not in ("new", "reviewed", "shortlisted", "rejected"):
        return Response({"message": "Invalid status"}, status=400)
    with connection.cursor() as cur:
        cur.execute("UPDATE job_applications SET status = %s WHERE id = %s", [status, app_id])
        cur.execute("SELECT * FROM job_applications WHERE id = %s", [app_id])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Application not found"}, status=404)
    return Response(_serialize_app(rows[0]))


@api_view(["PATCH"])
@permission_classes([require_permission("applications")])
def applications_read_view(request, app_id):
    body = request.data if isinstance(request.data, dict) else {}
    is_read = 1 if body.get("is_read") else 0
    with connection.cursor() as cur:
        cur.execute("UPDATE job_applications SET is_read = %s WHERE id = %s", [is_read, app_id])
        cur.execute("SELECT * FROM job_applications WHERE id = %s", [app_id])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Application not found"}, status=404)
    return Response(_serialize_app(rows[0]))


@api_view(["POST"])
@permission_classes([require_permission("applications")])
def applications_delete_post_view(_request, app_id):
    with connection.cursor() as cur:
        cur.execute("DELETE FROM job_applications WHERE id = %s", [app_id])
        if cur.rowcount == 0:
            return Response({"message": "Application not found"}, status=404)
    return Response({"ok": True})
