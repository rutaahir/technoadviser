# TechnoAdviser Django REST Framework Backend (`backend_django`)

Drop-in replacement for the Node.js/Express backend (`api/`), targeting Python 3.11+ and **Django 4.2 LTS** (compatible with MariaDB 10.4.32 / MySQL 5.7+).

> **Security Warning (Production / cPanel):**
> Place `backend_django/` **outside** `public_html` (e.g., `/home/u608256192/backend_django`) in production so `.env`, `settings/`, and Python source files are never web-accessible.

---

## Local Development Setup

```powershell
cd backend_django
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env
# Edit .env (set DB_NAME=technoadviser, JWT_SECRET, CREDENTIALS_ENCRYPTION_KEY, etc.)
.venv\Scripts\python.exe manage.py runserver 127.0.0.1:5000
```

> **Important:** Never run `python manage.py migrate` against the `technoadviser` database. All models use `managed = False` and `NoLiveMigrationsRouter` blocks migrations on `default`.

---

## Production Deployment

### Option A — cPanel "Setup Python App" (Passenger)
1. Upload `backend_django/` **outside** `public_html` (e.g. `/home/<user>/backend_django`).
2. In cPanel -> **Setup Python App**, set:
   - Python version: `3.11+`
   - Application root: `/home/<user>/backend_django`
   - Application startup file: `passenger_wsgi.py`
   - Application Entry point: `application`
3. Install `requirements.txt` in the cPanel virtualenv and configure `.env` (`UPLOADS_DIR=/home/<user>/public_html/api/uploads`).

### Option B — Gunicorn / Docker
```bash
gunicorn config.wsgi:application --bind 127.0.0.1:5000 --workers 3
# or
docker compose up -d --build
```
