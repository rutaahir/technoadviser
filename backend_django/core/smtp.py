import logging
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from django.conf import settings
from django.db import connection
from core.crypto import decrypt_credential

logger = logging.getLogger(__name__)


def _get_smtp_config():
    try:
        with connection.cursor() as cur:
            cur.execute(
                """
                SELECT mailbox_email, smtp_host, smtp_port, password_ciphertext
                FROM mail_credentials
                WHERE is_default = 1
                ORDER BY id DESC
                LIMIT 1
                """
            )
            row = cur.fetchone()
        if row:
            mailbox_email, smtp_host, smtp_port, ciphertext = row
            password = decrypt_credential(ciphertext)
            host = smtp_host or settings.SMTP_HOST
            port = int(smtp_port or settings.SMTP_PORT or 587)
            if host and mailbox_email and password:
                return {
                    "host": host,
                    "port": port,
                    "user": mailbox_email,
                    "pass": password,
                    "from_email": mailbox_email,
                }
    except Exception as exc:
        logger.warning("Failed to load DB mail_credentials, falling back to env: %s", exc)

    if settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASS:
        return {
            "host": settings.SMTP_HOST,
            "port": int(settings.SMTP_PORT or 587),
            "user": settings.SMTP_USER,
            "pass": settings.SMTP_PASS,
            "from_email": settings.SMTP_FROM or settings.SMTP_USER,
        }
    return None


def send_outgoing_mail(to_email: str, subject: str, html_body: str, text_body: str = "") -> bool:
    cfg = _get_smtp_config()
    if not cfg:
        return False

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = cfg["from_email"]
    msg["To"] = to_email
    if text_body:
        msg.attach(MIMEText(text_body, "plain", "utf-8"))
    msg.attach(MIMEText(html_body, "html", "utf-8"))

    if cfg["port"] == 465:
        with smtplib.SMTP_SSL(cfg["host"], cfg["port"], timeout=15) as server:
            server.login(cfg["user"], cfg["pass"])
            server.sendmail(cfg["from_email"], [to_email], msg.as_string())
    else:
        with smtplib.SMTP(cfg["host"], cfg["port"], timeout=15) as server:
            server.starttls()
            server.login(cfg["user"], cfg["pass"])
            server.sendmail(cfg["from_email"], [to_email], msg.as_string())
    return True
