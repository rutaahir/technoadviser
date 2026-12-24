# Deletion List (Phase 4 — Requires Explicit Approval)

> **STOP:** Nothing below has been deleted yet. Reply **`APPROVED, DELETE`** to proceed with Phase 5 cleanup.

---

## 1. Files & Folders Proposed for Deletion

| Path | Reason for Removal | Dependency Proof |
|---|---|---|
| `api/` (entire folder: `server.js`, `routes/`, `controllers/`, `middleware/`, `utils/`, `services/`, `database/`, `seed/`, `sql/`, `uploads/`, `node_modules/`, `package.json`, `package-lock.json`, `proxy.php*`, `debug_*.php`, `test_headers.php`, `admin-backend.zip`, `server.log`, `.env`, `.htaccess`, `README.md`) | Old Node.js/Express backend + duplicate nested `admin-backend/` + PHP proxy scripts. All endpoints, crypto, uploads, and SMTP are now served by `backend_django/`. All uploaded files have been copied to root `uploads/`. | `package.json`, `README.md`, and `backend_django/.env` now point to `backend_django/` and `uploads/`. No file in `home-app/`, `backend_django/`, or `assets/` imports `api/`. |
| `server.js` (root) | Old root Express entry point superseded by `backend_django/manage.py` & `config/wsgi.py`. | Root `package.json` no longer references `server.js`. |
| `package-lock.json` (root) | Lockfile for removed Express/MySQL2 dependencies in root `package.json`. | Root `package.json` no longer has npm dependencies. |
| `node_modules/` (root) | Installed packages for the removed root Express `package.json`. | Root `package.json` has zero `dependencies`/`devDependencies` (`home-app/node_modules/` is separate and untouched). |
| `MIGRATION_INVENTORY.md`, `MIGRATION_PLAN.md`, `PARITY_CHECKLIST.md`, `VERIFICATION_REPORT.md`, `CONNECTION_CHANGES.md` | Keep or archive? *(Default: **KEEP** for audit trail unless you ask to remove them.)* | N/A |

---

## 2. Files & Folders Explicitly KEPT (Do Not Delete)

| Path | Why Kept |
|---|---|
| `uploads/` (`uploads/images/`, `uploads/resumes/`) | Shared uploaded portfolio images, blog/testimonial images, and applicant PDFs; existing DB URLs (`/api/uploads/...`, `/uploads/...`) depend on them. |
| `backend_django/` (including `.env`, `requirements.txt`, `passenger_wsgi.py`, `tests/`) | Active Django 4.2 LTS + DRF backend. |
| `index.html`, `assets/`, `home/`, `home-app/`, `client/`, `technoadviser_media/`, `technoadviser_service/`, `technoadviser_solutions/`, `videos/`, `.htaccess` | Frontend SPA, `/home` React+GSAP app, media assets, and Apache rewrite rules. |
| `.git/` (if present) | Git history and rollback tags. |
