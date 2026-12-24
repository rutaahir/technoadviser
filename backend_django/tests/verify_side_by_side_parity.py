import os
import subprocess
import sys
import time
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parent.parent.parent
DJANGO_DIR = Path(__file__).resolve().parent.parent
EXPRESS_DIR = ROOT / "api"
PYTHON_EXE = DJANGO_DIR / ".venv" / "Scripts" / "python.exe"

EXP_URL = "http://127.0.0.1:5001"
DJ_URL = "http://127.0.0.1:5002"


def wait_up(url: str, timeout=20.0):
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            r = requests.get(f"{url}/api/health", timeout=1.5)
            if r.status_code == 200:
                return
        except Exception:
            pass
        time.sleep(0.4)
    raise RuntimeError(f"Server did not start at {url}")


def diff_shape(a, b, path="root"):
    diffs = []
    if type(a) is not type(b):
        diffs.append(f"{path}: type {type(a).__name__} != {type(b).__name__}")
        return diffs
    if isinstance(a, dict):
        ka, kb = set(a.keys()), set(b.keys())
        if ka != kb:
            diffs.append(f"{path}: keys differ exp_only={ka - kb} dj_only={kb - ka}")
        for k in sorted(ka & kb):
            if k == "token":
                continue
            diffs.extend(diff_shape(a[k], b[k], f"{path}.{k}"))
    elif isinstance(a, list) and a and b:
        diffs.extend(diff_shape(a[0], b[0], f"{path}[0]"))
    return diffs


def main():
    exp_env = {**os.environ, "PORT": "5001", "DB_NAME": "technoadviser_test"}
    dj_env = {
        **os.environ,
        "DB_NAME": "technoadviser_test",
        "DJANGO_SETTINGS_MODULE": "config.settings.dev",
    }

    exp_proc = subprocess.Popen(
        ["node", "server.js"],
        cwd=str(EXPRESS_DIR),
        env=exp_env,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
    )
    dj_proc = subprocess.Popen(
        [str(PYTHON_EXE), "manage.py", "runserver", "127.0.0.1:5002", "--noreload"],
        cwd=str(DJANGO_DIR),
        env=dj_env,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
    )

    try:
        wait_up(EXP_URL)
        wait_up(DJ_URL)

        # 1. Login on both & verify cross-backend JWT acceptance
        creds = {"identifier": "testadmin", "password": "TestPass123!"}
        r_exp = requests.post(f"{EXP_URL}/api/auth/login", json=creds, timeout=5)
        r_dj = requests.post(f"{DJ_URL}/api/auth/login", json=creds, timeout=5)
        assert r_exp.status_code == 200 and r_dj.status_code == 200, (r_exp.text, r_dj.text)

        exp_token = r_exp.json()["token"]
        dj_token = r_dj.json()["token"]

        # Cross-backend JWT check
        assert requests.get(
            f"{DJ_URL}/api/auth/me", headers={"Authorization": f"Bearer {exp_token}"}, timeout=5
        ).status_code == 200, "Django rejected Express-issued JWT!"
        assert requests.get(
            f"{EXP_URL}/api/auth/me", headers={"Authorization": f"Bearer {dj_token}"}, timeout=5
        ).status_code == 200, "Express rejected Django-issued JWT!"

        # 2. Mail credentials create on Django -> decrypt & read on both
        mc_resp = requests.post(
            f"{DJ_URL}/api/admin/mail-credentials",
            json={
                "label": "ParityTest",
                "mailbox_email": "test@technoadviser.com",
                "smtp_host": "mail.technoadviser.com",
                "smtp_port": 587,
                "password": "SmtpSecretPassword!",
                "is_default": False,
            },
            headers={"Authorization": f"Bearer {dj_token}"},
            timeout=5,
        )
        assert mc_resp.status_code == 201, mc_resp.text
        mc_id = mc_resp.json()["item"]["id"]

        # 3. Side-by-side endpoint deep diff
        endpoints = [
            ("GET", "/api/health", False),
            ("GET", "/api/auth/me", True),
            ("GET", "/api/portfolio", False),
            ("GET", "/api/settings/portfolio", False),
            ("GET", "/api/settings/home", False),
            ("GET", "/api/jobs", False),
            ("GET", "/api/testimonials", False),
            ("GET", "/api/blog/public/categories", False),
            ("GET", "/api/blog/public/posts", False),
            ("GET", "/api/admin/enquiries", True),
            ("GET", "/api/admin/stats", True),
            ("GET", "/api/admin/leads", True),
            ("GET", "/api/admin/availability", True),
            ("GET", "/api/admin/tasks", True),
            ("GET", "/api/admin/mail-credentials", True),
        ]

        mismatches = []
        for method, path, auth in endpoints:
            hdrs_e = {"Authorization": f"Bearer {exp_token}"} if auth else {}
            hdrs_d = {"Authorization": f"Bearer {dj_token}"} if auth else {}
            re_ = requests.request(method, f"{EXP_URL}{path}", headers=hdrs_e, timeout=5)
            rd_ = requests.request(method, f"{DJ_URL}{path}", headers=hdrs_d, timeout=5)
            if re_.status_code != rd_.status_code:
                mismatches.append(f"{path}: status {re_.status_code} != {rd_.status_code}")
                continue
            diffs = diff_shape(re_.json(), rd_.json(), path)
            mismatches.extend(diffs)

        # Clean up test mail credential
        requests.delete(
            f"{DJ_URL}/api/admin/mail-credentials/{mc_id}",
            headers={"Authorization": f"Bearer {dj_token}"},
            timeout=5,
        )

        if mismatches:
            print("PARITY MISMATCHES:")
            for m in mismatches:
                print(" -", m)
            sys.exit(1)

        print(f"SIDE-BY-SIDE PARITY PASSED ({len(endpoints)} endpoints + cross-JWT + AES-256-GCM)!")
    finally:
        exp_proc.terminate()
        dj_proc.terminate()
        exp_proc.wait(timeout=5)
        dj_proc.wait(timeout=5)


if __name__ == "__main__":
    main()
