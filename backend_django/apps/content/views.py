import json
import re
from django.db import connection, transaction
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from core.permissions import require_any_permission, require_permission
from core.serialization import as_tinyint, format_iso_datetime
from core.uploads import UploadValidationError, save_uploaded_image


def _dictfetchall(cur) -> list[dict]:
    cols = [c[0] for c in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


def _slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", str(text or "").lower()).strip("-")
    return s or "item"


def _serialize_dates(row: dict, tinyint_fields: tuple[str, ...] = ()) -> dict:
    out = dict(row)
    for k in ("created_at", "published_at"):
        if k in out:
            out[k] = format_iso_datetime(out[k])
    for k in tinyint_fields:
        if k in out:
            out[k] = as_tinyint(out[k])
    return out


# --- Testimonials ---

@api_view(["GET", "POST"])
def testimonials_root_view(request):
    if request.method == "GET":
        with connection.cursor() as cur:
            cur.execute(
                "SELECT id, name, company, text, image_url, rating, sort_order, created_at "
                "FROM testimonials WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
            )
            rows = _dictfetchall(cur)
        return Response([_serialize_dates(r) for r in rows])

    perm = require_permission("testimonials")()
    if not getattr(request, "user", None) or not getattr(request.user, "is_authenticated", False):
        return Response({"message": "Unauthorized"}, status=401)
    if not perm.has_permission(request, None):
        return Response({"message": "Forbidden"}, status=403)

    body = request.data if isinstance(request.data, dict) else {}
    name = str(body.get("name") or "").strip()
    text = str(body.get("text") or "").strip()
    image_url = str(body.get("image_url") or "").strip()
    if not name or not text or not image_url:
        return Response({"message": "name, text, and image_url are required"}, status=400)

    company = str(body.get("company") or "").strip() or None
    rating = int(body.get("rating") or 5)
    sort_order = int(body.get("sort_order") or 0)
    is_pub = 1 if body.get("is_published", 1) in (1, True, "1", "true") else 0

    with connection.cursor() as cur:
        cur.execute(
            """
            INSERT INTO testimonials (name, company, text, image_url, rating, sort_order, is_published)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            [name, company, text, image_url, rating, sort_order, is_pub],
        )
        new_id = cur.lastrowid
        cur.execute("SELECT * FROM testimonials WHERE id = %s", [new_id])
        row = _dictfetchall(cur)[0]
    return Response(_serialize_dates(row, ("is_published",)), status=201)


@api_view(["GET"])
@permission_classes([require_permission("testimonials")])
def testimonials_all_view(_request):
    with connection.cursor() as cur:
        cur.execute("SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC")
        rows = _dictfetchall(cur)
    return Response([_serialize_dates(r, ("is_published",)) for r in rows])


@api_view(["PUT", "DELETE"])
@permission_classes([require_permission("testimonials")])
def testimonials_detail_view(request, item_id):
    if request.method == "DELETE":
        with connection.cursor() as cur:
            cur.execute("DELETE FROM testimonials WHERE id = %s", [item_id])
            if cur.rowcount == 0:
                return Response({"message": "Testimonial not found"}, status=404)
        return Response({"ok": True})

    with connection.cursor() as cur:
        cur.execute("SELECT * FROM testimonials WHERE id = %s LIMIT 1", [item_id])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Testimonial not found"}, status=404)
    ex = rows[0]
    body = request.data if isinstance(request.data, dict) else {}

    with connection.cursor() as cur:
        cur.execute(
            """
            UPDATE testimonials
            SET name = %s, company = %s, text = %s, image_url = %s, rating = %s, sort_order = %s, is_published = %s
            WHERE id = %s
            """,
            [
                body.get("name", ex["name"]),
                body.get("company", ex["company"]),
                body.get("text", ex["text"]),
                body.get("image_url", ex["image_url"]),
                int(body.get("rating", ex["rating"])),
                int(body.get("sort_order", ex["sort_order"])),
                1 if body.get("is_published", ex["is_published"]) in (1, True, "1", "true") else 0,
                item_id,
            ],
        )
        cur.execute("SELECT * FROM testimonials WHERE id = %s", [item_id])
        row = _dictfetchall(cur)[0]
    return Response(_serialize_dates(row, ("is_published",)))


@api_view(["POST"])
@permission_classes([require_permission("testimonials")])
@parser_classes([MultiPartParser, FormParser])
def testimonials_upload_view(request):
    img = request.FILES.get("image")
    if not img:
        return Response({"message": "Image file required"}, status=400)
    try:
        fname = save_uploaded_image(img)
    except UploadValidationError as exc:
        return Response({"message": str(exc)}, status=400)
    return Response({"image_url": f"/api/uploads/images/{fname}"})


# --- Blog ---

@api_view(["GET"])
@permission_classes([AllowAny])
def blog_public_categories_view(_request):
    with connection.cursor() as cur:
        cur.execute(
            """
            SELECT DISTINCT c.id, c.name, c.slug, c.description, c.sort_order, c.created_at
            FROM blog_categories c
            INNER JOIN blog_posts p ON p.category_id = c.id AND p.status = 'published'
            ORDER BY c.sort_order ASC, c.id ASC
            """
        )
        rows = _dictfetchall(cur)
    return Response([_serialize_dates(r) for r in rows])


def _read_blog_media_map() -> dict:
    try:
        with connection.cursor() as cur:
            cur.execute("SELECT `value` FROM settings WHERE `key` = 'blog_post_media' LIMIT 1")
            row = cur.fetchone()
        if row and row[0]:
            parsed = json.loads(row[0])
            if isinstance(parsed, dict):
                return parsed
    except Exception:
        pass
    return {}


def _write_blog_media_map(media_map: dict):
    payload = json.dumps(media_map)
    with connection.cursor() as cur:
        cur.execute(
            "INSERT INTO settings (`key`, `value`) VALUES ('blog_post_media', %s) ON DUPLICATE KEY UPDATE `value` = VALUES(`value`)",
            [payload],
        )


def _attach_blog_media(row: dict, media_map: dict) -> dict:
    out = _serialize_dates(row)
    pid = str(out.get("id") or "")
    entry = media_map.get(pid) if isinstance(media_map, dict) else None
    if not isinstance(entry, dict):
        entry = {}
    banner = str(entry.get("banner_image_url") or "").strip() or None
    gallery = [str(u).strip() for u in (entry.get("gallery_images") or []) if str(u).strip()]
    out["banner_image_url"] = banner
    out["gallery_images"] = gallery
    return out


@api_view(["GET"])
@permission_classes([AllowAny])
def blog_public_posts_view(request):
    cat_slug = request.query_params.get("category")
    params = []
    where = "WHERE p.status = 'published'"
    if cat_slug:
        where += " AND c.slug = %s"
        params.append(cat_slug)
    with connection.cursor() as cur:
        cur.execute(
            f"""
            SELECT p.id, p.category_id, p.title, p.slug, p.excerpt, p.featured_image_url,
                   p.status, p.published_at, p.sort_order, p.created_at,
                   c.name AS category_name, c.slug AS category_slug
            FROM blog_posts p
            LEFT JOIN blog_categories c ON c.id = p.category_id
            {where}
            ORDER BY p.sort_order ASC, p.published_at DESC, p.id DESC
            """,
            params,
        )
        rows = _dictfetchall(cur)
    media_map = _read_blog_media_map()
    return Response([_attach_blog_media(r, media_map) for r in rows])


@api_view(["GET"])
@permission_classes([AllowAny])
def blog_public_post_detail_view(_request, slug):
    if not slug:
        return Response({"message": "slug is required"}, status=400)
    with connection.cursor() as cur:
        cur.execute(
            """
            SELECT p.*, c.name AS category_name, c.slug AS category_slug
            FROM blog_posts p
            LEFT JOIN blog_categories c ON c.id = p.category_id
            WHERE p.slug = %s AND p.status = 'published'
            LIMIT 1
            """,
            [slug],
        )
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Post not found"}, status=404)
    return Response(_attach_blog_media(rows[0], _read_blog_media_map()))


@api_view(["GET"])
@permission_classes([require_any_permission(["blog_categories", "blog_posts"])])
def blog_categories_all_view(_request):
    with connection.cursor() as cur:
        cur.execute("SELECT * FROM blog_categories ORDER BY sort_order ASC, id ASC")
        rows = _dictfetchall(cur)
    return Response([_serialize_dates(r) for r in rows])


@api_view(["POST"])
@permission_classes([require_permission("blog_categories")])
def blog_categories_create_view(request):
    body = request.data if isinstance(request.data, dict) else {}
    name = str(body.get("name") or "").strip()
    if not name:
        return Response({"message": "name is required"}, status=400)
    final_slug = str(body.get("slug") or "").strip() or _slugify(name)
    with connection.cursor() as cur:
        cur.execute("SELECT id FROM blog_categories WHERE slug = %s", [final_slug])
        if cur.fetchone():
            return Response({"message": "Slug already exists"}, status=400)
        cur.execute(
            "INSERT INTO blog_categories (name, slug, description, sort_order) VALUES (%s, %s, %s, %s)",
            [name, final_slug, body.get("description") or None, int(body.get("sort_order") or 0)],
        )
        new_id = cur.lastrowid
        cur.execute("SELECT * FROM blog_categories WHERE id = %s", [new_id])
        row = _dictfetchall(cur)[0]
    return Response(_serialize_dates(row), status=201)


@api_view(["PUT", "DELETE"])
@permission_classes([require_permission("blog_categories")])
def blog_categories_detail_view(request, cat_id):
    if request.method == "DELETE":
        with connection.cursor() as cur:
            cur.execute("DELETE FROM blog_categories WHERE id = %s", [cat_id])
            if cur.rowcount == 0:
                return Response({"message": "Category not found"}, status=404)
        return Response({"ok": True})

    with connection.cursor() as cur:
        cur.execute("SELECT * FROM blog_categories WHERE id = %s LIMIT 1", [cat_id])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Category not found"}, status=404)
    ex = rows[0]
    body = request.data if isinstance(request.data, dict) else {}
    next_slug = str(body.get("slug") or "").strip() or ex["slug"]
    with connection.cursor() as cur:
        cur.execute("SELECT id FROM blog_categories WHERE slug = %s AND id <> %s", [next_slug, cat_id])
        if cur.fetchone():
            return Response({"message": "Slug already exists"}, status=400)
        cur.execute(
            "UPDATE blog_categories SET name = %s, slug = %s, description = %s, sort_order = %s WHERE id = %s",
            [
                body.get("name", ex["name"]),
                next_slug,
                body.get("description", ex["description"]),
                int(body.get("sort_order", ex["sort_order"])),
                cat_id,
            ],
        )
        cur.execute("SELECT * FROM blog_categories WHERE id = %s", [cat_id])
        row = _dictfetchall(cur)[0]
    media_map = _read_blog_media_map()
    if "banner_image_url" in body or "gallery_images" in body:
        prev = media_map.get(str(post_id)) if isinstance(media_map.get(str(post_id)), dict) else {}
        media_map[str(post_id)] = {
            "banner_image_url": str(body.get("banner_image_url", prev.get("banner_image_url") or "")).strip(),
            "gallery_images": [
                str(u).strip()
                for u in (body.get("gallery_images") if "gallery_images" in body else (prev.get("gallery_images") or []))
                if str(u).strip()
            ],
        }
        _write_blog_media_map(media_map)
    return Response(_attach_blog_media(row, media_map))


@api_view(["POST"])
@permission_classes([require_permission("blog_posts")])
@parser_classes([MultiPartParser, FormParser])
def blog_posts_upload_view(request):
    img = request.FILES.get("image")
    if not img:
        return Response({"message": "Image file required"}, status=400)
    try:
        fname = save_uploaded_image(img)
    except UploadValidationError as exc:
        return Response({"message": str(exc)}, status=400)
    return Response({"featured_image_url": f"/api/uploads/images/{fname}"})


@api_view(["GET"])
@permission_classes([require_permission("blog_posts")])
def blog_posts_all_view(_request):
    with connection.cursor() as cur:
        cur.execute(
            """
            SELECT p.*, c.name AS category_name
            FROM blog_posts p
            LEFT JOIN blog_categories c ON c.id = p.category_id
            ORDER BY p.sort_order ASC, p.id DESC
            """
        )
        rows = _dictfetchall(cur)
    media_map = _read_blog_media_map()
    return Response([_attach_blog_media(r, media_map) for r in rows])


@api_view(["POST"])
@permission_classes([require_permission("blog_posts")])
def blog_posts_create_view(request):
    body = request.data if isinstance(request.data, dict) else {}
    title = str(body.get("title") or "").strip()
    if not title:
        return Response({"message": "title is required"}, status=400)
    final_slug = str(body.get("slug") or "").strip() or _slugify(title)
    with transaction.atomic():
        with connection.cursor() as cur:
            cur.execute("SELECT id FROM blog_posts WHERE slug = %s", [final_slug])
            if cur.fetchone():
                return Response({"message": "Slug already exists"}, status=400)
            cur.execute(
                """
                INSERT INTO blog_posts (category_id, title, slug, excerpt, body, featured_image_url, status, published_at, sort_order)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                """,
                [
                    body.get("category_id") or None,
                    title,
                    final_slug,
                    body.get("excerpt") or None,
                    body.get("body") or None,
                    body.get("featured_image_url") or None,
                    body.get("status") or "draft",
                    body.get("published_at") or None,
                    int(body.get("sort_order") or 0),
                ],
            )
            new_id = cur.lastrowid
            cur.execute(
                """
                SELECT p.*, c.name AS category_name FROM blog_posts p
                LEFT JOIN blog_categories c ON c.id = p.category_id
                WHERE p.id = %s
                """,
                [new_id],
            )
            row = _dictfetchall(cur)[0]
        media_map = _read_blog_media_map()
        if "banner_image_url" in body or "gallery_images" in body:
            media_map[str(new_id)] = {
                "banner_image_url": str(body.get("banner_image_url") or "").strip(),
                "gallery_images": [str(u).strip() for u in (body.get("gallery_images") or []) if str(u).strip()],
            }
            _write_blog_media_map(media_map)
    return Response(_attach_blog_media(row, media_map), status=201)


@api_view(["PUT", "DELETE"])
@permission_classes([require_permission("blog_posts")])
def blog_posts_detail_view(request, post_id):
    if request.method == "DELETE":
        with connection.cursor() as cur:
            cur.execute("DELETE FROM blog_posts WHERE id = %s", [post_id])
            if cur.rowcount == 0:
                return Response({"message": "Post not found"}, status=404)
        media_map = _read_blog_media_map()
        if str(post_id) in media_map:
            media_map.pop(str(post_id), None)
            _write_blog_media_map(media_map)
        return Response({"ok": True})

    with connection.cursor() as cur:
        cur.execute("SELECT * FROM blog_posts WHERE id = %s LIMIT 1", [post_id])
        rows = _dictfetchall(cur)
    if not rows:
        return Response({"message": "Post not found"}, status=404)
    ex = rows[0]
    body = request.data if isinstance(request.data, dict) else {}
    next_slug = str(body.get("slug") or "").strip() or ex["slug"]
    with connection.cursor() as cur:
        cur.execute("SELECT id FROM blog_posts WHERE slug = %s AND id <> %s", [next_slug, post_id])
        if cur.fetchone():
            return Response({"message": "Slug already exists"}, status=400)
        cur.execute(
            """
            UPDATE blog_posts SET category_id = %s, title = %s, slug = %s, excerpt = %s, body = %s,
              featured_image_url = %s, status = %s, published_at = %s, sort_order = %s
            WHERE id = %s
            """,
            [
                body.get("category_id", ex["category_id"]),
                body.get("title", ex["title"]),
                next_slug,
                body.get("excerpt", ex["excerpt"]),
                body.get("body", ex["body"]),
                body.get("featured_image_url", ex["featured_image_url"]),
                body.get("status", ex["status"]),
                body.get("published_at", ex["published_at"]),
                int(body.get("sort_order", ex["sort_order"])),
                post_id,
            ],
        )
        cur.execute(
            """
            SELECT p.*, c.name AS category_name FROM blog_posts p
            LEFT JOIN blog_categories c ON c.id = p.category_id
            WHERE p.id = %s
            """,
            [post_id],
        )
        row = _dictfetchall(cur)[0]
    media_map = _read_blog_media_map()
    if "banner_image_url" in body or "gallery_images" in body:
        prev = media_map.get(str(post_id)) if isinstance(media_map.get(str(post_id)), dict) else {}
        media_map[str(post_id)] = {
            "banner_image_url": str(body.get("banner_image_url", prev.get("banner_image_url") or "")).strip(),
            "gallery_images": [
                str(u).strip()
                for u in (body.get("gallery_images") if "gallery_images" in body else (prev.get("gallery_images") or []))
                if str(u).strip()
            ],
        }
        _write_blog_media_map(media_map)
    return Response(_attach_blog_media(row, media_map))
