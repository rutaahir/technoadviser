import base64
import hashlib
import json
import os
import re
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from django.conf import settings

KEY_SCRYPT_SALT = b"mail-credentials-v1"


def get_encryption_key() -> bytes | None:
    raw = getattr(settings, "CREDENTIALS_ENCRYPTION_KEY", "") or ""
    s = str(raw).strip()
    if not s:
        return None
    if re.fullmatch(r"[0-9a-fA-F]{64}", s):
        return bytes.fromhex(s)
    return hashlib.scrypt(s.encode("utf-8"), salt=KEY_SCRYPT_SALT, n=16384, r=8, p=1, dklen=32)


def encrypt_credential(plaintext: str) -> str:
    key = get_encryption_key()
    if not key:
        raise ValueError("CREDENTIALS_ENCRYPTION_KEY is not set")
    iv = os.urandom(12)
    aesgcm = AESGCM(key)
    ct_and_tag = aesgcm.encrypt(iv, str(plaintext).encode("utf-8"), None)
    enc = ct_and_tag[:-16]
    tag = ct_and_tag[-16:]
    return json.dumps(
        {
            "v": 1,
            "iv": base64.b64encode(iv).decode("ascii"),
            "tag": base64.b64encode(tag).decode("ascii"),
            "d": base64.b64encode(enc).decode("ascii"),
        },
        separators=(",", ":"),
    )


def decrypt_credential(payload_json: str) -> str:
    key = get_encryption_key()
    if not key:
        raise ValueError("CREDENTIALS_ENCRYPTION_KEY is not set")
    obj = json.loads(payload_json)
    if obj.get("v") != 1:
        raise ValueError("unknown ciphertext version")
    iv = base64.b64decode(obj["iv"])
    tag = base64.b64decode(obj["tag"])
    data = base64.b64decode(obj["d"])
    aesgcm = AESGCM(key)
    plaintext = aesgcm.decrypt(iv, data + tag, None)
    return plaintext.decode("utf-8")
