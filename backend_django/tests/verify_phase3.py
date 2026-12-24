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
    row = cur.fetchone()
    assert row, "Run verify_phase1_2.py first to seed test superadmin"
    admin_id = row[0]

token = sign_admin_jwt(admin_id)
client = APIClient()
client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
anon = APIClient()

# Portfolio
r = anon.get("/api/portfolio")
assert r.status_code == 200 and isinstance(r.json(), list)
r = client.post("/api/portfolio", {"title": "Django Test Project", "status": "published"}, format="json")
assert r.status_code == 201, r.content
pid = r.json()["id"]
r = anon.get(f"/api/portfolio/{pid}")
assert r.status_code == 200 and r.json()["title"] == "Django Test Project"
r = client.delete(f"/api/portfolio/{pid}")
assert r.status_code == 200

# Settings
assert anon.get("/api/settings/portfolio").status_code == 200
assert anon.get("/api/settings/home").status_code == 200

# Jobs
assert anon.get("/api/jobs").status_code == 200
r = client.post("/api/jobs", {"title": "Django Dev", "status": "active"}, format="json")
assert r.status_code == 201, r.content
jid = r.json()["id"]
assert client.delete(f"/api/jobs/{jid}").status_code == 200

# Testimonials
assert anon.get("/api/testimonials").status_code == 200
r = client.post(
    "/api/testimonials",
    {"name": "Jane", "text": "Great!", "image_url": "/placeholder.svg", "is_published": 1},
    format="json",
)
assert r.status_code == 201, r.content
tid = r.json()["id"]
assert isinstance(r.json()["is_published"], int)
assert client.delete(f"/api/testimonials/{tid}").status_code == 200

# Blog
assert anon.get("/api/blog/public/categories").status_code == 200
assert anon.get("/api/blog/public/posts").status_code == 200
r = client.post("/api/blog/categories", {"name": "Test Cat", "slug": "test-cat-dj"}, format="json")
assert r.status_code == 201, r.content
cid = r.json()["id"]
r = client.post(
    "/api/blog/posts",
    {"title": "Test Post", "slug": "test-post-dj", "category_id": cid, "status": "published"},
    format="json",
)
assert r.status_code == 201, r.content
bpid = r.json()["id"]
assert anon.get("/api/blog/public/post/test-post-dj").status_code == 200
assert client.delete(f"/api/blog/posts/{bpid}").status_code == 200
assert client.delete(f"/api/blog/categories/{cid}").status_code == 200

print("PHASE 3 ALL CHECKS PASSED!")
