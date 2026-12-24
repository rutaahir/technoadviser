import io
import os
import sys
import requests

BASE = "http://127.0.0.1:8081"


def main():
    # 1. Frontend routes
    assert requests.get(f"{BASE}/home", timeout=5).status_code == 200
    assert requests.get(f"{BASE}/home-old", timeout=5).status_code == 200
    assert requests.get(f"{BASE}/admin/login", timeout=5).status_code == 200

    # 2. Website visit logger
    assert requests.post(f"{BASE}/api/activity-logs/visit", json={"page_path": "/home"}, timeout=5).status_code == 200

    # 3. Admin login / me / logout
    r = requests.post(f"{BASE}/api/auth/login", json={"identifier": "testadmin", "password": "TestPass123!"}, timeout=5)
    assert r.status_code == 200, r.text
    token = r.json()["token"]
    hdrs = {"Authorization": f"Bearer {token}"}
    r_me = requests.get(f"{BASE}/api/auth/me", headers=hdrs, timeout=5)
    assert r_me.status_code == 200 and "no-store" in r_me.headers.get("Cache-Control", "")

    # 4. Password reset lookup
    assert requests.post(f"{BASE}/api/password-reset/lookup", json={"identifier": "testadmin"}, timeout=5).status_code == 200

    # 5. Roles & Users
    r_role = requests.post(f"{BASE}/api/auth/admin-roles", json={"name": "E2ERole", "permissions": ["portfolio"]}, headers=hdrs, timeout=5)
    assert r_role.status_code == 201, r_role.text
    rid = r_role.json()["role"]["id"]
    assert requests.delete(f"{BASE}/api/auth/admin-roles/{rid}", headers=hdrs, timeout=5).status_code == 200

    # 6. Portfolio CRUD + image upload
    png_bytes = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15c4\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
    r_port = requests.post(
        f"{BASE}/api/portfolio",
        data={"title": "E2E Portfolio", "status": "published"},
        files={"thumbnail": ("thumb.png", io.BytesIO(png_bytes), "image/png")},
        headers=hdrs,
        timeout=5,
    )
    assert r_port.status_code == 201, r_port.text
    pid = r_port.json()["id"]
    assert requests.get(f"{BASE}{r_port.json()['thumbnail_url']}", timeout=5).status_code == 200
    assert requests.delete(f"{BASE}/api/portfolio/{pid}", headers=hdrs, timeout=5).status_code == 200

    # 7. Jobs + Applications + CSV export
    r_job = requests.post(f"{BASE}/api/jobs", json={"title": "E2E Engineer", "status": "active"}, headers=hdrs, timeout=5)
    assert r_job.status_code == 201, r_job.text
    jid = r_job.json()["id"]
    r_app = requests.post(
        f"{BASE}/api/applications",
        data={
            "job_id": str(jid),
            "name": "E2E Candidate",
            "email": "cand@example.com",
            "phone": "9876543210",
            "total_experience": "3y",
            "relevant_experience": "2y",
            "current_ctc": "5L",
            "expected_ctc": "8L",
        },
        files={"resume": ("cv.pdf", io.BytesIO(b"%PDF-1.4 e2e"), "application/pdf")},
        timeout=5,
    )
    assert r_app.status_code == 201, r_app.text
    aid = r_app.json()["id"]
    assert requests.get(f"{BASE}/api/applications/export/csv", headers=hdrs, timeout=5).status_code == 200
    assert requests.delete(f"{BASE}/api/applications/{aid}", headers=hdrs, timeout=5).status_code == 200
    assert requests.delete(f"{BASE}/api/jobs/{jid}", headers=hdrs, timeout=5).status_code == 200

    # 8. Enquiries + Stats
    r_enq = requests.post(
        f"{BASE}/api/enquiry",
        json={"name": "E2E", "email": "e2e@example.com", "phone": "9876543210", "service": "Web", "message": "Hi"},
        timeout=5,
    )
    assert r_enq.status_code == 201, r_enq.text
    eid = r_enq.json()["id"]
    assert requests.get(f"{BASE}/api/admin/stats", headers=hdrs, timeout=5).status_code == 200
    assert requests.delete(f"{BASE}/api/admin/enquiries/{eid}", headers=hdrs, timeout=5).status_code == 200

    # 9. CRM Bulk Import + Leads + Availability + Tasks + Mail Credentials + Testimonials + Blog + Settings
    assert requests.get(f"{BASE}/api/admin/leads/bulk-fields", headers=hdrs, timeout=5).status_code == 200
    assert requests.get(f"{BASE}/api/admin/availability", headers=hdrs, timeout=5).status_code == 200
    assert requests.get(f"{BASE}/api/admin/tasks", headers=hdrs, timeout=5).status_code == 200
    assert requests.get(f"{BASE}/api/admin/mail-credentials", headers=hdrs, timeout=5).status_code == 200
    assert requests.get(f"{BASE}/api/testimonials", timeout=5).status_code == 200
    assert requests.get(f"{BASE}/api/blog/public/posts", timeout=5).status_code == 200
    assert requests.get(f"{BASE}/api/settings/home", timeout=5).status_code == 200

    # 10. Logout
    assert requests.post(f"{BASE}/api/auth/logout", timeout=5).status_code == 200

    print("ALL E2E FLOWS THROUGH PREVIEW->DJANGO PASSED!")


if __name__ == "__main__":
    main()
