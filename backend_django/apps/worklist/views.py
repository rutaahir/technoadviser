import datetime
import re
from django.db import connection
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from core.permissions import require_permission
from core.serialization import format_decimal, format_iso_datetime


def _dictfetchall(cur) -> list[dict]:
    cols = [c[0] for c in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


def _day_name(date_str: str) -> str:
    d = datetime.date.fromisoformat(date_str)
    return d.strftime("%A")


def _calc_hours(start_time: str, end_time: str) -> float:
    sh, sm = [int(x) for x in start_time.split(":")[:2]]
    eh, em = [int(x) for x in end_time.split(":")[:2]]
    diff = (eh * 60 + em) - (sh * 60 + sm)
    return round(max(0, diff) / 60.0, 2)


def _serialize_work_entry(row: dict) -> dict:
    out = dict(row)
    for k in ("work_date", "start_time", "end_time", "created_at", "updated_at"):
        if k in out:
            out[k] = format_iso_datetime(out[k])
    if "hours" in out:
        out["hours"] = format_decimal(out["hours"])
    return out


def _serialize_target(row: dict) -> dict:
    out = dict(row)
    for k in ("week_start", "created_at", "updated_at"):
        if k in out:
            out[k] = format_iso_datetime(out[k])
    if "target_hours" in out:
        out["target_hours"] = format_decimal(out["target_hours"])
    return out


def _serialize_avail(row: dict) -> dict:
    out = dict(row)
    for k in ("week_start", "availability_date", "start_time", "end_time", "created_at", "updated_at"):
        if k in out:
            out[k] = format_iso_datetime(out[k])
    if "hours" in out:
        out["hours"] = format_decimal(out["hours"])
    return out


def _serialize_task(row: dict) -> dict:
    out = dict(row)
    for k in ("due_date", "due_time", "created_at", "updated_at"):
        if k in out:
            out[k] = format_iso_datetime(out[k])
    return out


# --- Availability & Work Entries ---

@api_view(["GET", "POST"])
@permission_classes([require_permission("daily_worklist")])
def work_entries_list_create_view(request):
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute("SELECT * FROM admin_work_entries ORDER BY work_date DESC, start_time DESC, id DESC")
            rows = _dictfetchall(cur)
        return Response({"items": [_serialize_work_entry(r) for r in rows]})

    body = request.data if isinstance(request.data, dict) else {}
    work_date = str(body.get("work_date") or "").strip()
    start_time = str(body.get("start_time") or "").strip()
    end_time = str(body.get("end_time") or "").strip()
    title = str(body.get("title") or "").strip()
    status = str(body.get("status") or "planned").strip()

    if not work_date:
        return Response({"message": "work_date is required"}, status=400)
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", work_date):
        return Response({"message": "work_date must be YYYY-MM-DD"}, status=400)
    if not start_time or not end_time:
        return Response({"message": "start_time and end_time are required"}, status=400)
    if status not in ("planned", "in_progress", "done"):
        return Response({"message": "status must be planned, in_progress, or done"}, status=400)
    if not title:
        return Response({"message": "title is required"}, status=400)

    hours = _calc_hours(start_time, end_time)
    day_name = _day_name(work_date)

    with connection.cursor() as cur:
        cur.execute(
            """
            INSERT INTO admin_work_entries
            (created_by_user_id, work_date, day_name, start_time, end_time, hours, title, description, planned_tasks, completed_tasks, comments, status)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
            """,
            [
                request.admin_user.id,
                work_date,
                day_name,
                start_time,
                end_time,
                hours,
                title,
                body.get("description") or None,
                body.get("planned_tasks") or None,
                body.get("completed_tasks") or None,
                body.get("comments") or None,
                status,
            ],
        )
        eid = cur.lastrowid
        cur.execute("SELECT * FROM admin_work_entries WHERE id = %s", [eid])
        row = _dictfetchall(cur)[0]
    return Response({"item": _serialize_work_entry(row)}, status=201)


@api_view(["PUT", "DELETE"])
@permission_classes([require_permission("daily_worklist")])
def work_entry_detail_view(request, entry_id):
    try:
        eid = int(entry_id)
    except ValueError:
        return Response({"message": "Invalid id"}, status=400)

    if request.method == "DELETE":
        with connection.cursor() as cur:
            cur.execute("DELETE FROM admin_work_entries WHERE id = %s", [eid])
            if cur.rowcount == 0:
                return Response({"message": "Work entry not found"}, status=404)
        return Response({"success": True})

    body = request.data if isinstance(request.data, dict) else {}
    work_date = str(body.get("work_date") or "").strip()
    start_time = str(body.get("start_time") or "").strip()
    end_time = str(body.get("end_time") or "").strip()
    title = str(body.get("title") or "").strip()
    status = str(body.get("status") or "").strip()
    if not (work_date and start_time and end_time and title and status):
        return Response({"message": "work_date, start_time, end_time, title, and status are required"}, status=400)

    hours = _calc_hours(start_time, end_time)
    day_name = _day_name(work_date)
    with connection.cursor() as cur:
        cur.execute(
            """
            UPDATE admin_work_entries
            SET work_date=%s, day_name=%s, start_time=%s, end_time=%s, hours=%s,
                title=%s, description=%s, planned_tasks=%s, completed_tasks=%s, comments=%s, status=%s
            WHERE id=%s
            """,
            [
                work_date,
                day_name,
                start_time,
                end_time,
                hours,
                title,
                body.get("description") or None,
                body.get("planned_tasks") or None,
                body.get("completed_tasks") or None,
                body.get("comments") or None,
                status,
                eid,
            ],
        )
        cur.execute("SELECT * FROM admin_work_entries WHERE id = %s", [eid])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Work entry not found"}, status=404)
    return Response({"item": _serialize_work_entry(rows[0])})


@api_view(["PATCH"])
@permission_classes([require_permission("daily_worklist")])
def work_entry_status_view(request, entry_id):
    try:
        eid = int(entry_id)
    except ValueError:
        return Response({"message": "Invalid id"}, status=400)
    body = request.data if isinstance(request.data, dict) else {}
    status = body.get("status")
    if status not in ("planned", "in_progress", "done"):
        return Response({"message": "status must be planned, in_progress, or done"}, status=400)
    with connection.cursor() as cur:
        cur.execute("UPDATE admin_work_entries SET status = %s WHERE id = %s", [status, eid])
        cur.execute("SELECT * FROM admin_work_entries WHERE id = %s", [eid])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Work entry not found"}, status=404)
    return Response({"item": _serialize_work_entry(rows[0])})


@api_view(["GET", "POST"])
@permission_classes([require_permission("daily_worklist")])
def weekly_targets_view(request):
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute("SELECT * FROM admin_weekly_targets ORDER BY week_start DESC, id DESC")
            rows = _dictfetchall(cur)
        return Response({"items": [_serialize_target(r) for r in rows]})

    body = request.data if isinstance(request.data, dict) else {}
    week_start = str(body.get("week_start") or "").strip()
    if not week_start:
        return Response({"message": "week_start is required"}, status=400)
    try:
        th = float(body.get("target_hours"))
    except Exception:
        return Response({"message": "target_hours must be a valid number"}, status=400)

    with connection.cursor() as cur:
        cur.execute(
            "INSERT INTO admin_weekly_targets (created_by_user_id, week_start, target_hours) VALUES (%s, %s, %s)",
            [request.admin_user.id, week_start, th],
        )
        tid = cur.lastrowid
        cur.execute("SELECT * FROM admin_weekly_targets WHERE id = %s", [tid])
        row = _dictfetchall(cur)[0]
    return Response({"item": _serialize_target(row)}, status=201)


@api_view(["PUT"])
@permission_classes([require_permission("daily_worklist")])
def weekly_target_update_view(request, target_id):
    try:
        tid = int(target_id)
    except ValueError:
        return Response({"message": "Invalid id"}, status=400)
    body = request.data if isinstance(request.data, dict) else {}
    try:
        th = float(body.get("target_hours"))
    except Exception:
        return Response({"message": "target_hours must be a valid number"}, status=400)
    with connection.cursor() as cur:
        cur.execute("UPDATE admin_weekly_targets SET target_hours = %s WHERE id = %s", [th, tid])
        cur.execute("SELECT * FROM admin_weekly_targets WHERE id = %s", [tid])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Weekly target not found"}, status=404)
    return Response({"item": _serialize_target(rows[0])})


# --- My Availability ---

@api_view(["GET", "POST"])
@permission_classes([require_permission("daily_worklist")])
def my_availability_list_create_view(request):
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute("SELECT * FROM admin_availability_entries ORDER BY availability_date DESC, start_time DESC, id DESC")
            rows = _dictfetchall(cur)
        return Response({"items": [_serialize_avail(r) for r in rows]})

    body = request.data if isinstance(request.data, dict) else {}
    avail_date = str(body.get("availability_date") or "").strip()
    start_time = str(body.get("start_time") or "").strip()
    end_time = str(body.get("end_time") or "").strip()
    if not avail_date:
        return Response({"message": "availability_date is required"}, status=400)
    if not start_time or not end_time:
        return Response({"message": "start_time and end_time are required"}, status=400)
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", avail_date):
        return Response({"message": "availability_date must be YYYY-MM-DD"}, status=400)

    d = datetime.date.fromisoformat(avail_date)
    week_start = (d - datetime.timedelta(days=d.weekday())).isoformat()
    day_name = d.strftime("%A")
    hours = _calc_hours(start_time, end_time)

    with connection.cursor() as cur:
        cur.execute(
            """
            INSERT INTO admin_availability_entries
            (created_by_user_id, week_start, availability_date, day_name, start_time, end_time, hours, notes)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
            """,
            [request.admin_user.id, week_start, avail_date, day_name, start_time, end_time, hours, body.get("notes") or None],
        )
        aid = cur.lastrowid
        cur.execute("SELECT * FROM admin_availability_entries WHERE id = %s", [aid])
        row = _dictfetchall(cur)[0]
    return Response({"item": _serialize_avail(row)}, status=201)


@api_view(["PUT", "DELETE"])
@permission_classes([require_permission("daily_worklist")])
def my_availability_detail_view(request, entry_id):
    try:
        aid = int(entry_id)
    except ValueError:
        return Response({"message": "Invalid id"}, status=400)

    if request.method == "DELETE":
        with connection.cursor() as cur:
            cur.execute("DELETE FROM admin_availability_entries WHERE id = %s", [aid])
            if cur.rowcount == 0:
                return Response({"message": "Availability entry not found"}, status=404)
        return Response({"success": True})

    body = request.data if isinstance(request.data, dict) else {}
    avail_date = str(body.get("availability_date") or "").strip()
    start_time = str(body.get("start_time") or "").strip()
    end_time = str(body.get("end_time") or "").strip()
    if not (avail_date and start_time and end_time):
        return Response({"message": "availability_date, start_time, and end_time are required"}, status=400)
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", avail_date):
        return Response({"message": "availability_date must be YYYY-MM-DD"}, status=400)

    d = datetime.date.fromisoformat(avail_date)
    week_start = (d - datetime.timedelta(days=d.weekday())).isoformat()
    day_name = d.strftime("%A")
    hours = _calc_hours(start_time, end_time)

    with connection.cursor() as cur:
        cur.execute(
            """
            UPDATE admin_availability_entries
            SET week_start=%s, availability_date=%s, day_name=%s, start_time=%s, end_time=%s, hours=%s, notes=%s
            WHERE id=%s
            """,
            [week_start, avail_date, day_name, start_time, end_time, hours, body.get("notes") or None, aid],
        )
        cur.execute("SELECT * FROM admin_availability_entries WHERE id = %s", [aid])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Availability entry not found"}, status=404)
    return Response({"item": _serialize_avail(rows[0])})


# --- Tasks2Do ---

@api_view(["GET", "POST"])
@permission_classes([require_permission("tasks2do")])
def tasks_list_create_view(request):
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute("SELECT * FROM admin_tasks ORDER BY created_at DESC, id DESC")
            rows = _dictfetchall(cur)
        return Response({"items": [_serialize_task(r) for r in rows]})

    body = request.data if isinstance(request.data, dict) else {}
    title = str(body.get("title") or "").strip()
    if not title:
        return Response({"message": "title is required"}, status=400)

    with connection.cursor() as cur:
        cur.execute(
            """
            INSERT INTO admin_tasks (title, lead_name, lead_status, followup_category, description, due_date, due_time, status, priority)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)
            """,
            [
                title,
                body.get("lead_name") or None,
                body.get("lead_status") or None,
                body.get("followup_category") or None,
                body.get("description") or None,
                body.get("due_date") or None,
                body.get("due_time") or None,
                body.get("status") or "open",
                body.get("priority") or "medium",
            ],
        )
        tid = cur.lastrowid
        cur.execute("SELECT * FROM admin_tasks WHERE id = %s", [tid])
        row = _dictfetchall(cur)[0]
    return Response({"item": _serialize_task(row)}, status=201)


@api_view(["PUT", "DELETE"])
@permission_classes([require_permission("tasks2do")])
def tasks_detail_view(request, task_id):
    try:
        tid = int(task_id)
    except ValueError:
        return Response({"message": "Invalid task id"}, status=400)

    if request.method == "DELETE":
        with connection.cursor() as cur:
            cur.execute("DELETE FROM admin_tasks WHERE id = %s", [tid])
        return Response({"success": True})

    body = request.data if isinstance(request.data, dict) else {}
    title = str(body.get("title") or "").strip()
    if not title:
        return Response({"message": "title is required"}, status=400)

    with connection.cursor() as cur:
        cur.execute("SELECT * FROM admin_tasks WHERE id = %s LIMIT 1", [tid])
        rows = _dictfetchall(cur)
        if not rows:
            return Response({"message": "Task not found"}, status=404)
        ex = rows[0]
        cur.execute(
            """
            UPDATE admin_tasks
            SET title=%s, lead_name=%s, lead_status=%s, followup_category=%s, description=%s,
                due_date=%s, due_time=%s, status=%s, priority=%s
            WHERE id=%s
            """,
            [
                title,
                body.get("lead_name", ex.get("lead_name")),
                body.get("lead_status", ex.get("lead_status")),
                body.get("followup_category", ex.get("followup_category")),
                body.get("description", ex.get("description")),
                body.get("due_date", ex.get("due_date")),
                body.get("due_time", ex.get("due_time")),
                body.get("status", ex.get("status")),
                body.get("priority", ex.get("priority")),
                tid,
            ],
        )
        cur.execute("SELECT * FROM admin_tasks WHERE id = %s", [tid])
        updated = _dictfetchall(cur)[0]
    return Response({"item": _serialize_task(updated)})


@api_view(["PATCH"])
@permission_classes([require_permission("tasks2do")])
def tasks_status_view(request, task_id):
    try:
        tid = int(task_id)
    except ValueError:
        return Response({"message": "Invalid task id"}, status=400)
    body = request.data if isinstance(request.data, dict) else {}
    status = body.get("status")
    with connection.cursor() as cur:
        cur.execute("UPDATE admin_tasks SET status = %s WHERE id = %s", [status, tid])
        cur.execute("SELECT * FROM admin_tasks WHERE id = %s", [tid])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Task not found"}, status=404)
    return Response({"item": _serialize_task(rows[0])})
