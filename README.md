# TechnoAdviser Platform (Frontend + Django REST Framework Backend)

The backend has been migrated from Node.js/Express to **Python Django 4.2 LTS + Django REST Framework** in `backend_django/`.

## 1) Setup & Run Backend (Django)

```powershell
cd backend_django
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env
.venv\Scripts\python.exe manage.py runserver 127.0.0.1:5000
```

Or from the root directory:
```powershell
npm start
```

> **Database Rule:** Never run `manage.py migrate` against `technoadviser`. All models use `managed = False` and `NoLiveMigrationsRouter` blocks migrations on `default`.

## 2) Create / Update Superadmin

```powershell
cd backend_django
.venv\Scripts\python.exe manage.py seed_admin admin@example.com StrongPassword123
```

## 3) Local Preview Server

```powershell
npm run preview
```
Serves the frontend at `http://localhost:8080` (`/home`, `/home-old`, `/admin/*`, etc.) and proxies `/api/*` to Django on `127.0.0.1:5000`.

## 4) Production Deployment
See [backend_django/README.md](backend_django/README.md) and [MIGRATION_REPORT.md](MIGRATION_REPORT.md) for cPanel **Setup Python App** (`passenger_wsgi.py`) and Gunicorn/Docker instructions. Place `backend_django/` **outside** `public_html` in production.
