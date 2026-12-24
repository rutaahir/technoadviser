import json
import re
from pathlib import Path
from django.conf import settings
from django.db import connection
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from core.permissions import require_permission
from core.serialization import format_iso_datetime
from core.uploads import UploadValidationError, save_uploaded_image


def _dictfetchall(cur) -> list[dict]:
    cols = [c[0] for c in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


def _normalize_thumb(url):
    if not url or not isinstance(url, str):
        return url
    if url.startswith("/uploads/images/"):
        return url.replace("/uploads/images/", "/api/uploads/images/", 1)
    return url


def _normalize_project(row: dict) -> dict:
    out = dict(row)
    out["thumbnail_url"] = _normalize_thumb(out.get("thumbnail_url"))
    out["country_flag"] = _normalize_thumb(out.get("country_flag"))
    if "created_at" in out:
        out["created_at"] = format_iso_datetime(out["created_at"])
    return out


def _normalize_categories(val):
    if val is None or not isinstance(val, str):
        return None
    parts = [s.strip() for s in re.split(r"[,;]", val) if s.strip()]
    seen = set()
    unique = []
    for p in parts:
        k = p.lower()
        if k not in seen:
            seen.add(k)
            unique.append(p)
    return ", ".join(unique) if unique else None


def _parse_gallery(val) -> list[str]:
    if not val:
        return []
    if isinstance(val, list):
        return [x for x in val if x]
    if isinstance(val, str):
        try:
            parsed = json.loads(val)
            if isinstance(parsed, list):
                return [x for x in parsed if x]
        except Exception:
            pass
        return [x.strip() for x in re.split(r"[\n,]", val) if x.strip()]
    return []


@api_view(["GET", "POST"])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def portfolio_root_view(request):
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute(
                "SELECT * FROM portfolio_projects WHERE status = 'published' ORDER BY priority ASC, created_at DESC"
            )
            rows = _dictfetchall(cur)
        return Response([_normalize_project(r) for r in rows])

    # POST /api/portfolio -> requirePermission("portfolio")
    perm = require_permission("portfolio")()
    if not getattr(request, "user", None) or not getattr(request.user, "is_authenticated", False):
        return Response({"message": "Unauthorized"}, status=401)
    if not perm.has_permission(request, None):
        return Response({"message": "Forbidden"}, status=403)

    body = request.data
    title = str(body.get("title") or "").strip()
    if not title:
        return Response({"message": "Title is required"}, status=400)

    thumb_files = request.FILES.getlist("thumbnail")
    gallery_files = request.FILES.getlist("gallery_images")
    try:
        thumb_url = (
            f"/api/uploads/images/{save_uploaded_image(thumb_files[0])}"
            if thumb_files
            else (body.get("thumbnail_url") or None)
        )
        uploaded_gallery = [f"/api/uploads/images/{save_uploaded_image(f)}" for f in gallery_files]
    except UploadValidationError as exc:
        return Response({"message": str(exc)}, status=400)

    existing_gallery = _parse_gallery(body.get("gallery_images"))
    merged_gallery = uploaded_gallery + existing_gallery
    gallery_json = json.dumps(merged_gallery) if merged_gallery else None

    cat = _normalize_categories(body.get("category"))
    status = body.get("status") if body.get("status") in ("published", "draft") else "draft"
    try:
        priority = int(body.get("priority") or 0)
    except Exception:
        priority = 0

    with connection.cursor() as cur:
        cur.execute(
            """
            INSERT INTO portfolio_projects
            (title, category, description_title, description, message_title, message, tags, tech_stack,
             thumbnail_url, project_url, status, priority, gallery_images, client_name, country,
             country_flag, project_date, features)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            [
                title,
                cat,
                body.get("description_title") or None,
                body.get("description") or None,
                body.get("message_title") or None,
                body.get("message") or None,
                body.get("tags") or None,
                body.get("tech_stack") or None,
                thumb_url,
                body.get("project_url") or None,
                status,
                priority,
                gallery_json,
                body.get("client_name") or None,
                body.get("country") or None,
                body.get("country_flag") or None,
                body.get("project_date") or None,
                body.get("features") or None,
            ],
        )
        new_id = cur.lastrowid
        cur.execute("SELECT * FROM portfolio_projects WHERE id = %s", [new_id])
        created = _dictfetchall(cur)[0]
    return Response(_normalize_project(created), status=201)


@api_view(["GET"])
@permission_classes([require_permission("portfolio")])
def portfolio_all_view(_request):
    with connection.cursor() as cur:
        cur.execute("SELECT * FROM portfolio_projects ORDER BY priority ASC, created_at DESC")
        rows = _dictfetchall(cur)
    return Response([_normalize_project(r) for r in rows])


@api_view(["GET"])
@permission_classes([require_permission("portfolio")])
def portfolio_admin_detail_view(_request, project_id):
    with connection.cursor() as cur:
        cur.execute("SELECT * FROM portfolio_projects WHERE id = %s LIMIT 1", [project_id])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Project not found"}, status=404)
    return Response(_normalize_project(rows[0]))


@api_view(["POST"])
@permission_classes([require_permission("portfolio")])
def portfolio_reorder_view(request):
    body = request.data if isinstance(request.data, dict) else {}
    items = body.get("items") or body.get("order") or []
    if not isinstance(items, list):
        return Response({"message": "Invalid order payload"}, status=400)
    with connection.cursor() as cur:
        for idx, item in enumerate(items):
            if isinstance(item, dict) and "id" in item:
                cur.execute(
                    "UPDATE portfolio_projects SET priority = %s WHERE id = %s",
                    [int(item.get("priority", idx)), item["id"]],
                )
            elif isinstance(item, (int, str)):
                cur.execute("UPDATE portfolio_projects SET priority = %s WHERE id = %s", [idx, item])
    return Response({"ok": True})


@api_view(["GET", "POST", "PUT", "DELETE"])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def portfolio_detail_view(request, project_id):
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute(
                "SELECT * FROM portfolio_projects WHERE id = %s AND status = 'published' LIMIT 1",
                [project_id],
            )
            rows = _dictfetchall(cur)
        if not rows:
            return Response({"message": "Project not found"}, status=404)
        return Response(_normalize_project(rows[0]))

    perm = require_permission("portfolio")()
    if not getattr(request, "user", None) or not getattr(request.user, "is_authenticated", False):
        return Response({"message": "Unauthorized"}, status=401)
    if not perm.has_permission(request, None):
        return Response({"message": "Forbidden"}, status=403)

    if request.method == "DELETE":
        with connection.cursor() as cur:
            cur.execute("DELETE FROM portfolio_projects WHERE id = %s", [project_id])
        return Response({"message": "Project deleted"})

    with connection.cursor() as cur:
        cur.execute("SELECT * FROM portfolio_projects WHERE id = %s LIMIT 1", [project_id])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Project not found"}, status=404)
    existing = rows[0]

    body = request.data
    thumb_files = request.FILES.getlist("thumbnail")
    gallery_files = request.FILES.getlist("gallery_images")
    try:
        thumb_url = (
            f"/api/uploads/images/{save_uploaded_image(thumb_files[0])}"
            if thumb_files
            else (body.get("thumbnail_url") if "thumbnail_url" in body else existing.get("thumbnail_url"))
        )
        uploaded_gallery = [f"/api/uploads/images/{save_uploaded_image(f)}" for f in gallery_files]
    except UploadValidationError as exc:
        return Response({"message": str(exc)}, status=400)

    if "gallery_images" in body or uploaded_gallery:
        base_gallery = _parse_gallery(body.get("gallery_images")) if "gallery_images" in body else _parse_gallery(existing.get("gallery_images"))
        merged = base_gallery + uploaded_gallery
        gallery_json = json.dumps(merged) if merged else None
    else:
        gallery_json = existing.get("gallery_images")

    title = str(body.get("title") if "title" in body else existing["title"]).strip()
    cat = _normalize_categories(body.get("category")) if "category" in body else existing.get("category")
    status = body.get("status", existing.get("status") or "draft")
    try:
        priority = int(body.get("priority", existing.get("priority") or 0))
    except Exception:
        priority = existing.get("priority") or 0

    with connection.cursor() as cur:
        cur.execute(
            """
            UPDATE portfolio_projects SET
              title = %s, category = %s, description_title = %s, description = %s,
              message_title = %s, message = %s, tags = %s, tech_stack = %s,
              thumbnail_url = %s, project_url = %s, status = %s, priority = %s,
              gallery_images = %s, client_name = %s, country = %s, country_flag = %s,
              project_date = %s, features = %s
            WHERE id = %s
            """,
            [
                title,
                cat,
                body.get("description_title", existing.get("description_title")),
                body.get("description", existing.get("description")),
                body.get("message_title", existing.get("message_title")),
                body.get("message", existing.get("message")),
                body.get("tags", existing.get("tags")),
                body.get("tech_stack", existing.get("tech_stack")),
                thumb_url,
                body.get("project_url", existing.get("project_url")),
                status,
                priority,
                gallery_json,
                body.get("client_name", existing.get("client_name")),
                body.get("country", existing.get("country")),
                body.get("country_flag", existing.get("country_flag")),
                body.get("project_date", existing.get("project_date")),
                body.get("features", existing.get("features")),
                project_id,
            ],
        )
        cur.execute("SELECT * FROM portfolio_projects WHERE id = %s", [project_id])
        updated = _dictfetchall(cur)[0]
    return Response(_normalize_project(updated))


@api_view(["PATCH"])
@permission_classes([require_permission("portfolio")])
def portfolio_status_view(request, project_id):
    body = request.data if isinstance(request.data, dict) else {}
    status = body.get("status")
    if status not in ("published", "draft"):
        return Response({"message": "Invalid status"}, status=400)
    with connection.cursor() as cur:
        cur.execute("UPDATE portfolio_projects SET status = %s WHERE id = %s", [status, project_id])
        cur.execute("SELECT * FROM portfolio_projects WHERE id = %s", [project_id])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Project not found"}, status=404)
    return Response(_normalize_project(rows[0]))


# --- Settings ---

@api_view(["GET", "POST"])
def portfolio_settings_view(request):
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute("SELECT `value` FROM settings WHERE `key` = 'portfolio_display_limit'")
            row = cur.fetchone()
        if not row:
            return Response({"portfolio_display_limit": 3})
        try:
            val = int(row[0]) or 3
        except Exception:
            val = 3
        return Response({"portfolio_display_limit": val})

    perm = require_permission("portfolio")()
    if not getattr(request, "user", None) or not getattr(request.user, "is_authenticated", False):
        return Response({"message": "Unauthorized"}, status=401)
    if not perm.has_permission(request, None):
        return Response({"message": "Forbidden"}, status=403)

    body = request.data if isinstance(request.data, dict) else {}
    try:
        val = int(body.get("portfolio_display_limit"))
    except Exception:
        return Response({"message": "Invalid display limit (must be integer >= 1)"}, status=400)
    if val < 1:
        return Response({"message": "Invalid display limit (must be integer >= 1)"}, status=400)
    safe_val = min(val, 1000)
    with connection.cursor() as cur:
        cur.execute(
            "INSERT INTO settings (`key`, `value`) VALUES ('portfolio_display_limit', %s) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)",
            [str(safe_val)],
        )
    return Response({"portfolio_display_limit": safe_val})


def _load_default_home_data() -> dict:
    p = Path(__file__).resolve().parent / "default_home_data.json"
    if p.exists():
        return json.loads(p.read_text(encoding="utf-8"))
    return {}


@api_view(["GET", "POST"])
def home_settings_view(request):
    defaults = _load_default_home_data()
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute("SELECT `value` FROM settings WHERE `key` = 'home_page_data'")
            row = cur.fetchone()
        if not row or not row[0]:
            serialized = json.dumps(defaults)
            with connection.cursor() as cur:
                cur.execute(
                    "INSERT INTO settings (`key`, `value`) VALUES ('home_page_data', %s) ON DUPLICATE KEY UPDATE `value` = `value`",
                    [serialized],
                )
            return Response(defaults)
        try:
            parsed = json.loads(row[0])
            return Response({**defaults, **parsed} if isinstance(parsed, dict) else defaults)
        except Exception:
            return Response(defaults)

    perm = require_permission("portfolio")()
    if not getattr(request, "user", None) or not getattr(request.user, "is_authenticated", False):
        return Response({"message": "Unauthorized"}, status=401)
    if not perm.has_permission(request, None):
        return Response({"message": "Forbidden"}, status=403)

    payload = request.data
    if not isinstance(payload, dict):
        return Response({"message": "Invalid home settings payload"}, status=400)
    serialized = json.dumps(payload)
    with connection.cursor() as cur:
        cur.execute(
            "INSERT INTO settings (`key`, `value`) VALUES ('home_page_data', %s) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)",
            [serialized],
        )
    return Response(payload)


def _read_home_data_dict() -> dict:
    defaults = _load_default_home_data()
    with connection.cursor() as cur:
        cur.execute("SELECT `value` FROM settings WHERE `key` = 'home_page_data'")
        row = cur.fetchone()
    if not row or not row[0]:
        return defaults
    try:
        parsed = json.loads(row[0])
        return {**defaults, **parsed} if isinstance(parsed, dict) else defaults
    except Exception:
        return defaults


def _write_home_data_dict(data: dict) -> None:
    serialized = json.dumps(data)
    with connection.cursor() as cur:
        cur.execute(
            "INSERT INTO settings (`key`, `value`) VALUES ('home_page_data', %s) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)",
            [serialized],
        )


def _split_customer_rows(items: list[dict]) -> tuple[list[dict], list[dict]]:
    if not items:
        return [], []
    half = (len(items) + 1) // 2
    return items[:half], items[half:]


def _get_unified_customers(home_data: dict) -> list[dict]:
    cust = home_data.get("customers") or {}
    combined = list(cust.get("row1") or []) + list(cust.get("row2") or [])
    seen = set()
    unique = []
    for item in combined:
        if not isinstance(item, dict):
            continue
        name = str(item.get("name") or "").strip()
        logo = str(item.get("logo") or "").strip()
        if not name or not logo:
            continue
        key = name.lower()
        if key in seen:
            continue
        seen.add(key)
        unique.append({"name": name, "logo": logo})
    return unique


@api_view(["GET", "POST", "PUT"])
@permission_classes([AllowAny])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def customer_logos_view(request):
    """Public GET and Superadmin/Admin POST/PUT for customer logos stored in MySQL settings."""
    home_data = _read_home_data_dict()
    cust = home_data.get("customers") or {}
    items = _get_unified_customers(home_data)

    if request.method == "GET":
        return Response(
            {
                "badge": cust.get("badge", "Our Valuable"),
                "badgeAccent": cust.get("badgeAccent", "CUSTOMERS"),
                "subtext": cust.get(
                    "subtext",
                    "Technoadviser has worked closely with 500+ customers and trusted brands.",
                ),
                "items": items,
            }
        )

    perm = require_permission("portfolio")()
    if not getattr(request, "user", None) or not getattr(request.user, "is_authenticated", False):
        return Response({"message": "Unauthorized"}, status=401)
    if not perm.has_permission(request, None):
        return Response({"message": "Forbidden"}, status=403)

    if request.method == "POST":
        name = str(request.data.get("name") or "").strip()
        if not name:
            return Response({"message": "Client name is required"}, status=400)

        logo_url = str(request.data.get("logo") or "").strip()
        img_file = request.FILES.get("image") or request.FILES.get("logo_file")
        if img_file:
            try:
                fname = save_uploaded_image(img_file)
                logo_url = f"/api/uploads/images/{fname}"
            except UploadValidationError as exc:
                return Response({"message": str(exc)}, status=400)

        if not logo_url:
            return Response({"message": "Logo image file or URL is required"}, status=400)

        items = [it for it in items if it["name"].lower() != name.lower()]
        items.append({"name": name, "logo": logo_url})
        row1, row2 = _split_customer_rows(items)
        home_data["customers"] = {**cust, "row1": row1, "row2": row2}
        _write_home_data_dict(home_data)
        return Response({"ok": True, "items": items}, status=201)

    # PUT: replace full list order
    raw_items = request.data.get("items")
    if not isinstance(raw_items, list):
        return Response({"message": "items array is required"}, status=400)
    cleaned = []
    for it in raw_items:
        if isinstance(it, dict) and str(it.get("name") or "").strip() and str(it.get("logo") or "").strip():
            cleaned.append({"name": str(it["name"]).strip(), "logo": str(it["logo"]).strip()})
    row1, row2 = _split_customer_rows(cleaned)
    home_data["customers"] = {**cust, "row1": row1, "row2": row2}
    _write_home_data_dict(home_data)
    return Response({"ok": True, "items": cleaned})


@api_view(["DELETE"])
@permission_classes([AllowAny])
def customer_logos_item_view(request, idx):
    """Superadmin/Admin DELETE customer logo by index."""
    perm = require_permission("portfolio")()
    if not getattr(request, "user", None) or not getattr(request.user, "is_authenticated", False):
        return Response({"message": "Unauthorized"}, status=401)
    if not perm.has_permission(request, None):
        return Response({"message": "Forbidden"}, status=403)

    home_data = _read_home_data_dict()
    cust = home_data.get("customers") or {}
    items = _get_unified_customers(home_data)
    try:
        index = int(idx)
    except ValueError:
        return Response({"message": "Invalid logo index"}, status=400)
    if index < 0 or index >= len(items):
        return Response({"message": "Logo not found"}, status=404)

    removed = items.pop(index)
    row1, row2 = _split_customer_rows(items)
    home_data["customers"] = {**cust, "row1": row1, "row2": row2}
    _write_home_data_dict(home_data)
    return Response({"ok": True, "removed": removed, "items": items})


def _save_uploaded_video(file_obj) -> str:
    """Validate and save an uploaded MP4/WebM/MOV review video into uploads/videos/."""
    orig_name = Path(getattr(file_obj, "name", "video.mp4")).name
    ext = Path(orig_name).suffix.lower()
    if ext not in {".mp4", ".webm", ".mov", ".m4v"}:
        raise UploadValidationError("Only MP4, WebM, MOV, or M4V videos are allowed")
    max_bytes = 50 * 1024 * 1024
    if getattr(file_obj, "size", 0) > max_bytes:
        raise UploadValidationError("Video file exceeds 50MB limit")

    import time
    safe_stem = re.sub(r"[^a-zA-Z0-9_-]+", "-", Path(orig_name).stem).strip("-") or "review"
    fname = f"{int(time.time() * 1000)}-{safe_stem}{ext}"
    videos_dir = Path(settings.UPLOADS_DIR) / "videos"
    videos_dir.mkdir(parents=True, exist_ok=True)
    dest = videos_dir / fname
    with dest.open("wb") as out:
        for chunk in file_obj.chunks():
            out.write(chunk)
    return fname


@api_view(["GET", "POST", "PUT"])
@permission_classes([AllowAny])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def review_videos_view(request):
    """Public GET and Admin POST/PUT for client review videos stored in MySQL settings."""
    home_data = _read_home_data_dict()
    t_sec = dict(home_data.get("testimonialsSection") or {})
    videos = list(t_sec.get("videos") or [])

    if request.method == "GET":
        return Response({"items": videos})

    perm = require_permission("testimonials")()
    if not getattr(request, "user", None) or not getattr(request.user, "is_authenticated", False):
        return Response({"message": "Unauthorized"}, status=401)
    if not perm.has_permission(request, None):
        return Response({"message": "Forbidden"}, status=403)

    if request.method == "POST":
        client_name = str(request.data.get("clientName") or "").strip()
        role = str(request.data.get("role") or "Verified Client").strip()
        duration = str(request.data.get("duration") or "01:00").strip()
        quote = str(request.data.get("quote") or "").strip()
        video_url = str(request.data.get("videoUrl") or "").strip()
        poster_url = str(request.data.get("poster") or "").strip()

        if not client_name:
            return Response({"message": "Client name is required"}, status=400)

        vid_file = request.FILES.get("video") or request.FILES.get("video_file")
        if vid_file:
            try:
                vname = _save_uploaded_video(vid_file)
                video_url = f"/api/uploads/videos/{vname}"
            except UploadValidationError as exc:
                return Response({"message": str(exc)}, status=400)

        poster_file = request.FILES.get("poster_file") or request.FILES.get("image")
        if poster_file:
            try:
                pname = save_uploaded_image(poster_file)
                poster_url = f"/api/uploads/images/{pname}"
            except UploadValidationError as exc:
                return Response({"message": str(exc)}, status=400)

        if not video_url and not poster_url:
            return Response({"message": "Please upload a video file or provide a video URL"}, status=400)

        import time
        new_item = {
            "id": f"rev-{int(time.time() * 1000)}",
            "clientName": client_name,
            "role": role,
            "poster": poster_url or "/client/testimonials/client-rahul.jpg",
            "videoUrl": video_url,
            "duration": duration,
            "quote": quote,
        }
        videos.append(new_item)
        t_sec["videos"] = videos
        home_data["testimonialsSection"] = t_sec
        _write_home_data_dict(home_data)
        return Response({"ok": True, "items": videos}, status=201)

    raw_items = request.data.get("items")
    if not isinstance(raw_items, list):
        return Response({"message": "items array is required"}, status=400)
    t_sec["videos"] = raw_items
    home_data["testimonialsSection"] = t_sec
    _write_home_data_dict(home_data)
    return Response({"ok": True, "items": raw_items})


@api_view(["DELETE"])
@permission_classes([AllowAny])
def review_videos_item_view(request, idx):
    """Admin DELETE review video by index."""
    perm = require_permission("testimonials")()
    if not getattr(request, "user", None) or not getattr(request.user, "is_authenticated", False):
        return Response({"message": "Unauthorized"}, status=401)
    if not perm.has_permission(request, None):
        return Response({"message": "Forbidden"}, status=403)

    home_data = _read_home_data_dict()
    t_sec = dict(home_data.get("testimonialsSection") or {})
    videos = list(t_sec.get("videos") or [])
    try:
        index = int(idx)
    except ValueError:
        return Response({"message": "Invalid video index"}, status=400)
    if index < 0 or index >= len(videos):
        return Response({"message": "Video not found"}, status=404)

    removed = videos.pop(index)
    t_sec["videos"] = videos
    home_data["testimonialsSection"] = t_sec
    _write_home_data_dict(home_data)
    return Response({"ok": True, "removed": removed, "items": videos})
