import os
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

os.environ["DB_NAME"] = "technoadviser_test"
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.dev")

import django

django.setup()

from django.db import connection
from rest_framework.test import APIClient
from core.authentication import sign_admin_jwt
from core.crypto import decrypt_credential, encrypt_credential
from core.hasher import hash_password, verify_password

client = APIClient()

# 1. Seed a test superadmin into technoadviser_test (never touches live technoadviser)
test_email = "testadmin@technoadviser.com"
test_pass = "TestPass123!"
pw_hash = hash_password(test_pass)
with connection.cursor() as cur:
    cur.execute("DELETE FROM admin_users WHERE email IN (%s, %s)", [test_email, "staff1@technoadviser.com"])
    cur.execute("DELETE FROM admin_role_templates WHERE name = %s", ["TestEditor"])
    cur.execute(
        """
        INSERT INTO admin_users (email, username, full_name, role, is_active, access_mode, password)
        VALUES (%s, 'testadmin', 'Test Admin', 'superadmin', 1, 'custom', %s)
        """,
        [test_email, pw_hash],
    )

# 2. Crypto parity check
ct = encrypt_credential("my-smtp-secret-99")
assert decrypt_credential(ct) == "my-smtp-secret-99", "Crypto roundtrip failed"
assert verify_password(test_pass, pw_hash), "Bcrypt roundtrip failed"

# 3. Health check
r = client.get("/api/health")
assert r.status_code == 200 and r.json() == {"ok": True, "passwordReset": True}, r.content

# 4. Login + Me + Logout
r = client.post("/api/auth/login", {"identifier": "testadmin", "password": test_pass}, format="json")
assert r.status_code == 200, r.content
data = r.json()
token = data["token"]
assert data["admin"]["role"] == "superadmin"

client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
r = client.get("/api/auth/me")
assert r.status_code == 200 and r.json()["admin"]["email"] == test_email, r.content

r = client.post("/api/auth/logout")
assert r.status_code == 200 and r.json()["message"] == "Logged out successfully"

# 5. Roles CRUD
r = client.post(
    "/api/auth/admin-roles",
    {"name": "TestEditor", "description": "desc", "permissions": ["portfolio", "blog_posts"]},
    format="json",
)
assert r.status_code == 201, r.content
role_id = r.json()["role"]["id"]

r = client.get("/api/auth/admin-roles")
assert r.status_code == 200 and any(x["id"] == role_id for x in r.json()["roles"])

# 6. Users CRUD
r = client.post(
    "/api/auth/admin-users",
    {
        "username": "staff_one",
        "email": "staff1@technoadviser.com",
        "full_name": "Staff One",
        "password": "Password123",
        "access_mode": "role",
        "role_template_id": role_id,
    },
    format="json",
)
assert r.status_code == 201, r.content
uid = r.json()["user"]["id"]

r = client.patch(f"/api/auth/admin-users/{uid}/status", {"is_active": False}, format="json")
assert r.status_code == 200 and r.json()["user"]["is_active"] is False

r = client.delete(f"/api/auth/admin-users/{uid}")
assert r.status_code == 200 and r.json()["ok"] is True

r = client.delete(f"/api/auth/admin-roles/{role_id}")
assert r.status_code == 200 and r.json()["ok"] is True

# 7. Visit + Logs
anon = APIClient()
r = anon.post("/api/activity-logs/visit", {"page_path": "/home"}, format="json")
assert r.status_code == 200 and r.json()["ok"] is True

r = client.get("/api/admin/logs?limit=5")
assert r.status_code == 200 and "logs" in r.json() and "total" in r.json()

print("PHASE 1 & 2 ALL CHECKS PASSED!")
