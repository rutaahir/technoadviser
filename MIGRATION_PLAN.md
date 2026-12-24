# Django REST Framework Migration Plan

## 1. Target Project Structure (`d:\Technoadviser\public_html\backend_django\`)

```text
backend_django/
├── config/
│   ├── settings/
│   │   ├── base.py
│   │   ├── dev.py
│   │   └── prod.py
│   ├── urls.py
│   ├── wsgi.py
│   └── exceptions.py          # Custom DRF exception handler -> { "message": "..." }
├── core/
│   ├── authentication.py      # HS256 JWT auth matching authMiddleware.js
│   ├── permissions.py         # IsSuperadmin, HasAdminPermission, HasAnyAdminPermission
│   ├── hasher.py              # bcryptjs-compatible password verification/hashing
│   ├── crypto.py              # AES-256-GCM + scrypt matching credentialsCrypto.js
│   ├── recaptcha.py           # Google reCAPTCHA v2 verification
│   ├── smtp.py                # Outgoing SMTP (mail_credentials DB + .env fallback)
│   └── uploads.py             # Disk upload helpers matching multer filenames & limits
├── apps/
│   ├── accounts/              # auth, password-reset, admin-users, admin-roles, activity-logs
│   ├── portfolio/             # portfolio_projects + settings (/api/settings/*)
│   ├── careers/               # job_listings + job_applications + CSV export
│   ├── enquiries/             # public enquiry, admin enquiries, admin stats
│   ├── crm/                   # admin_leads, categories, lead_actions, bulk import
│   ├── worklist/              # availability, weekly_targets, my_availability, tasks2do
│   ├── content/               # testimonials + blog_categories + blog_posts
│   └── mail_settings/         # mail_credentials CRUD
├── requirements.txt
├── .env.example
├── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## 2. Express -> Django URL & View Mapping

| Express Mount | Django App | DRF View / ViewSet |
|---|---|---|
| `/api/health` | `config` | `HealthView` (`GET`) |
| `/api/auth/*`, `/api/password-reset/*` | `accounts` | `LoginView`, `LogoutView`, `MeView`, `PasswordResetLookupView`, `PasswordResetSetView` |
| `/api/auth/admin-users/*`, `/api/admin/users/*` | `accounts` | `AdminUserListCreateView`, `AdminUserDetailView`, `AdminUserStatusView` |
| `/api/auth/admin-roles/*` | `accounts` | `AdminRoleListCreateView`, `AdminRoleDetailView` |
| `/api/admin/logs`, `/api/activity-logs/visit` | `accounts` | `AdminLogsView`, `WebsiteVisitView` |
| `/api/portfolio/*` | `portfolio` | `PortfolioPublicListView`, `PortfolioPublicDetailView`, `PortfolioAdminListView`, `PortfolioAdminDetailView`, `PortfolioReorderView`, `PortfolioStatusView` |
| `/api/settings/*` | `portfolio` | `PortfolioSettingsView`, `HomeSettingsView` |
| `/api/jobs/*` | `careers` | `JobPublicListView`, `JobAdminListView`, `JobDetailView`, `JobStatusView` |
| `/api/applications/*` | `careers` | `ApplicationCreateView`, `ApplicationListView`, `ApplicationExportCsvView`, `ApplicationDetailView`, `ApplicationStatusView`, `ApplicationReadView` |
| `/api/enquiry`, `/api/admin/enquiries/*`, `/api/admin/stats` | `enquiries` | `EnquiryCreateView`, `AdminEnquiryListView`, `AdminEnquiryStatusView`, `AdminEnquiryDeleteView`, `AdminStatsView` |
| `/api/admin/leads/*` | `crm` | `LeadBulkFieldsView`, `LeadBulkPreviewView`, `LeadBulkImportView`, `LeadAssigneesView`, `LeadCategoryListCreateView`, `LeadAssignView`, `LeadUnassignView`, `LeadListCreateView`, `LeadActionListCreateView`, `LeadDeleteView` |
| `/api/admin/availability/*`, `/api/admin/my-availability/*`, `/api/admin/tasks/*` | `worklist` | `WeeklyTargetListCreateView`, `WeeklyTargetUpdateView`, `WorkEntryListCreateView`, `WorkEntryDetailView`, `WorkEntryStatusView`, `MyAvailabilityListCreateView`, `MyAvailabilityDetailView`, `TaskListCreateView`, `TaskDetailView`, `TaskStatusView` |
| `/api/admin/mail-credentials/*` | `mail_settings` | `MailCredentialListCreateView`, `MailCredentialDetailView`, `MailCredentialDefaultView` |
| `/api/testimonials/*`, `/api/blog/*` | `content` | `TestimonialPublicListView`, `TestimonialUploadView`, `TestimonialAdminViewSet`, `BlogPublicCategoriesView`, `BlogPublicPostsView`, `BlogPublicPostDetailView`, `BlogCategoryAdminViewSet`, `BlogPostUploadView`, `BlogPostAdminViewSet` |

---

## 3. MySQL Table -> Django Model Mapping (`managed = False`)

All 20 existing MySQL tables will be mapped with `class Meta: managed = False` and exact `db_table` names so Django **never** creates, alters, or drops existing tables:
- `admin_users` -> `AdminUser`
- `admin_role_templates` -> `AdminRoleTemplate`
- `admin_password_reset_tokens` -> `AdminPasswordResetToken`
- `activity_logs` -> `ActivityLog`
- `portfolio_projects` -> `PortfolioProject`
- `settings` -> `Setting`
- `job_listings` -> `JobListing`
- `job_applications` -> `JobApplication`
- `enquiries` -> `Enquiry`
- `admin_leads` -> `AdminLead`
- `admin_lead_categories` -> `AdminLeadCategory`
- `admin_lead_actions` -> `AdminLeadAction`
- `admin_work_entries` -> `AdminWorkEntry`
- `admin_weekly_targets` -> `AdminWeeklyTarget`
- `admin_availability_entries` -> `AdminAvailabilityEntry`
- `admin_tasks` -> `AdminTask`
- `mail_credentials` -> `MailCredential`
- `testimonials` -> `Testimonial`
- `blog_categories` -> `BlogCategory`
- `blog_posts` -> `BlogPost`

---

## 4. Pinned Python Dependencies (`requirements.txt`)

- `Django==5.1.6`
- `djangorestframework==3.15.2`
- `django-cors-headers==4.6.0`
- `PyMySQL==1.1.1`
- `PyJWT==2.10.1`
- `bcrypt==4.2.1`
- `cryptography==44.0.1`
- `python-dotenv==1.0.1`
- `requests==2.32.3`
- `gunicorn==23.0.0`

*(Note: Using `PyMySQL` with `pymysql.install_as_MySQLdb()` avoids C-compiler build issues on Windows while remaining 100% compatible with Django's MySQL backend and Gunicorn on Linux.)*

---

## 5. Non-1:1 Behaviors & Proposed Solutions
1. **Optional Trailing Slashes**: `APPEND_SLASH = False` + registering URL patterns with `/?$` regex (`re_path`) ensures both `/api/jobs` and `/api/jobs/` work identically across all HTTP methods without 301 redirects.
2. **Error Format**: Express returns `{ "message": "..." }` (and `{ "error": "...", "details": ... }` for reCAPTCHA). A custom DRF exception handler in `config/exceptions.py` normalizes DRF `detail` errors to `{ "message": ... }` while preserving `400/401/403/404` status codes.
3. **Static Uploads**: Configured in `config/urls.py` to serve `api/uploads/` at `/api/uploads/images/`, `/api/uploads/`, and `/uploads/` during dev (and Nginx/Apache in prod), sharing the exact same `uploads/` folder so existing image/resume URLs continue working immediately.
