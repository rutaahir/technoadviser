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

with connection.cursor() as cur:
    cur.execute("SELECT id FROM admin_users WHERE role = 'superadmin' LIMIT 1")
    admin_id = cur.fetchone()[0]

token = sign_admin_jwt(admin_id)
client = APIClient()
client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

# 1. CRM Leads
assert client.get("/api/admin/leads/bulk-fields").status_code == 200
r = client.post("/api/admin/leads/categories", {"name": "TestCRM"}, format="json")
assert r.status_code in (200, 201), r.content
cat_id = r.json()["id"]

r = client.post(
    "/api/admin/leads",
    {"first_name": "John", "last_name": "Doe", "category_id": cat_id},
    format="json",
)
assert r.status_code == 201, r.content
lead_id = r.json()["item"]["id"]

r = client.post(
    f"/api/admin/leads/{lead_id}/actions",
    {"action_type": "call", "outcome": "Answered", "status": "interested"},
    format="json",
)
assert r.status_code == 201, r.content
assert client.get(f"/api/admin/leads/{lead_id}/actions").status_code == 200
assert client.delete(f"/api/admin/leads/{lead_id}").status_code == 200

# 2. Worklist: Availability + Weekly Targets + My Availability + Tasks2Do
r = client.post(
    "/api/admin/availability",
    {
        "work_date": "2026-12-21",
        "start_time": "09:00",
        "end_time": "17:30",
        "title": "Django Migration",
        "status": "in_progress",
    },
    format="json",
)
assert r.status_code == 201, r.content
we_id = r.json()["item"]["id"]
assert isinstance(r.json()["item"]["hours"], str), "DECIMAL hours should be string like mysql2"
assert client.delete(f"/api/admin/availability/{we_id}").status_code == 200

r = client.post(
    "/api/admin/my-availability",
    {"availability_date": "2026-12-21", "start_time": "10:00", "end_time": "14:00"},
    format="json",
)
assert r.status_code == 201, r.content
av_id = r.json()["item"]["id"]
assert client.delete(f"/api/admin/my-availability/{av_id}").status_code == 200

r = client.post("/api/admin/tasks", {"title": "Verify parity", "priority": "high"}, format="json")
assert r.status_code == 201, r.content
tid = r.json()["item"]["id"]
assert client.patch(f"/api/admin/tasks/{tid}/status", {"status": "done"}, format="json").status_code == 200
assert client.delete(f"/api/admin/tasks/{tid}").status_code == 200

print("PHASE 5 & 6 ALL CHECKS PASSED!")
