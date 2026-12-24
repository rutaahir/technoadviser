import os
from .base import *  # noqa: F401, F403

DEBUG = False
# Hard-disabled in production regardless of env
RECAPTCHA_BYPASS_FOR_TESTS = False
ALLOWED_HOSTS = [
    h.strip()
    for h in os.environ.get("ALLOWED_HOSTS", "technoadviser.com,www.technoadviser.com,localhost,127.0.0.1").split(",")
    if h.strip()
]
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
