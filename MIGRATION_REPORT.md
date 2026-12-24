# TechnoAdviser Express -> Django Cutover & Migration Report

## 1. Final Checklist (All Phases Complete)
- [x] **Phase 1 — Full Parity Audit**: [PARITY_CHECKLIST.md](PARITY_CHECKLIST.md) (all routes, middlewares, uploads, SMTP, crypto, rate limiters, and `seed_admin` verified)
- [x] **Phase 2 — Side-by-Side Verification**: [VERIFICATION_REPORT.md](VERIFICATION_REPORT.md) (`15/15` endpoints deep-diffed, cross-JWT & AES-256-GCM verified, E2E HTTP/upload/CSV flows passed on `technoadviser_test`)
- [x] **Phase 3 — Repoint Everything to Django**: [CONNECTION_CHANGES.md](CONNECTION_CHANGES.md) (`package.json`, `README.md`, `backend_django/.env`, `base.py`, `local-preview.cjs`, `uploads/`)
- [x] **Phase 4 — Deletion List**: [DELETION_LIST.md](DELETION_LIST.md)
- [x] **Phase 5 — Cleanup & Final Check**: Removed `api/`, root `server.js`, `package-lock.json`, `node_modules/`; zero Express leftovers in active configs; `home-app` build passed; Django `manage.py check` + all parity suites passed; `http://localhost:8080` verified live against Django on port `5000`
- [x] **Phase 6 — Deliverables**: Final structure, production deploy guide, and `< 5 min` rollback procedure below

---

## 2. Final Folder Structure (`d:\Technoadviser\public_html`)

```text
public_html/
├── assets/                   # Compiled main SPA bundle (/home-old, /admin/*, etc.)
├── backend_django/           # Django 4.2 LTS + DRF backend (move outside public_html in prod)
│   ├── apps/                 # accounts, careers, content, crm, enquiries, mail_settings, portfolio, worklist
│   ├── config/               # settings/{base,dev,prod}.py, urls.py, wsgi.py, exceptions.py
│   ├── core/                 # authentication, permissions, hasher, crypto, recaptcha, smtp, uploads, db_router
│   ├── tests/                # verify_phase1_2.py, verify_phase3.py, verify_phase4.py, verify_phase5_6.py, verify_e2e_flows.py
│   ├── manage.py
│   ├── passenger_wsgi.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── .env / .env.example
│   └── README.md
├── client/                   # Static client logos & service icons
├── home/                     # Built /home Vite+React+GSAP bundle
├── home-app/                 # Source for /home + local-preview.cjs
├── technoadviser_media/      # Brand media assets
├── technoadviser_service/    # Service page assets
├── technoadviser_solutions/  # Solution page assets
├── uploads/                  # Preserved shared uploads (images/ + resumes/)
├── videos/                   # Presenter & service videos
├── .htaccess                 # Apache SPA + /home rewrite rules
├── index.html                # Main SPA entry
├── package.json              # Repointed to backend_django & home-app preview
└── README.md                 # Updated Django setup instructions
```

---

## 3. What Moved, What Was Deleted, Known Differences
- **Moved**: `api/uploads/images/` and `api/uploads/resumes/` -> root `uploads/images/` and `uploads/resumes/`.
- **Deleted**: `api/` (entire Express backend, `node_modules`, PHP proxy scripts), root `server.js`, root `package-lock.json`, root `node_modules/`.
- **Known Differences**:
  - Database pinned to **Django 4.2 LTS** (`Django==4.2.20`) for `10.4.32-MariaDB` compatibility.
  - Interactive Chrome UI screenshots were not captured during Phase 2 because Chrome remote debugging (`DevToolsActivePort`) was not enabled on the host; all HTTP/multipart/proxy E2E flows were verified programmatically.

---

## 4. Production Deploy Steps (Django Outside `public_html`)

1. Move `backend_django/` **outside** `public_html` (e.g., `/home/<cpanel_user>/backend_django`).
2. Create `/home/<cpanel_user>/backend_django/.env` from `.env.example`:
   - Set `DJANGO_SETTINGS_MODULE=config.settings.prod`
   - Set `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `CREDENTIALS_ENCRYPTION_KEY`, `RECAPTCHA_SECRET_KEY`, `SMTP_*`
   - Set `UPLOADS_DIR=/home/<cpanel_user>/public_html/uploads`
   - Ensure `RECAPTCHA_BYPASS_FOR_TESTS=0` (also hard-disabled in `config/settings/prod.py`)
3. **cPanel "Setup Python App"**:
   - Python `3.11+`, Application root: `/home/<cpanel_user>/backend_django`, Startup file: `passenger_wsgi.py`, Entry point: `application`, then install `requirements.txt`.
   - **Or Gunicorn**: `gunicorn config.wsgi:application --bind 127.0.0.1:5000 --workers 3` behind Apache `ProxyPass /api http://127.0.0.1:5000/api`.
4. **Do NOT run `manage.py migrate`** against `technoadviser` (blocked by `NoLiveMigrationsRouter`).

---

## 5. Rollback Procedure (< 5 Minutes)

1. Stop the Django Passenger app / Gunicorn process.
2. Restore the Express `api/` folder from your `pre-django-cutover` git tag (or backup archive):
   ```bash
   git checkout pre-django-cutover -- api/ server.js package.json package-lock.json
   cd api && npm ci --omit=dev && node server.js
   ```
3. If database restoration is ever needed:
   ```bash
   mysql -u <user> -p technoadviser < backup_before_cutover.sql
   ```
   *(Note: Django never modified any table or schema in `technoadviser`.)*
4. Repoint Apache/cPanel Node.js App back to `api/server.js`.
