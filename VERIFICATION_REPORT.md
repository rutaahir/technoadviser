# Phase 2 Verification Report (Express vs Django on `technoadviser_test`)

**Test Database:** `technoadviser_test` (live `technoadviser` database was never modified)  
**Express Test Server:** `http://127.0.0.1:5001`  
**Django Test Server:** `http://127.0.0.1:5002` (side-by-side) & `http://127.0.0.1:5003` (E2E preview proxy at `http://127.0.0.1:8081`)

---

## 1. Side-by-Side Express vs Django Deep-Diff (`tests/verify_side_by_side_parity.py`)
- **Result:** **PASSED** (`15/15` endpoints matched in status code, JSON keys, and data types):
  - `/api/health`, `/api/auth/me` (`no-store` headers), `/api/portfolio`, `/api/settings/portfolio`, `/api/settings/home`, `/api/jobs`, `/api/testimonials`, `/api/blog/public/categories`, `/api/blog/public/posts`, `/api/admin/enquiries`, `/api/admin/stats`, `/api/admin/leads`, `/api/admin/availability`, `/api/admin/tasks`, `/api/admin/mail-credentials`.
- **Cross-Compatibility Verified:**
  - Express-issued HS256 JWT accepted by Django `/api/auth/me` (`200`).
  - Django-issued HS256 JWT accepted by Express `/api/auth/me` (`200`).
  - Existing `bcryptjs` password hashes verified by Django.
  - `mail_credentials` AES-256-GCM + scrypt encryption/decryption parity verified.

---

## 2. End-to-End Flows Through Frontend Preview (`http://127.0.0.1:8081` -> Django `5003`)
Executed via `tests/verify_e2e_flows.py`:
- **Frontend Routes**: `/home` (`200`), `/home-old` (`200`), `/admin/login` (`200`)
- **Website Visit Logger**: `POST /api/activity-logs/visit` (`200`)
- **Auth & Password Reset**: `/api/auth/login` (`200`), `/api/auth/me` (`200` + `no-store`), `/api/password-reset/lookup` (`200`), `/api/auth/logout` (`200`)
- **Roles & Permissions**: `POST` + `DELETE /api/auth/admin-roles` (`201`/`200`)
- **Portfolio + Multipart Image Upload**: `POST /api/portfolio` with PNG upload -> `GET /api/uploads/images/...` (`200`) -> `DELETE` (`200`)
- **Jobs + Applications + PDF Upload + CSV Export**: `POST /api/jobs`, `POST /api/applications` (PDF upload, `RECAPTCHA_BYPASS_FOR_TESTS=1`), `GET /api/applications/export/csv` (`200` `text/csv`)
- **Enquiries + Stats**: `POST /api/enquiry` (`201`), `GET /api/admin/stats` (`200`)
- **CRM, Worklist, Mail Credentials, Testimonials, Blog, Settings**: All `GET` endpoints returned `200` through the preview proxy.

---

## 3. Browser UI Screenshots Status
- **Blocked on Host Chrome Setting:** The browser subagent could not attach to Chrome (`DevToolsActivePort` not found at `C:\Users\Harshil\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`).
- All HTTP/multipart/proxy E2E flows above were verified programmatically against the live preview server (`http://127.0.0.1:8081`) backed by Django (`127.0.0.1:5003`).
