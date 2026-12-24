# Express.js Backend Migration Inventory

**Source Backend:** `d:\Technoadviser\public_html\api`  
**Database:** MySQL (`technoadviser`) via `mysql2/promise` connection pool (`api/db.js`)  
**Auth Mechanism:** Stateless HS256 JWT (`Authorization: Bearer <token>`, signed with `JWT_SECRET`, payload `{ id: admin.id }`, no `expiresIn`) + `bcryptjs` password hashes.

---

## 1. Environment Variables (`api/.env`) & Dependencies (`api/package.json`)

### Dependencies
- `express` (`^4.19.2`) — HTTP server & routing
- `cors` (`^2.8.5`) — Allowlist + regex CORS (`CORS_ORIGIN`, `CORS_ORIGIN_REGEX`, `credentials: true`)
- `mysql2` (`^3.22.3`) — MySQL pool
- `jsonwebtoken` (`^9.0.2`) — JWT sign/verify
- `bcryptjs` (`^2.4.3`) — Password hashing & comparison
- `multer` (`^1.4.5-lts.1`) — Disk file uploads (`uploads/images`, `uploads/resumes`, max 5MB)
- `nodemailer` (`^6.10.1`) — Outgoing SMTP (reads DB `mail_credentials` default row decrypted via AES-256-GCM, falls back to `.env` SMTP vars)
- `express-rate-limit` (`^7.4.1`) — Installed in `package.json` (visit endpoint uses an in-memory IP rate limiter in `websiteVisitsRoutes.js`)
- `dotenv` (`^16.4.5`)

### Environment Variables
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET`
- `PORT` (default `5000`), `SOCKET_PATH` (Linux cPanel Unix socket; ignored on Windows)
- `CORS_ORIGIN`, `CORS_ORIGIN_REGEX`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- `RECAPTCHA_SECRET_KEY`
- `CREDENTIALS_ENCRYPTION_KEY` (AES-256-GCM key or passphrase scrypt-derived with salt `mail-credentials-v1`)

---

## 2. Middlewares & Cross-Cutting Behavior

| Middleware | File | Behavior |
|---|---|---|
| CORS | `server.js` | Allows requests with no `Origin`, exact match in `CORS_ORIGIN` (comma-separated), or match against `CORS_ORIGIN_REGEX`. `credentials: true`. Methods: `GET, HEAD, POST, PUT, DELETE, OPTIONS, PATCH`. |
| Auth | `middleware/authMiddleware.js` | Extracts `Bearer <token>` from `Authorization`, verifies HS256 JWT with `JWT_SECRET`, loads `admin_users` + `admin_role_templates`, checks `is_active === 1` (`403`), attaches `req.adminUser` & `req.user`. Returns `401 { message: "Unauthorized" }` or `401 { message: "Invalid or expired token" }`. |
| RBAC Permissions | `middleware/permissionMiddleware.js` | `requireSuperadmin`, `requirePermission(key)`, `requireAnyPermission(keys)`. `superadmin` bypasses all checks. CRM lead permissions (`leads`, `leads_view`, `leads_add`, `leads_assign`, `leads_bulk_upload`) map `leads` <-> sub-permissions. Returns `403 { message: "Forbidden" }`. |
| File Uploads | `middleware/uploadMiddleware.js` | `imageUpload` -> `uploads/images/<ts>-<sanitized-name>` (JPG/PNG/WEBP, 5MB). `resumeUpload` -> `uploads/resumes/<ts>-<sanitized-name>` (PDF only, 5MB). |
| reCAPTCHA v2 | `middleware/verifyRecaptcha.js` | Reads `recaptchaToken` or `recaptcha_token` from body, verifies against `https://www.google.com/recaptcha/api/siteverify`. Returns `400 { error, details }` on failure. |
| Error Handler | `middleware/errorHandler.js` | Returns `{ message: err.message || "Internal Server Error" }` with `err.status || 500`. |
| Static Files | `server.js` | Serves `uploads/images` at `/api/uploads/images`, and `uploads` at `/api/uploads` & `/uploads`. |

---

## 3. Complete Route Inventory (20 Routers + App-Level Routes)

1. **Health & Activity**
   - `GET /api/health` -> `{ ok: true, passwordReset: true }`
   - `POST /api/activity-logs/visit` (`websiteVisitsRoutes.js`) -> In-memory rate-limited (10/min/IP), logs `website_visit` to `activity_logs`.
2. **Auth & Password Reset**
   - `POST /api/auth/login` (`identifier`/`email`/`username` + `password`) -> `{ token, admin }` + logs `login` / `login_failed`.
   - `POST /api/auth/logout` -> `{ message: "Logged out successfully" }`.
   - `GET /api/auth/me` (Auth, `no-store` headers) -> `{ admin }`.
   - `POST /api/auth/forgot-password/lookup` & `POST /api/password-reset/lookup`
   - `POST /api/auth/forgot-password/set` & `POST /api/password-reset/set-password`
3. **Admin Users, Roles & Logs** (Superadmin only)
   - `/api/auth/admin-users` & `/api/admin/users`: `GET /`, `POST /`, `PATCH /:id`, `PATCH /:id/status`, `DELETE /:id`
   - `/api/auth/admin-roles`: `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id`
   - `/api/admin/logs`: `GET /`, `DELETE /`
4. **Portfolio** (`/api/portfolio`)
   - Public: `GET /`, `GET /:id`
   - Admin (`portfolio`): `GET /all`, `GET /admin/:id`, `POST /reorder`, `POST /` (multipart `thumbnail` + `gallery_images`), `POST /:id`, `PUT /:id`, `DELETE /:id`, `PATCH /:id/status`
5. **Jobs & Applications**
   - `/api/jobs`: Public `GET /`; Admin (`jobs`/`applications`): `GET /all`, `POST /`, `PUT /:id`, `DELETE /:id`, `PATCH /:id/status`
   - `/api/applications`: Public `POST /` (`resumeUpload` + reCAPTCHA + SMTP notification); Admin (`applications`): `GET /`, `GET /export/csv`, `GET /:id`, `PATCH /:id/status`, `PATCH /:id/read`, `POST /:id/delete`, `DELETE /:id`
6. **Settings** (`/api/settings`)
   - Public: `GET /portfolio`, `GET /home`
   - Admin (`portfolio`): `POST /portfolio`, `POST /home`
7. **Enquiries & Stats**
   - Public: `POST /api/enquiry` (reCAPTCHA + DB insert + SMTP notification)
   - Admin (`enquiries`): `GET /api/admin/enquiries`, `PATCH /api/admin/enquiries/:id/status`, `DELETE /api/admin/enquiries/:id`, `GET /api/admin/stats`
8. **CRM Leads** (`/api/admin/leads`, permission `leads` / superadmin for delete)
   - `GET /bulk-fields`, `POST /bulk-preview`, `POST /bulk-import`
   - `GET /assignees`, `GET /categories`, `POST /categories`, `POST /assign`, `POST /unassign`
   - `GET /`, `POST /`, `GET /:id/actions`, `POST /:id/actions`, `DELETE /:id`
9. **Availability, Worklist & Tasks2Do**
   - `/api/admin/availability` (`daily_worklist`): `GET /targets`, `POST /targets`, `PUT /targets/:id`, `GET /entries`, `GET /`, `POST /`, `PUT /:id`, `PATCH /:id/status`, `DELETE /:id`
   - `/api/admin/my-availability` (`daily_worklist`): `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`
   - `/api/admin/tasks` (`tasks2do`): `GET /`, `POST /`, `PATCH /:id/status`, `PUT /:id`, `DELETE /:id`
10. **Mail Credentials** (`/api/admin/mail-credentials`, Superadmin)
    - `GET /`, `POST /`, `PATCH /:id/default`, `PUT /:id`, `DELETE /:id` (AES-256-GCM encrypted `password_ciphertext`)
11. **Testimonials** (`/api/testimonials`)
    - Public: `GET /`
    - App-level upload: `POST /api/testimonials/upload` (`testimonials`, `imageUpload`)
    - Admin (`testimonials`): `GET /all`, `POST /`, `PUT /:id`, `DELETE /:id`
12. **Blog** (`/api/blog`)
    - Public: `GET /public/categories`, `GET /public/posts`, `GET /public/post/:slug`
    - Admin (`blog_categories` / `blog_posts`): `GET /categories/all`, `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id`, `POST /posts/upload`, `GET /posts/all`, `POST /posts`, `PUT /posts/:id`, `DELETE /posts/:id`

---

## 4. Database Tables (19 Tables in `technoadviser`)

`activity_logs`, `admin_availability_entries`, `admin_lead_actions`, `admin_lead_categories`, `admin_leads`, `admin_password_reset_tokens`, `admin_role_templates`, `admin_tasks`, `admin_users`, `admin_weekly_targets`, `admin_work_entries`, `blog_categories`, `blog_posts`, `enquiries`, `job_applications`, `job_listings`, `mail_credentials`, `portfolio_projects`, `settings`, `testimonials` (20 tables total).

---

## 5. Risks & Ambiguities Found
1. **reCAPTCHA on Public Forms**: `POST /api/enquiry` and `POST /api/applications` require a valid Google reCAPTCHA v2 token (`RECAPTCHA_SECRET_KEY`). During automated parity tests, either a test bypass flag or mocked `verifyRecaptcha` in test mode will be needed so we don't fail on real Google verification.
2. **AES-256-GCM `mail_credentials` Encryption**: Node's `credentialsCrypto.js` uses `scryptSync(raw, "mail-credentials-v1", 32)` (or 64-hex raw key) + AES-256-GCM JSON `{ v: 1, iv, tag, d }`. Python's `cryptography` + `hashlib.scrypt` must match this byte-for-byte so existing encrypted rows in `mail_credentials` decrypt cleanly.
3. **Trailing Slash Parity**: Express matches both `/api/jobs` and `/api/jobs/` identically without 301 redirects. Django must set `APPEND_SLASH = False` and register URLs cleanly (or handle optional trailing slashes) so `POST`/`PUT`/`PATCH`/`DELETE` requests never fail with Django's `APPEND_SLASH` `RuntimeError`.
4. **Node `bcrypt` (`$2b$` / `$2a$`) Hashes**: Existing `admin_users.password` hashes are `bcryptjs` hashes; Django will use a custom `BcryptPasswordHasher` (or `bcrypt` library directly) so all existing admin accounts log in with zero password resets.
