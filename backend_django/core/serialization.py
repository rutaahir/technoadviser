import datetime
import json
from decimal import Decimal


def format_iso_datetime(val):
    """Format datetime/date identically to Express JSON.stringify(Date) -> YYYY-MM-DDTHH:MM:SS.000Z."""
    if val is None:
        return None
    if isinstance(val, datetime.datetime):
        if val.tzinfo is None:
            val = val.replace(tzinfo=datetime.timezone.utc)
        else:
            val = val.astimezone(datetime.timezone.utc)
        return val.strftime("%Y-%m-%dT%H:%M:%S.") + f"{val.microsecond // 1000:03d}Z"
    if isinstance(val, datetime.date):
        return val.strftime("%Y-%m-%d")
    if isinstance(val, datetime.timedelta):
        total = int(val.total_seconds())
        h, rem = divmod(total, 3600)
        m, s = divmod(rem, 60)
        return f"{h:02d}:{m:02d}:{s:02d}"
    return str(val)


def format_decimal(val):
    """Match mysql2 DECIMAL string representation (e.g. '40.00')."""
    if val is None:
        return None
    if isinstance(val, Decimal):
        return str(val)
    return str(val)


def as_tinyint(val, default=0) -> int:
    if val is None:
        return default
    return 1 if bool(int(val)) else 0


def parse_json_value(val, fallback=None):
    if val is None or val == "":
        return fallback
    if isinstance(val, (dict, list)):
        return val
    try:
        return json.loads(val)
    except Exception:
        return fallback


def get_client_ip(request) -> str:
    xff = request.META.get("HTTP_X_FORWARDED_FOR")
    if xff:
        return xff.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR", "") or ""
