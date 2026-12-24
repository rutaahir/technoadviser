import os
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

os.environ["DB_NAME"] = "technoadviser_test"
os.environ["RECAPTCHA_BYPASS_FOR_TESTS"] = "1"
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.dev")

import django

django.setup()

from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import connection
from rest_framework.test import APIClient
from core.authentication import sign_admin_jwt

with connection.cursor() as cur:
    cur.execute("SELECT id FROM admin_users WHERE role = 'superadmin' LIMIT 1")
    admin_id = cur.fetchone()[0]

token = sign_admin_jwt(admin_id)
client = APIClient()
client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
anon = APIClient()

# 1. Enquiry submit + admin list + status + stats + delete
r = anon.post(
    "/api/enquiry",
    {
        "name": "Test Client",
        "email": "client@example.com",
        "phone": "9876543210",
        "service": "Web Development",
        "message": "Need a site",
    },
    format="json",
)
assert r.status_code == 201 and r.json()["ok"] is True, r.content
enq_id = r.json()["id"]

r = client.get("/api/admin/enquiries?page=1&limit=10")
assert r.status_code == 200 and "items" in r.json() and "total" in r.json()

r = client.patch(f"/api/admin/enquiries/{enq_id}/status", {"status": "read"}, format="json")
assert r.status_code == 200 and r.json()["status"] == "read"

r = client.get("/api/admin/stats")
assert r.status_code == 200 and "enquiries" in r.json() and "by_service" in r.json()["enquiries"]

assert client.delete(f"/api/admin/enquiries/{enq_id}").status_code == 200

# 2. Job application submit (PDF multipart) + list + CSV export + delete
pdf = SimpleUploadedFile("resume.pdf", b"%PDF-1.4 test content", content_type="application/pdf")
r = anon.post(
    "/api/applications",
    {
        "name": "Applicant One",
        "email": "app@example.com",
        "phone": "9876543210",
        "total_experience": "3 years",
        "relevant_experience": "2 years",
        "current_ctc": "6 LPA",
        "expected_ctc": "9 LPA",
        "resume": pdf,
    },
    format="multipart",
)
assert r.status_code == 201, r.content
app_id = r.json()["id"]
assert isinstance(r.json()["is_read"], int)

r = client.get("/api/applications")
assert r.status_code == 200 and any(a["id"] == app_id for a in r.json())

r = client.get("/api/applications/export/csv")
assert r.status_code == 200 and "text/csv" in r["Content-Type"]

assert client.delete(f"/api/applications/{app_id}").status_code == 200

print("PHASE 4 ALL CHECKS PASSED!")
