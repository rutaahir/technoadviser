# Connection Changes (Express -> Django Cutover)

Every reference to the old Node.js/Express backend has been repointed to `backend_django/`:

| File | Old Value | New Value |
|---|---|---|
| `package.json` | `"main": "server.js"`, `"start": "node server.js"`, `"dev": "nodemon server.js"`, `"seed:admin": "node seed/createAdmin.js"`, `"migrate": "node database/migrate.js"`, Express/MySQL2/Multer/Nodemailer dependencies | `"start"`, `"dev"`, `"check"`, `"seed:admin"` running `backend_django/.venv/Scripts/python.exe backend_django/manage.py ...`, plus `"preview": "node home-app/local-preview.cjs"` |
| `README.md` | Express + MySQL2 + `npm run seed:admin` setup | Django 4.2 LTS + DRF + `manage.py seed_admin` + `passenger_wsgi.py` / Gunicorn setup |
| `backend_django/.env` | *(Did not exist; fell back to `api/.env`)* | Created standalone `backend_django/.env` with `DJANGO_SETTINGS_MODULE`, `DB_*`, `JWT_SECRET`, `CREDENTIALS_ENCRYPTION_KEY`, `RECAPTCHA_SECRET_KEY`, `SMTP_*`, and `UPLOADS_DIR=d:/Technoadviser/public_html/uploads` |
| `backend_django/config/settings/base.py` | Default `UPLOADS_DIR` pointed to `api/uploads` | Default `UPLOADS_DIR` points to `uploads/` (`BASE_DIR.parent / "uploads"`) |
| `uploads/` | Stored inside `api/uploads/` | Copied all `images/` and `resumes/` to root `d:\Technoadviser\public_html\uploads\` so `api/` can be removed without losing any media |
| `home-app/local-preview.cjs` | Comment referenced generic backend on port 5000 | Updated to document Django backend on port 5000 |

### Frontend & Apache Note
- The compiled SPA (`assets/*.js`) and `/home` (`home-app/src/api/homeApi.ts`) already use relative `/api/...` URLs, so **zero frontend code changes** were needed.
- On cPanel production, `api/.htaccess` + `api/proxy.php` (`CURLOPT_UNIX_SOCKET_PATH` to `/home/u608256192/technoadviser-api.sock`) will be replaced by cPanel **Setup Python App** (`passenger_wsgi.py`) or Apache `ProxyPass /api http://127.0.0.1:5000/api`.
