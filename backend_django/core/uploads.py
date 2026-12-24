import re
import time
from pathlib import Path
from django.conf import settings

MAX_UPLOAD_BYTES = 5 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_RESUME_TYPES = {"application/pdf"}


class UploadValidationError(Exception):
    pass


def _ensure_dirs():
    uploads_dir = Path(settings.UPLOADS_DIR)
    images_dir = uploads_dir / "images"
    resumes_dir = uploads_dir / "resumes"
    images_dir.mkdir(parents=True, exist_ok=True)
    resumes_dir.mkdir(parents=True, exist_ok=True)
    return images_dir, resumes_dir


def _multer_filename(original_name: str) -> str:
    sanitized = re.sub(r"\s+", "-", str(original_name or "file"))
    return f"{int(time.time() * 1000)}-{sanitized}"


def save_uploaded_image(uploaded_file) -> str:
    """Save JPG/PNG/WEBP image (max 5MB) to `uploads/images/` and return filename."""
    if uploaded_file.size > MAX_UPLOAD_BYTES:
        raise UploadValidationError("File too large")
    ctype = getattr(uploaded_file, "content_type", "") or ""
    if ctype not in ALLOWED_IMAGE_TYPES:
        raise UploadValidationError("Only JPG, PNG, WEBP images allowed")
    images_dir, _ = _ensure_dirs()
    filename = _multer_filename(uploaded_file.name)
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
    _, resumes_dir = _ensure_dirs()
    filename = _multer_filename(uploaded_file.name)
    dest = resumes_dir / filename
    with open(dest, "wb") as fh:
        for chunk in uploaded_file.chunks():
            fh.write(chunk)
    return filename
