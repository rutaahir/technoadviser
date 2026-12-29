from pathlib import Path
import os
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent

# Load backend_django/.env if present, else fallback to ../api/.env for shared secrets
env_path = BASE_DIR / ".env"
if env_path.exists():
    load_dotenv(env_path)
else:
    api_env = BASE_DIR.parent / "api" / ".env"
    if api_env.exists():
        load_dotenv(api_env)

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY") or os.environ.get("JWT_SECRET", "dev-insecure-secret")
JWT_SECRET = os.environ.get("JWT_SECRET", "")
CREDENTIALS_ENCRYPTION_KEY = os.environ.get("CREDENTIALS_ENCRYPTION_KEY", "")
RECAPTCHA_SECRET_KEY = os.environ.get("RECAPTCHA_SECRET_KEY", "")
RECAPTCHA_BYPASS_FOR_TESTS = False

DEBUG = False
ALLOWED_HOSTS = ["*"]
APPEND_SLASH = False

INSTALLED_APPS = [
    "django.contrib.staticfiles",
    "rest_framework",
    "corsheaders",
    "apps.accounts",
    "apps.portfolio",
    "apps.careers",
    "apps.enquiries",
    "apps.crm",
    "apps.worklist",
    "apps.content",
    "apps.mail_settings",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.mysql",
        "NAME": os.environ.get("DB_NAME", "technoadviser"),
        "USER": os.environ.get("DB_USER", "root"),
        "PASSWORD": os.environ.get("DB_PASSWORD", ""),
        "HOST": os.environ.get("DB_HOST", "localhost"),
        "PORT": os.environ.get("DB_PORT", "3306"),
        "OPTIONS": {
            "charset": "utf8mb4",
            "init_command": "SET sql_mode='STRICT_TRANS_TABLES'",
        },
    },
    "internal": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "internal.sqlite3",
    },
}

DATABASE_ROUTERS = ["core.db_router.NoLiveMigrationsRouter"]

# CORS parity with Express server.js
_cors_raw = os.environ.get("CORS_ORIGIN", "http://localhost:8080")
CORS_ALLOWED_ORIGINS = [o.strip() for o in _cors_raw.split(",") if o.strip()]
_cors_regex = os.environ.get("CORS_ORIGIN_REGEX", "").strip()
if _cors_regex:
    CORS_ALLOWED_ORIGIN_REGEXES = [_cors_regex]
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_METHODS = ["GET", "HEAD", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"]
CORS_ALLOW_HEADERS = ["Content-Type", "Authorization", "X-Requested-With"]

REST_FRAMEWORK = {
    "UNAUTHENTICATED_USER": None,
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "core.authentication.ExpressJWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.AllowAny",
    ],
    "EXCEPTION_HANDLER": "config.exceptions.custom_exception_handler",
    "DEFAULT_RENDERER_CLASSES": [
        "rest_framework.renderers.JSONRenderer",
    ],
}

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = False
USE_TZ = True

DEFAULT_AUTO_FIELD = "django.db.models.AutoField"
STATIC_URL = "/static/"
UPLOADS_DIR = Path(
    os.environ.get("UPLOADS_DIR", str(BASE_DIR.parent / "uploads"))
).resolve()
DATA_UPLOAD_MAX_MEMORY_SIZE = 30 * 1024 * 1024
FILE_UPLOAD_MAX_MEMORY_SIZE = 30 * 1024 * 1024

SMTP_HOST = os.environ.get("SMTP_HOST", "")
SMTP_PORT = int(os.environ.get("SMTP_PORT", "587") or 587)
SMTP_USER = os.environ.get("SMTP_USER", "")
SMTP_PASS = os.environ.get("SMTP_PASS", "")
SMTP_FROM = os.environ.get("SMTP_FROM", "")

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {
        "console": {"class": "logging.StreamHandler"},
    },
    "root": {
        "handlers": ["console"],
        "level": "INFO",
    },
}
