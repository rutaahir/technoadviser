# TechnoAdviser Design System (Extracted from Reference Pages)

**Source of Truth:** `home-app/src/styles/home.css`, `home-app/src/motion/ta-animations.css`, `home-app/src/motion/smoothScroll.ts`, `home-app/src/App.tsx`, and the reference sections (`Home`, `About Us`, `Company`, `Our Clients`, `Client Reviews`, `Services`, `Solutions`, `Blog`, `Contact Us`).

---

## 1. Stack & Architecture
- **Frontend Framework:** React 19 + TypeScript + Vite 6 (`home-app/`, built output served from `home/`)
- **Backend / API:** Python Django + DRF (`backend_django/` on port `5000`) + MySQL (`technoadviser` on port `3306`)
- **Styling Method:** Custom semantic CSS (`home-app/src/styles/home.css`) + GPU motion utilities (`home-app/src/motion/ta-animations.css`) + Lucide React (`lucide-react`) icons
- **Animation Stack:**
  - `gsap` (`^3.12.7`) + `@gsap/react` (`useGSAP()` + `gsap.context()` cleanup) + `ScrollTrigger`
  - `lenis` (`^1.1.20`) smooth wheel scrolling synced to `gsap.ticker`
  - `split-type` (`^0.3.4`) for scroll-scrubbed word-by-word text fill (`[data-anim="text-fill"]`)

---

## 2. Color Palette & Gradients
- **Brand Primary (Orange):** `#F26A1B` -> `#FF8A3D` / `#FB923C`
  - Primary CTA Gradient: `linear-gradient(135deg, #f26a1b, #fb923c)`
  - Shimmer Text Gradient: `linear-gradient(90deg, #f26a1b 0%, #ffb07a 35%, #f26a1b 65%, #ff8a3d 100%)`
- **Brand Deep Navy:** `#0F1B4D` (Headings, primary body text, footer `#0f1b4d`, dark hero `#0b153d`)
- **Warm Cream Canvas:** `#FFF9F4` (Base page background, navbar backdrop `rgba(255, 249, 244, 0.88)`)
- **Soft Warm Tint:** `#FFF4EC` / `#FFF7F0` (Icon chips, quote boxes, accent pills)
- **Cool Ice-Blue Sky Blend (Clients / Showcase):** `#F1F6FF` -> `#EAF2FE` -> `#E2EDFD`
- **Neutral Text Scale:**
  - Primary Heading/Ink: `#0F1B4D`
  - Secondary Body Copy: `#334155` / `#475569`
  - Muted Caption / Meta: `#64748B`
  - Muted Pre-Fill Text: `#C8B6A8`

---

## 3. Typography & Type Scale
- **Body Font:** `"Inter", -apple-system, BlinkMacSystemFont, sans-serif`
- **Display / Headings (`h1–h4`, `.ta-heading`):** `"Poppins", sans-serif`
- **Script Eyebrow Accent (`.ta-script`):** `"Caveat", cursive` (22px–24px, `#F26A1B`)
- **Type Scale:**
  - Page Hero `h1`: `clamp(2rem, 3.6vw, 3rem)` (`800–900` weight, `-0.02em` tracking, `1.12–1.18` line-height)
  - Section `h2`: `clamp(1.6rem, 2.7vw, 2.25rem)` (`800` weight)
  - Card Title `h3`: `15px–19px` (`700–800` weight)
  - Body Copy: `13.5px–15px` (`1.55–1.7` line-height)
  - Micro / Breadcrumbs / Badges: `11px–12.5px` (`600–700` weight)

---

## 4. Layout, Grid & Container Widths
- **Standard Content Container:** `width: 95%; max-width: none; margin: 0 auto;` (consistent across Navbar, Home sections, About, Company, Clients, Services, Solutions, Contact, Blog, and Detail pages)
- **Responsive Breakpoints:**
  - Desktop wide: `>= 1120px` / `>= 1080px`
  - Tablet: `768px – 1080px` (collapses multi-column grids to `1–2` columns)
  - Mobile: `<= 767px` (single column, compact section padding `28px 14px 36px`, ambient dot matrices hidden)

---

## 5. Radii, Surfaces & Shadows
- **Frosted Glass Shell:** `background: rgba(255, 255, 255, 0.88–0.94); backdrop-filter: blur(12px–16px); border: 1px solid rgba(255, 255, 255, 0.96); border-radius: 24px–28px;`
  - Shadow: `0 24px 60px -20px rgba(15, 27, 77, 0.15)`
- **Standard Cards:** `border-radius: 18px–22px; border: 1px solid rgba(15, 27, 77, 0.08);`
  - Hover border/glow: `border-color: rgba(242, 106, 27, 0.45); box-shadow: 0 22px 46px -16px rgba(242, 106, 27, 0.22);`
- **Buttons & Pills:** `border-radius: 999px`
  - `.ta-btn-primary`: `padding: 12px 24px`, orange gradient, white text (`600` weight)
  - `.ta-btn-secondary`: `padding: 12px 24px`, `#ffffff`, `#0f1b4d` text, `1px solid rgba(15, 27, 77, 0.12)`

---

## 6. Motion & Video Language
- **Smooth Scroll (`smoothScroll.ts`):** `Lenis` (`duration: 1.15`, exponential easing, `smoothWheel: true`), disabled automatically when `prefers-reduced-motion: reduce`.
- **Top Progress Bar:** Fixed `3px` `#f26a1b -> #fb923c` bar scrubbed (`scrub: 0.15`) from top to bottom.
- **Ambient Loops (`ta-animations.css`):**
  - `ta-shimmer`: `4.5s linear infinite`
  - `ta-float-slow`: `4.8s ease-in-out infinite alternate` (`translate3d(0, -10px, 0) rotate(1deg)`)
  - `ta-float-alt`: `5.6s ease-in-out infinite alternate` (`translate3d(0, -12px, 0) rotate(-1.2deg)`)
  - `ta-cta-pulse`: `2.8s` soft orange box-shadow pulse
- **Background Videos:** `autoPlay`, `muted`, `loop`, `playsInline`, layered behind a navy/orange gradient scrim (`rgba(11, 21, 61, 0.94)` -> `rgba(15, 27, 77, 0.72)`), with user play/pause control and `prefers-reduced-motion` support.
