# Express -> Django Full Parity Checklist

Every item below has been audited against `api/` (source of truth) and implemented in `backend_django/`.

## 1. Routes

| Express source file | Django implementation file | Status | Test |
|---|---|---|---|
| `server.js` (`GET /api/health`) | `config/urls.py` (`health_view`) | Done | `verify_side_by_side_parity.py` |
| `routes/authRoutes.js` (`/login`, `/logout`, `/me`, `/forgot-password/*`) | `apps/accounts/auth_urls.py`, `apps/accounts/views.py` | Done | `verify_phase1_2.py`, `verify_side_by_side_parity.py` |
| `routes/passwordResetRoutes.js` (`/lookup`, `/set-password`) | `apps/accounts/password_reset_urls.py`, `apps/accounts/views.py` | Done | `verify_phase1_2.py` |
| `routes/adminUsersRoutes.js` (`/api/auth/admin-users`, `/api/admin/users`) | `apps/accounts/admin_users_urls.py`, `apps/accounts/views.py` | Done | `verify_phase1_2.py` |
| `routes/adminRolesRoutes.js` (`/api/auth/admin-roles`) | `apps/accounts/admin_roles_urls.py`, `apps/accounts/views.py` | Done | `verify_phase1_2.py` |
| `routes/adminLogsRoutes.js` (`GET/DELETE /api/admin/logs`) | `apps/accounts/admin_logs_urls.py`, `apps/accounts/views.py` | Done | `verify_phase1_2.py` |
| `routes/websiteVisitsRoutes.js` (`POST /api/activity-logs/visit`) | `apps/accounts/activity_logs_urls.py`, `apps/accounts/views.py` | Done | `verify_phase1_2.py` |
| `routes/portfolioRoutes.js` (`/api/portfolio/*`) | `apps/portfolio/urls.py`, `apps/portfolio/views.py` | Done | `verify_phase3.py`, `verify_side_by_side_parity.py` |
| `routes/settingsRoutes.js` (`/api/settings/portfolio`, `/api/settings/home`) | `apps/portfolio/settings_urls.py`, `apps/portfolio/views.py` | Done | `verify_phase3.py`, `verify_side_by_side_parity.py` |
| `routes/jobsRoutes.js` (`/api/jobs/*`) | `apps/careers/jobs_urls.py`, `apps/careers/jobs_views.py` | Done | `verify_phase3.py`, `verify_side_by_side_parity.py` |
| `routes/applicationsRoutes.js` (`/api/applications/*`, `/export/csv`) | `apps/careers/applications_urls.py`, `apps/careers/applications_views.py` | Done | `verify_phase4.py` |
| `routes/enquiryRoutes.js` (`POST /api/enquiry`) | `apps/enquiries/enquiry_urls.py`, `apps/enquiries/views.py` | Done | `verify_phase4.py` |
| `routes/adminEnquiriesRoutes.js` (`/api/admin/enquiries/*`) | `apps/enquiries/admin_enquiries_urls.py`, `apps/enquiries/views.py` | Done | `verify_phase4.py`, `verify_side_by_side_parity.py` |
| `routes/adminStatsRoutes.js` (`GET /api/admin/stats`) | `apps/enquiries/admin_stats_urls.py`, `apps/enquiries/views.py` | Done | `verify_phase4.py`, `verify_side_by_side_parity.py` |
| `routes/adminLeadsRoutes.js` (`/api/admin/leads/*`) | `apps/crm/urls.py`, `apps/crm/views.py` | Done | `verify_phase5_6.py`, `verify_side_by_side_parity.py` |
| `routes/availabilityRoutes.js` (`/api/admin/availability/*`) | `apps/worklist/availability_urls.py`, `apps/worklist/views.py` | Done | `verify_phase5_6.py`, `verify_side_by_side_parity.py` |
| `routes/myAvailabilityRoutes.js` (`/api/admin/my-availability/*`) | `apps/worklist/my_availability_urls.py`, `apps/worklist/views.py` | Done | `verify_phase5_6.py` |
| `routes/tasks2doRoutes.js` (`/api/admin/tasks/*`) | `apps/worklist/tasks_urls.py`, `apps/worklist/views.py` | Done | `verify_phase5_6.py`, `verify_side_by_side_parity.py` |
| `routes/mailCredentialsRoutes.js` (`/api/admin/mail-credentials/*`) | `apps/mail_settings/urls.py`, `apps/mail_settings/views.py` | Done | `verify_side_by_side_parity.py` |
| `routes/testimonialsRoutes.js` + `server.js` (`/api/testimonials/*`) | `apps/content/testimonials_urls.py`, `apps/content/views.py` | Done | `verify_phase3.py`, `verify_side_by_side_parity.py` |
| `routes/blogRoutes.js` (`/api/blog/*`) | `apps/content/blog_urls.py`, `apps/content/views.py` | Done | `verify_phase3.py`, `verify_side_by_side_parity.py` |

## 2. Middlewares, Static Serving, Headers & Utilities

| Express source file | Django implementation file | Status | Test |
|---|---|---|---|
| `middleware/authMiddleware.js` (HS256 JWT, `is_active` check) | `core/authentication.py` (`ExpressJWTAuthentication`) | Done | `verify_side_by_side_parity.py` |
| `middleware/permissionMiddleware.js` (`requireSuperadmin`, `requirePermission`, `requireAnyPermission`) | `core/permissions.py` (`IsSuperadmin`, `require_permission`, `require_any_permission`) | Done | `verify_phase1_2.py` |
| `middleware/errorHandler.js` (`{ message }`) | `config/exceptions.py` (`custom_exception_handler`) | Done | `verify_phase1_2.py` |
| `middleware/uploadMiddleware.js` (5MB, JPG/PNG/WEBP, PDF, `<ts>-<name>`) | `core/uploads.py` (`save_uploaded_image`, `save_uploaded_resume`) | Done | `verify_phase4.py` |
| `middleware/verifyRecaptcha.js` | `core/recaptcha.py` (`verify_recaptcha`, `RECAPTCHA_BYPASS_FOR_TESTS` disabled in prod) | Done | `verify_phase4.py` |
| `utils/credentialsCrypto.js` (AES-256-GCM + scrypt) | `core/crypto.py` (`encrypt_credential`, `decrypt_credential`) | Done | `verify_phase1_2.py`, `verify_side_by_side_parity.py` |
| `services/outgoingSmtp.js` (DB `mail_credentials` + `.env` fallback) | `core/smtp.py` (`send_outgoing_mail`) | Done | `verify_phase4.py` |
| `controllers/authController.js` (`no-store` headers on `/auth/me`) | `apps/accounts/views.py` (`me_view`) | Done | `verify_side_by_side_parity.py` |
| `routes/websiteVisitsRoutes.js` (20 req/min/IP+path rate limiter, proxy IP) | `apps/accounts/views.py` (`website_visit_view`, `_normalize_ip`) | Done | `verify_phase1_2.py` |
| `server.js` (CORS allowlist + regex, `/api/uploads`, `/uploads`, 404 JSON) | `config/settings/base.py`, `config/urls.py` | Done | `verify_side_by_side_parity.py` |
| `seed/createAdmin.js` | `apps/accounts/management/commands/seed_admin.py` | Done | `manage.py check` |
| `database/*` (20 MySQL tables) | `NoLiveMigrationsRouter` (`managed = False` + direct SQL) | Done | `verify_side_by_side_parity.py` |

## 3. Environment Variables

| Variable | Django Setting (`config/settings/*.py`) | Status | Test |
|---|---|---|---|
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT` | `DATABASES["default"]` | Done | All suites |
| `JWT_SECRET` | `JWT_SECRET` | Done | `verify_side_by_side_parity.py` |
| `CREDENTIALS_ENCRYPTION_KEY` | `CREDENTIALS_ENCRYPTION_KEY` | Done | `verify_side_by_side_parity.py` |
| `CORS_ORIGIN`, `CORS_ORIGIN_REGEX` | `CORS_ALLOWED_ORIGINS`, `CORS_ALLOWED_ORIGIN_REGEXES` | Done | `config/settings/base.py` |
| `RECAPTCHA_SECRET_KEY` | `RECAPTCHA_SECRET_KEY` | Done | `verify_phase4.py` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | `SMTP_*` | Done | `core/smtp.py` |
| `SOCKET_PATH` (cPanel Node) | Replaced by `passenger_wsgi.py` / `gunicorn` | Done | `passenger_wsgi.py` |
