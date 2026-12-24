# TechnoAdviser Unified Redesign Plan

## 1. Reference Pages (Source of Truth — Zero Visual Changes)
- `/home` (and `/`), `/about-us`, `/company`, `/our-clients`, `/client-reviews`, `/service` (and `/services`), `/solutions`, `/blog`, `/contact-us`.
- All header, dropdown, mobile menu, and footer links were audited against `default_home_data.json` and `App.tsx`.

## 2. Legacy URLs & 404 Routing Strategy
- **Keep Working:** `/home-old` (legacy home), `/admin/*` (admin portal), `/api/*` (Django API), `/uploads/*`, `/videos/*`, `/client/*`, `/mascot/*`.
- **Migrate to `home-app` Unified UI (Direct visit + refresh supported):**
  - `/service/:slug` & `/services/:slug` (28 valid service slugs)
  - `/solutions/:slug` & `/solution/:slug` (27 valid solution slugs)
  - `/work` & `/work/:slug` (dynamic portfolio projects from DB)
  - `/blog/:slug` (dynamic blog posts from DB)
  - `/career` (dynamic jobs from DB)
  - `/team-gallery` (About sub-page linked in header)
  - `/privacy-policy`, `/terms`, `/cookies`
- **404 Handling:** Unknown paths and unknown service, solution, work, or blog slugs render a branded `home-app` **404 Page** in React (`App.tsx`). No server-side 404 status work.
- **Scope:** Frontend redesign only (`home-app/`). Zero changes to `backend_django/`, database, API endpoints, authentication, `.env`, or `/admin`. `local-preview.cjs` and `.htaccess` may be edited only so redesigned frontend pages and the React 404 open on direct visit and refresh. Show me the exact lines before editing. Keep the `.git` blocking rule already added.

## 3. Real-Content-Only Inventory
Only real content from the database, `home-app` config, or legacy bundle is rendered; unbacked sections are hidden:
- **Preserved Real Content:**
  - `/career`: Existing 4 perks (`Growth`, `Team`, `Wellbeing`, `Benefits`) from `CareerSection.tsx` + live jobs from `/api/jobs`.
  - `/team-gallery`: Exact legacy headings and 14 real photos (`Clients Meet Up`: 4 photos; `How We Celebrate A Special Day`: 6 photos; `Team Outing`: 4 photos) from `TeamGallery-CZ2da9YR.js`.
  - `/service/:slug` & `/solutions/:slug`: Existing catalog titles, descriptions, icons, tones, and category background videos (`/videos/web_development.mp4`, `/videos/mobile_application.mp4`, `/videos/digital_marketing.mp4`).
  - `/work/:slug`: Real DB fields (`title`, `category`, `description_title`, `description`, `tech_stack`, `tags`, `client_name`, `country`, `project_url`, `thumbnail_url`).
  - `/blog/:slug`: Real DB fields (`title`, `category_name`, `published_at`, `cover_image_url`, `excerpt`, `content`).
- **Missing Data (Hidden until provided by user/CMS — `[PLACEHOLDER]`):**
  - Service/Solution FAQs, custom deliverables lists, and fabricated delivery-step claims -> **Hide**.
  - Portfolio Challenge / Outcome case-study fields -> **Hide** (not in DB schema).
  - Legal "Last Updated" dates -> **Hide** (no stored revision date).
  - Team culture numeric stats -> **Hide** (legacy `/team-gallery` has photos and headings only).

## 4. Implementation Order & Page Specifications
All target pages keep the `95%` outer container (`width: 95%`), constrain long prose to `max-width: 70ch`, use only `DESIGN_SYSTEM.md` tokens, and respect `prefers-reduced-motion`.

1. **Phase 2 — Shared Foundation**
   - Extract reusable `<PageBreadcrumb />`, `<StateNotice />` (loading, empty, error, success, 404), and `<DetailHeroVideo />` (poster fallback, `IntersectionObserver` off-screen pause, mobile poster optimization, layered navy/orange scrim).
   - Add shared `.ta-prose-70ch` and GSAP reveal helpers in `sections.ts`.
2. **`/service/:slug` & `/solutions/:slug`** (`ServiceSolutionDetailSection`)
   - *Hero:* Dark-navy video hero with existing category `.mp4`, poster fallback, scrim, play/pause toggle, and real catalog summary card.
   - *Layouts:* 1) Overview & `70ch` description panel; 2) 3-column Related Offerings grid.
   - *Signature Animation:* Scroll-depth hero video parallax + staggered GSAP card reveal.
3. **`/work` & `/work/:slug`** (`WorkPortfolioSection`, `WorkDetailSection`)
   - *Hero:* Split browser-chrome project preview hero with category pill and `70ch` description.
   - *Layouts:* 1) Real DB metadata & tech-stack panel; 2) 3-column More Projects grid.
   - *Signature Animation:* Browser-frame hover preview pan + staggered GSAP pill/card entrance.
4. **`/blog/:slug`** (`BlogDetailSection`)
   - *Hero:* Editorial header with category pill, publish date, computed reading time, and cover image.
   - *Layouts:* 1) `70ch` prose reader with copy-link share bar; 2) 3-column More Articles grid.
   - *Signature Animation:* Top scroll-progress bar (`ta-progress-bar`) + cover image clip-path reveal.
5. **`/career`** (`CareerSection`)
   - *Hero:* Warm gradient split hero with floating team visual and script accent.
   - *Layouts:* 1) 4 real Perk cards; 2) Live job search/list + accessible Application modal using `<StateNotice />`.
   - *Signature Animation:* Staggered perk/job entrance + modal spring reveal (`back.out(1.4)`).
6. **`/team-gallery`** (`TeamGallerySection`)
   - *Hero:* Warm cream & dot-matrix hero matching `/about-us` and `/company`.
   - *Layouts:* 1) `Clients Meet Up` 4-column grid; 2) `How We Celebrate A Special Day` 3-column grid + `Team Outing` 2-column grid with lightbox preview.
   - *Signature Animation:* Alternating scroll-reveal photo entrance + smooth hover zoom with glare.
7. **`/privacy-policy`, `/terms`, `/cookies`** (`LegalInfoSection`)
   - *Hero:* Minimal navy-accent header with `Legal & Compliance` pill and breadcrumb.
   - *Layouts:* 1) Quick-jump section pills; 2) `70ch` structured policy cards + Contact CTA.
   - *Signature Animation:* Smooth staggered policy card fade-in.
8. **`404` & Error / Empty / Loading States** (`StateNotice` in React `App.tsx`)
   - *Hero:* Branded `#FFF9F4` centered 404 hero with floating `#F26A1B` badge (React-only).
   - *Layouts:* 1) `<StateNotice />` card; 2) Quick recovery link grid (`/home`, `/service`, `/solutions`, `/contact-us`).
   - *Signature Animation:* Ambient `ta-float-slow` badge float + staggered recovery button entrance.
