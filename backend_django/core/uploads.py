import re
import time
from pathlib import Path
from django.conf import settings

MAX_UPLOAD_BYTES = 25 * 1024 * 1024
MAX_VIDEO_UPLOAD_BYTES = 100 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_VIDEO_TYPES = {"video/mp4", "video/webm", "video/quicktime"}
ALLOWED_VIDEO_EXTS = {".mp4", ".webm", ".mov"}
ALLOWED_RESUME_TYPES = {"application/pdf"}


class UploadValidationError(Exception):
    pass


def _ensure_dirs():
    uploads_dir = Path(settings.UPLOADS_DIR)
    images_dir = uploads_dir / "images"
    videos_dir = uploads_dir / "videos"
    resumes_dir = uploads_dir / "resumes"
    images_dir.mkdir(parents=True, exist_ok=True)
    videos_dir.mkdir(parents=True, exist_ok=True)
    resumes_dir.mkdir(parents=True, exist_ok=True)
    return images_dir, resumes_dir, videos_dir


def _letter_suffix(n: int) -> str:
    res = []
    n += 1
    while n > 0:
        n, rem = divmod(n - 1, 26)
        res.append(chr(ord("a") + rem))
    return "".join(reversed(res))


def _technoadviser_image_filename(original_name: str, images_dir: Path, prefix_name: str | None = None) -> str:
    raw = Path(str(original_name or "media.png"))
    ext = (raw.suffix or ".png").lower()
    if prefix_name:
        stem = re.sub(r"\d+", " ", str(prefix_name).lower())
        stem = re.sub(r"[^a-z]+", "-", stem).strip("-")
        stem = re.sub(r"-{2,}", "-", stem) or "project"
        if len(stem) > 56:
            stem = stem[:56].rstrip("-") or "project"
        base = f"technoadviser_{stem}"
    else:
        stem = re.sub(r"\d+", " ", raw.stem.lower())
        stem = re.sub(r"\b(screencapture|screenshot|whatsapp|image|at|am|pm|wp|content|uploads|technoadviser)\b", " ", stem)
        stem = re.sub(r"[^a-z]+", "-", stem).strip("-")
        stem = re.sub(r"-{2,}", "-", stem) or "media"
        if len(stem) > 48:
            stem = stem[:48].rstrip("-") or "media"
        base = f"technoadviser-{stem}"
    candidate = f"{base}{ext}"
    idx = 0
    while (images_dir / candidate).exists():
        candidate = f"{base}-{_letter_suffix(idx)}{ext}"
        idx += 1
    return candidate


def _multer_filename(original_name: str) -> str:
    sanitized = re.sub(r"\s+", "-", str(original_name or "file"))
    return f"{int(time.time() * 1000)}-{sanitized}"


def save_uploaded_image(uploaded_file, prefix_name: str | None = None) -> str:
    """Save JPG/PNG/WEBP image to `uploads/images/` with technoadviser prefix and no numbers."""
    if uploaded_file.size > MAX_UPLOAD_BYTES:
        raise UploadValidationError("File too large")
    ctype = getattr(uploaded_file, "content_type", "") or ""
    if ctype not in ALLOWED_IMAGE_TYPES:
        raise UploadValidationError("Only JPG, PNG, WEBP images allowed")
    images_dir, _, _ = _ensure_dirs()
    filename = _technoadviser_image_filename(uploaded_file.name, images_dir, prefix_name=prefix_name)
    dest = images_dir / filename
    with open(dest, "wb") as fh:
        for chunk in uploaded_file.chunks():
            fh.write(chunk)
    return filename


def save_uploaded_resume(uploaded_file) -> str:
    """Save PDF resume (max 5MB) to `uploads/resumes/` and return filename."""
    if uploaded_file.size > MAX_UPLOAD_BYTES:
        raise UploadValidationError("File too large")
    ctype = getattr(uploaded_file, "content_type", "") or ""
    if ctype not in ALLOWED_RESUME_TYPES:
        raise UploadValidationError("Only PDF resumes are allowed")
    _, resumes_dir, _ = _ensure_dirs()
    filename = _multer_filename(uploaded_file.name)
    dest = resumes_dir / filename
    with open(dest, "wb") as fh:
        for chunk in uploaded_file.chunks():
            fh.write(chunk)
    return filename


def save_uploaded_video(uploaded_file, prefix_name: str | None = None) -> str:
    """Save MP4/WebM video (max 100MB) to `uploads/videos/` with technoadviser prefix."""
    if uploaded_file.size > MAX_VIDEO_UPLOAD_BYTES:
        raise UploadValidationError("Video file must be 100 MB or smaller")
    ext = Path(str(uploaded_file.name or "")).suffix.lower()
    ctype = getattr(uploaded_file, "content_type", "") or ""
    if ctype not in ALLOWED_VIDEO_TYPES and ext not in ALLOWED_VIDEO_EXTS:
        raise UploadValidationError("Only MP4 and WebM videos are allowed")
    _, _, videos_dir = _ensure_dirs()
    filename = _technoadviser_image_filename(uploaded_file.name or "video.mp4", videos_dir, prefix_name=prefix_name)
    dest = videos_dir / filename
    with open(dest, "wb") as fh:
        for chunk in uploaded_file.chunks():
            fh.write(chunk)
    return filename
