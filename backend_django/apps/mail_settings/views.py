from django.db import connection
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from core.crypto import encrypt_credential, get_encryption_key
from core.permissions import IsSuperadmin


def _dictfetchall(cur) -> list[dict]:
    cols = [c[0] for c in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


def _serialize_cred(row: dict) -> dict:
    return {
        "id": row["id"],
        "label": row.get("label") or "",
        "mailboxEmail": row["mailbox_email"],
        "smtpHost": str(row["smtp_host"]).strip() if row.get("smtp_host") is not None else "",
        "smtpPort": int(row["smtp_port"]) if row.get("smtp_port") is not None else None,
        "passwordSet": bool(row.get("password_ciphertext")),
        "isDefault": bool(row.get("is_default")),
    }


@api_view(["GET", "POST"])
@permission_classes([IsSuperadmin])
def mail_credentials_list_create_view(request):
    if request.method == "GET":
        enc_ok = bool(get_encryption_key())
        with connection.cursor() as cur:
            cur.execute(
                "SELECT id, label, mailbox_email, smtp_host, smtp_port, password_ciphertext, is_default "
                "FROM mail_credentials ORDER BY is_default DESC, id ASC"
            )
            rows = _dictfetchall(cur)
        items = [_serialize_cred(r) for r in rows]
        return Response(
            {
                "encryptionKeyConfigured": enc_ok,
                "items": items,
                "configured": len(items) > 0,
            }
        )

    if not get_encryption_key():
        return Response({"message": "CREDENTIALS_ENCRYPTION_KEY is not configured"}, status=503)

    body = request.data if isinstance(request.data, dict) else {}
    label = str(body.get("label") or "").strip()
    mailbox_email = str(body.get("mailboxEmail") or body.get("mailbox_email") or "").strip()
    password = body.get("password")
    smtp_host = str(body.get("smtpHost") or body.get("smtp_host") or "").strip() or None
    smtp_port = body.get("smtpPort") if "smtpPort" in body else body.get("smtp_port")
    raw_def = body.get("isDefault") if "isDefault" in body else body.get("is_default")
    is_default = 1 if raw_def in (True, 1, "1", "true") else 0

    if not mailbox_email or "@" not in mailbox_email:
        return Response({"message": "Valid mailbox_email is required"}, status=400)
    if not password:
        return Response({"message": "password is required"}, status=400)

    ciphertext = encrypt_credential(str(password))
    with connection.cursor() as cur:
        if is_default:
            cur.execute("UPDATE mail_credentials SET is_default = 0")
        cur.execute(
            """
            INSERT INTO mail_credentials (label, mailbox_email, smtp_host, smtp_port, password_ciphertext, is_default)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            [label, mailbox_email, smtp_host, int(smtp_port) if smtp_port else None, ciphertext, is_default],
        )
        cid = cur.lastrowid
        cur.execute(
            "SELECT id, label, mailbox_email, smtp_host, smtp_port, password_ciphertext, is_default FROM mail_credentials WHERE id = %s",
            [cid],
        )
        row = _dictfetchall(cur)[0]
    return Response({"item": _serialize_cred(row)}, status=201)


@api_view(["PUT", "DELETE"])
@permission_classes([IsSuperadmin])
def mail_credentials_detail_view(request, cred_id):
    try:
        cid = int(cred_id)
    except ValueError:
        return Response({"message": "Invalid id"}, status=400)

    if request.method == "DELETE":
        with connection.cursor() as cur:
            cur.execute("DELETE FROM mail_credentials WHERE id = %s", [cid])
            if cur.rowcount == 0:
                return Response({"message": "Mail credential not found"}, status=404)
        return Response({"ok": True})

    body = request.data if isinstance(request.data, dict) else {}
    with connection.cursor() as cur:
        cur.execute("SELECT * FROM mail_credentials WHERE id = %s LIMIT 1", [cid])
        rows = _dictfetchall(cur)
        if not rows:
            return Response({"message": "Mail credential not found"}, status=404)
        ex = rows[0]

        ciphertext = ex["password_ciphertext"]
        if body.get("password"):
            if not get_encryption_key():
                return Response({"message": "CREDENTIALS_ENCRYPTION_KEY is not configured"}, status=503)
            ciphertext = encrypt_credential(str(body["password"]))

        raw_def = body.get("isDefault") if "isDefault" in body else body.get("is_default")
        if raw_def is not None:
            is_default = 1 if raw_def in (True, 1, "1", "true") else 0
        else:
            is_default = 1 if ex.get("is_default") else 0

        if is_default:
            cur.execute("UPDATE mail_credentials SET is_default = 0")

        mailbox_email = body.get("mailboxEmail") or body.get("mailbox_email") or ex["mailbox_email"]
        smtp_host = body.get("smtpHost") if "smtpHost" in body else body.get("smtp_host", ex.get("smtp_host"))
        smtp_port = body.get("smtpPort") if "smtpPort" in body else body.get("smtp_port", ex.get("smtp_port"))

        cur.execute(
            """
            UPDATE mail_credentials
            SET label = %s, mailbox_email = %s, smtp_host = %s, smtp_port = %s, password_ciphertext = %s, is_default = %s
            WHERE id = %s
            """,
            [
                body.get("label", ex.get("label") or ""),
                mailbox_email,
                smtp_host,
                smtp_port,
                ciphertext,
                is_default,
                cid,
            ],
        )
        cur.execute(
            "SELECT id, label, mailbox_email, smtp_host, smtp_port, password_ciphertext, is_default FROM mail_credentials WHERE id = %s",
            [cid],
        )
        row = _dictfetchall(cur)[0]
    return Response({"item": _serialize_cred(row)})


@api_view(["PATCH"])
@permission_classes([IsSuperadmin])
def mail_credentials_default_view(_request, cred_id):
    try:
        cid = int(cred_id)
    except ValueError:
        return Response({"message": "Invalid id"}, status=400)
    with connection.cursor() as cur:
        cur.execute("SELECT id FROM mail_credentials WHERE id = %s LIMIT 1", [cid])
        if not cur.fetchone():
            return Response({"message": "Mail credential not found"}, status=404)
        cur.execute("UPDATE mail_credentials SET is_default = 0")
        cur.execute("UPDATE mail_credentials SET is_default = 1 WHERE id = %s", [cid])
        cur.execute(
            "SELECT id, label, mailbox_email, smtp_host, smtp_port, password_ciphertext, is_default FROM mail_credentials WHERE id = %s",
            [cid],
        )
        row = _dictfetchall(cur)[0]
    return Response({"item": _serialize_cred(row)})
