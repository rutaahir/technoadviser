import requests
from django.conf import settings
from core.serialization import get_client_ip


def verify_recaptcha(request) -> tuple[bool, dict | None]:
    """Verify Google reCAPTCHA v2 token matching `middleware/verifyRecaptcha.js`."""
    if getattr(settings, "RECAPTCHA_BYPASS_FOR_TESTS", False):
        return True, None

    secret = str(getattr(settings, "RECAPTCHA_SECRET_KEY", "") or "").strip()
    if not secret:
        return False, {"error": "RECAPTCHA_SECRET_KEY is not configured on the server"}

    token = None
    if hasattr(request, "data") and isinstance(request.data, dict):
        token = request.data.get("recaptchaToken") or request.data.get("recaptcha_token")
    if not token and hasattr(request, "POST"):
        token = request.POST.get("recaptchaToken") or request.POST.get("recaptcha_token")

    if not token or not isinstance(token, str) or not token.strip():
        return False, {"error": "Captcha token is required"}

    payload = {"secret": secret, "response": token.strip()}
    ip = get_client_ip(request)
    if ip:
        payload["remoteip"] = ip

    try:
        resp = requests.post(
            "https://www.google.com/recaptcha/api/siteverify",
            data=payload,
            timeout=10,
        )
        data = resp.json()
        if data.get("success"):
            return True, None
        return False, {"error": "Captcha verification failed", "details": data.get("error-codes")}
    except Exception:
        return False, {"error": "Captcha request failed"}
