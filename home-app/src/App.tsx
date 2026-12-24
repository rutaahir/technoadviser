import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  ChevronDown,
  Menu,
  Phone,
  Rocket,
  Search,
  Send,
  X,
} from "lucide-react";

import {
  fetchCustomerLogos,
  fetchHomeData,
  fetchPortfolioProjects,
  fetchReviewVideos,
  fetchTestimonials,
} from "./api/homeApi";
import type {
  HomePageData,
  PortfolioProject,
  TestimonialItem,
  TestimonialVideoItem,
} from "./types/home";
import { IconGlyph } from "./components/IconGlyph";
import { CustomerShowcase } from "./components/CustomerShowcase";
import { CustomerLogosAdmin } from "./components/CustomerLogosAdmin";
import { TestimonialsSection } from "./components/TestimonialsSection";
import { AboutSection } from "./components/AboutSection";
import { CompanySection } from "./components/CompanySection";
import { OurClientsSection } from "./components/OurClientsSection";
import { WorkPortfolioSection } from "./components/WorkPortfolioSection";
import { ClientReviewsSection } from "./components/ClientReviewsSection";
import { ServicesSection } from "./components/ServicesSection";
import { SolutionsSection } from "./components/SolutionsSection";
import { ContactSection } from "./components/ContactSection";
import { CareerSection } from "./components/CareerSection";
import { BlogSection } from "./components/BlogSection";
import { ServiceSolutionDetailSection } from "./components/ServiceSolutionDetailSection";
import { WorkDetailSection } from "./components/WorkDetailSection";
import { BlogDetailSection } from "./components/BlogDetailSection";
import { LegalInfoSection } from "./components/LegalInfoSection";
import { StateNotice } from "./components/shared/StateNotice";
import { SolutionLineArt } from "./components/SolutionLineArt";
import { TECHNO_GUIDE_CONFIG } from "./config/techno-guide.config";
const TechnoGuide = lazy(() => import("./components/TechnoGuide"));
import { initSmoothScroll } from "./motion/smoothScroll";
import { initDesktopCursor } from "./motion/cursor";
import { initTextFillAnimations } from "./motion/textFill";
import { initGlobalRevealsAndPhysics } from "./motion/reveal";
import { initHeroChoreography } from "./motion/hero";
import { initSectionChoreography } from "./motion/sections";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SOLUTION_TINTS: Record<string, string> = {
  blue: "linear-gradient(135deg, #ffffff 35%, #eef4ff 100%)",
  emerald: "linear-gradient(135deg, #ffffff 35%, #ecfdf5 100%)",
  violet: "linear-gradient(135deg, #ffffff 35%, #f5f3ff 100%)",
  amber: "linear-gradient(135deg, #ffffff 35%, #fffbeb 100%)",
  indigo: "linear-gradient(135deg, #ffffff 35%, #eef2ff 100%)",
  rose: "linear-gradient(135deg, #ffffff 35%, #fff1f2 100%)",
  teal: "linear-gradient(135deg, #ffffff 35%, #f0fdfa 100%)",
  cyan: "linear-gradient(135deg, #ffffff 35%, #ecfeff 100%)",
  sky: "linear-gradient(135deg, #ffffff 35%, #f0f9ff 100%)",
  purple: "linear-gradient(135deg, #ffffff 35%, #faf5ff 100%)",
};

const COLLAGE_EDGE_ORDER = [
  "top-left",
  "top",
  "top",
  "top-right",
  "left",
  "left",
  "right",
  "right",
  "bottom-left",
  "bottom",
  "bottom",
  "bottom-right",
] as const;



export function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const cursorLabelRef = useRef<HTMLSpanElement>(null);

  const isAboutPage =
    typeof window !== "undefined" && /^\/about-us\/?$/i.test(window.location.pathname);
  const isCompanyPage =
    typeof window !== "undefined" && /^\/company\/?$/i.test(window.location.pathname);
  const isClientsPage =
    typeof window !== "undefined" && /^\/our-clients\/?$/i.test(window.location.pathname);
  const isWorkPage =
    typeof window !== "undefined" && /^\/work\/?$/i.test(window.location.pathname);
  const isClientReviewsPage =
    typeof window !== "undefined" && /^\/client-reviews\/?$/i.test(window.location.pathname);
  const isServicePage =
    typeof window !== "undefined" && /^\/services?\/?$/i.test(window.location.pathname);
  const isSolutionsPage =
    typeof window !== "undefined" && /^\/solutions\/?$/i.test(window.location.pathname);
  const isContactPage =
    typeof window !== "undefined" && /^\/contact-us\/?$/i.test(window.location.pathname);
  const isCareerPage =
    typeof window !== "undefined" && /^\/career\/?$/i.test(window.location.pathname);
  const isBlogPage =
    typeof window !== "undefined" && /^\/blog\/?$/i.test(window.location.pathname);

  const pathname = typeof window !== "undefined" ? window.location.pathname : "/";
  const serviceDetailMatch = pathname.match(/^\/services?\/([^/]+)\/?$/i);
  const solutionDetailMatch = pathname.match(/^\/solutions?\/([^/]+)\/?$/i);
  const workDetailMatch = pathname.match(/^\/work\/([^/]+)\/?$/i);
  const blogDetailMatch = pathname.match(/^\/blog\/([^/]+)\/?$/i);
  const legalMatch = pathname.match(/^\/(privacy-policy|terms|cookies)\/?$/i);

  const [homeData, setHomeData] = useState<HomePageData | null>(null);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [reviewVideos, setReviewVideos] = useState<TestimonialVideoItem[] | undefined>(undefined);
  const [customerLogos, setCustomerLogos] = useState<{ name: string; logo: string }[] | null>(null);
  const [showLogoAdmin, setShowLogoAdmin] = useState<boolean>(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("manage") === "customers"
  );
  const [activeFilter, setActiveFilter] = useState("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchHomeData(),
      fetchPortfolioProjects().catch(() => []),
      fetchTestimonials().catch(() => []),
      fetchCustomerLogos().catch(() => null),
      fetchReviewVideos().catch(() => null),
    ])
      .then(([home, portfolio, testi, custRes, vidsRes]) => {
        if (!active) return;
        setHomeData(home);
        setProjects(portfolio);
        setTestimonials(testi);
        if (custRes?.items) {
          setCustomerLogos(custRes.items);
        }
        if (vidsRes) {
          setReviewVideos(vidsRes);
        }
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Failed to load dynamic data.");
      });
    return () => {
      active = false;
    };
  }, []);

  // Pause idle CSS animations when tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      document.documentElement.classList.toggle("ta-tab-hidden", document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return projects;
    const needle = activeFilter.toLowerCase();
    return projects.filter((p) => {
      const cat = (p.category || "").toLowerCase();
      const tags = (p.tags || "").toLowerCase();
      return cat.includes(needle) || tags.includes(needle);
    });
  }, [projects, activeFilter]);

  useGSAP(
    () => {
      if (!homeData || !rootRef.current) return;
      const root = rootRef.current;

      const smooth = initSmoothScroll(progressBarRef.current);
      const cleanupCursor = initDesktopCursor(
        cursorDotRef.current,
        cursorRingRef.current,
        cursorLabelRef.current
      );

      const mm = gsap.matchMedia();
      let cleanupTextFill: (() => void) | undefined;
      let cleanupReveals: (() => void) | undefined;
      let cleanupSections: (() => void) | undefined;

      mm.add(
        {
          isDesktop: "(min-width: 768px)",
          isMobile: "(max-width: 767px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const cond = context.conditions as {
            isDesktop: boolean;
            isMobile: boolean;
            reduceMotion: boolean;
          };

          if (cond.reduceMotion) return;

          const heroEl = root.querySelector<HTMLElement>("#ta-hero");
          if (heroEl) initHeroChoreography(heroEl, cond.isDesktop);

          cleanupTextFill = initTextFillAnimations(root);
          cleanupReveals = initGlobalRevealsAndPhysics(root);
          cleanupSections = initSectionChoreography(root, cond.isDesktop);
        }
      );

      const onLoadRefresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", onLoadRefresh);
      if (document.fonts?.ready) {
        document.fonts.ready.then(() => ScrollTrigger.refresh());
      }
      const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 350);

      return () => {
        window.clearTimeout(refreshTimer);
        window.removeEventListener("load", onLoadRefresh);
        cleanupTextFill?.();
        cleanupReveals?.();
        cleanupSections?.();
        cleanupCursor();
        smooth.destroy();
        mm.revert();
      };
    },
    { scope: rootRef, dependencies: [homeData] }
  );

  // Refresh ScrollTrigger when portfolio filter changes
  useEffect(() => {
    if (!homeData) return;
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(id);
  }, [activeFilter, homeData]);

  if (loadError) {
    return (
      <div style={{ minHeight: "100vh", background: "#FFF9F4", display: "flex", alignItems: "center" }}>
        <StateNotice
          kind="error"
          badge="Connection Issue"
          title="Unable to load dynamic home data"
          message={loadError}
          actions={[
            { label: "Retry", onClick: () => window.location.reload() },
            { label: "Contact Us", href: "/contact-us", variant: "secondary" },
          ]}
          fullPage
        />
      </div>
    );
  }

  if (!homeData) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          background: "#FFF9F4",
          color: "#0F1B4D",
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "999px",
            border: "3px solid rgba(242,106,27,0.2)",
            borderTopColor: "#F26A1B",
            animation: "spin 0.7s linear infinite",
          }}
        />
      </div>
    );
  }

  const { brand, navbar, hero, serviceMarquee, stats, statsQuote, solutions, portfolioSection, customers, ctaBand, technoGuide, footer } =
    homeData;

  return (
    <div ref={rootRef}>
      {/* Fixed 3px Top Scroll Progress Bar */}
      <div ref={progressBarRef} className="ta-progress-bar" aria-hidden="true" />

      {/* Desktop Custom Cursor */}
      <div ref={cursorDotRef} className="ta-cursor-dot" aria-hidden="true" />
      <div ref={cursorRingRef} className="ta-cursor-ring" aria-hidden="true">
        <span ref={cursorLabelRef} className="ta-cursor-label" />
      </div>

      {/* Navbar */}
      <header data-ta-navbar className="ta-navbar">
        <div className="ta-navbar-inner">
          <a href="/home" style={{ display: "inline-flex", alignItems: "center" }}>
            <img
              src={brand.logo}
              alt={brand.name}
              style={{ height: 36, width: "auto", objectFit: "contain" }}
            />
          </a>

          <nav className="ta-nav-menu" aria-label="Primary">
            {navbar.links.map((item) => {
              const isLinkActive =
                isAboutPage || isCompanyPage || isClientsPage || isClientReviewsPage
                  ? item.href === "/about-us"
                  : isServicePage
                    ? item.href === "/service"
                    : isSolutionsPage
                      ? item.href === "/solutions"
                      : isCareerPage
                        ? item.href === "/career"
                        : isBlogPage
                          ? item.href === "/blog"
                          : Boolean(item.active);
              return (
              <div key={item.label} className="ta-nav-item">
                <a
                  href={item.href}
                  className="ta-nav-link"
                  data-active={isLinkActive ? "true" : undefined}
                >
                  <span>{item.label}</span>
                  {item.children?.length ? <ChevronDown className="w-3.5 h-3.5" /> : null}
                </a>
                {item.children?.length ? (
                  <div className="ta-nav-dropdown">
                    {item.children.map((child) => (
                      <a key={child.href} href={child.href}>
                        {child.label}
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
              );
            })}
          </nav>

          <div className="ta-nav-actions">
            <a href="/work" className="ta-icon-btn" aria-label="Search">
              <Search className="w-4 h-4" />
            </a>
            <a href={navbar.ctaHref} data-magnetic className="ta-btn-primary ta-nav-cta-desktop">
              <span>{navbar.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              className="ta-icon-btn ta-mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="ta-mobile-drawer">
            {navbar.links.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="ta-mobile-drawer-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <a
              href={navbar.ctaHref}
              className="ta-btn-primary"
              style={{ justifyContent: "center", marginTop: 6 }}
              onClick={() => setMobileMenuOpen(false)}
            >
              <span>{navbar.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        )}
      </header>

      {isAboutPage ? (
        <div style={{ paddingTop: 72 }}>
          <AboutSection config={homeData.aboutSection} />
        </div>
      ) : isCompanyPage ? (
        <div style={{ paddingTop: 72 }}>
          <CompanySection config={homeData.companySection} />
        </div>
      ) : isClientsPage ? (
        <div style={{ paddingTop: 72 }}>
          <OurClientsSection items={customerLogos ?? [...customers.row1, ...customers.row2]} />
        </div>
      ) : isWorkPage ? (
        <div style={{ paddingTop: 72 }}>
          <WorkPortfolioSection projects={projects} />
        </div>
      ) : isClientReviewsPage ? (
        <div style={{ paddingTop: 72 }}>
          <ClientReviewsSection testimonials={testimonials} videos={reviewVideos} />
        </div>
      ) : isServicePage ? (
        <div style={{ paddingTop: 72 }}>
          <ServicesSection />
        </div>
      ) : isSolutionsPage ? (
        <div style={{ paddingTop: 72 }}>
          <SolutionsSection />
        </div>
      ) : isContactPage ? (
        <div style={{ paddingTop: 72 }}>
          <ContactSection />
        </div>
      ) : isCareerPage ? (
        <div style={{ paddingTop: 72 }}>
          <CareerSection />
        </div>
      ) : isBlogPage ? (
        <div style={{ paddingTop: 72 }}>
          <BlogSection />
        </div>
      ) : serviceDetailMatch ? (
        <div style={{ paddingTop: 72 }}>
          <ServiceSolutionDetailSection kind="service" slug={serviceDetailMatch[1]} />
        </div>
      ) : solutionDetailMatch ? (
        <div style={{ paddingTop: 72 }}>
          <ServiceSolutionDetailSection kind="solutions" slug={solutionDetailMatch[1]} />
        </div>
      ) : workDetailMatch ? (
        <div style={{ paddingTop: 72 }}>
          <WorkDetailSection slug={workDetailMatch[1]} projects={projects} />
        </div>
      ) : blogDetailMatch ? (
        <div style={{ paddingTop: 72 }}>
          <BlogDetailSection slug={blogDetailMatch[1]} />
        </div>
      ) : legalMatch ? (
        <div style={{ paddingTop: 72 }}>
          <LegalInfoSection
            page={legalMatch[1].toLowerCase() as "privacy-policy" | "terms" | "cookies"}
          />
        </div>
      ) : (
        <>
      {/* SECTION 1 — Pinned Hero */}
      <section id="ta-hero" className="ta-hero">
        <div className="ta-hero-blob" aria-hidden="true" />
        <div data-hero-wordmark className="ta-hero-wordmark" aria-hidden="true">
          {brand.wordmark}
        </div>

        {/* 4 Corner 3D Visuals */}
        {hero.cornerVisuals.map((cv, idx) => (
          <div
            key={cv.id}
            data-anim="collage-card"
            data-from={cv.from}
            className="ta-corner-visual"
          >
            <div className={`ta-corner-card ${idx % 2 === 0 ? "ta-float-slow" : "ta-float-alt"}`}>
              <div className="ta-corner-aura" aria-hidden="true" />
              <span
                className="ta-corner-spark ta-float-alt"
                style={{ top: 18, right: 24 }}
                aria-hidden="true"
              />
              <span
                className="ta-corner-spark ta-float-slow"
                style={{ bottom: 64, left: 22, background: "#2563EB", boxShadow: "0 0 10px rgba(37,99,235,0.65)" }}
                aria-hidden="true"
              />
              <img src={cv.image} alt={cv.title} />
              <div style={{ display: "flex", justifyContent: "center" }}>
                <div className="ta-corner-caption">
                  <div className="ta-corner-title">{cv.title}</div>
                  <div className="ta-corner-sub">{cv.subtitle}</div>
                </div>
              </div>
            </div>
          </div>
        ))}

        <div className="ta-hero-grid">
          <div data-hero-left>
            <span className="ta-hero-badge">
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 999,
                  background: "#F26A1B",
                }}
              />
              {hero.badge}
            </span>

            <h1 className="ta-hero-title">
              {hero.headlineLines.map((line, i) => (
                <div key={line}>
                  {i === hero.highlightLineIndex ? (
                    <>
                      <span className="ta-shimmer-text">{line}</span>
                      <span className="ta-code-pill">{hero.inlineCodePill}</span>
                    </>
                  ) : (
                    line
                  )}
                </div>
              ))}
            </h1>

            <ul className="ta-hero-checklist">
              {hero.checklist.map((item, idx) => {
                const serviceIcons = [
                  "globe",
                  "smartphone",
                  "code-2",
                  "bar-chart-3",
                  "sparkles",
                  "briefcase",
                  "layers",
                  "settings",
                  "package",
                  "sparkles",
                ];
                return (
                  <li key={item}>
                    <span className="ta-check-badge">
                      <IconGlyph
                        name={serviceIcons[idx % serviceIcons.length]}
                        color="#F26A1B"
                        className="w-3.5 h-3.5"
                      />
                    </span>
                    <span>{item}</span>
                  </li>
                );
              })}
            </ul>

            <p className="ta-hero-desc">{hero.description}</p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <a
                href={hero.primaryCta.href}
                data-magnetic
                className="ta-btn-primary ta-cta-glow"
              >
                <span>{hero.primaryCta.label}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={hero.secondaryCta.href}
                data-magnetic
                className="ta-btn-secondary"
                style={{ borderColor: "#0F1B4D", color: "#0F1B4D" }}
              >
                <span>{hero.secondaryCta.label}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="ta-hero-mini-stats">
              {hero.miniStats.map((ms, i) => {
                const statIcons = ["sparkles", "users", "globe"];
                return (
                  <div key={ms.label} className="ta-mini-stat">
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 999,
                        border: "1.5px solid #0F1B4D",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <IconGlyph name={statIcons[i % statIcons.length]} color="#0F1B4D" className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <strong style={{ display: "block", lineHeight: 1.1 }}>{ms.value}</strong>
                      <span style={{ fontSize: 11 }}>{ms.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Large Realistic Photo Cards Orbit (no whole-circle hover tilt) */}
          <div className="ta-hero-hub-wrap">
            <div data-hero-hub className="ta-hero-hub">
              <div className="ta-orbit-aura" aria-hidden="true" />
              <div data-hero-ring-outer className="ta-orbit-ring-outer">
                {[22, 68, 112, 158, 202, 248, 292, 338].map((deg) => {
                  const r = (deg * Math.PI) / 180;
                  return (
                    <span
                      key={deg}
                      className="ta-orbit-bead"
                      style={{
                        left: `${50 + Math.cos(r) * 50}%`,
                        top: `${50 + Math.sin(r) * 50}%`,
                      }}
                    />
                  );
                })}
                {hero.orbitalIcons.map((orb, idx) => {
                  const rad = (orb.angle * Math.PI) / 180;
                  const x = 50 + Math.cos(rad) * 50;
                  const y = 50 + Math.sin(rad) * 50;
                  return (
                    <a
                      key={orb.id}
                      href={orb.href || "/solutions"}
                      data-hero-medallion
                      className="ta-orbit-medallion"
                      style={{ left: `${x}%`, top: `${y}%` }}
                      title={orb.label}
                    >
                      <span
                        className={`ta-orbit-pill ${idx % 2 === 0 ? "ta-float-slow" : "ta-float-alt"}`}
                      >
                        <span
                          className="ta-orbit-icon-badge"
                          style={{ background: orb.color }}
                        >
                          <IconGlyph name={orb.icon} color="#FFFFFF" className="w-5 h-5" />
                        </span>
                        <span className="ta-orbit-pill-label">{orb.label}</span>
                      </span>
                    </a>
                  );
                })}
              </div>
              <div data-hero-ring-inner className="ta-orbit-ring-inner" />
              <div className="ta-orbit-ring-core" />
              <div className="ta-orbit-center">
                <img
                  src={brand.roundLogo}
                  alt={brand.name}
                  className="ta-orbit-center-logo"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — Stats & Service Strip */}
      <section id="ta-stats-band" className="ta-stats-band">
        <div className="ta-container">
          <div className="ta-marquee-viewport">
            <div data-velocity-marquee className="ta-marquee-track-left">
              {[...serviceMarquee, ...serviceMarquee, ...serviceMarquee].map((s, idx) => (
                <div key={`${s.label}-${idx}`} className="ta-service-pill">
                  <IconGlyph name={s.icon} color="#F26A1B" className="w-4 h-4" />
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="ta-stats-grid">
            {stats.map((st) => (
              <div key={st.label} data-stat-card className="ta-stat-card">
                <div
                  data-count-target={st.value}
                  data-count-suffix={st.suffix}
                  className="ta-stat-num"
                >
                  0{st.suffix}
                </div>
                <div className="ta-stat-label">{st.label}</div>
              </div>
            ))}
          </div>

          <p
            data-anim="text-fill"
            data-fill-color="#0F1B4D"
            data-muted-color="#C8B6A8"
            className="ta-quote-fill"
          >
            {statsQuote}
          </p>
        </div>
      </section>

      {/* SECTION 3 — Pinned Industry Solutions */}
      <section id="ta-solutions" className="ta-solutions">
        {/* Decorative right SVG arc */}
        <svg className="ta-solutions-arc" viewBox="0 0 180 380" fill="none" aria-hidden="true">
          <path
            data-solutions-arc
            d="M150 20 C 170 120, 120 250, 20 350"
            stroke="#F26A1B"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        <div data-solutions-headline className="ta-solutions-header">
          <div data-script-accent className="ta-script" style={{ fontSize: 22, color: "#F26A1B" }}>
            {solutions.scriptEyebrow}
          </div>

          <h2 className="ta-solutions-h2">
            <div style={{ overflow: "hidden" }}>
              <span data-headline-line style={{ display: "inline-block" }}>
                {solutions.headlineBefore} {solutions.headlineAfter}
              </span>
            </div>
            <div style={{ overflow: "hidden" }}>
              <span data-headline-line className="ta-shimmer-text" style={{ display: "inline-block" }}>
                {solutions.headlineAccent}
              </span>
            </div>
          </h2>

          <p style={{ fontSize: 14, color: "#475569", margin: 0 }}>{solutions.subtext}</p>
        </div>

        <div className="ta-solutions-grid">
          {solutions.items.map((sol, idx) => (
            <a
              key={sol.id}
              href={sol.href}
              data-anim="collage-card"
              data-from={COLLAGE_EDGE_ORDER[idx % COLLAGE_EDGE_ORDER.length]}
              data-ta-tilt
              className="ta-solution-card"
              style={{ background: SOLUTION_TINTS[sol.accent] || "#FFFFFF" }}
            >
              <div data-ta-glare className="ta-glare-layer" />
              <SolutionLineArt id={sol.id} />
              <div className="ta-solution-top" style={{ position: "relative", zIndex: 2 }}>
                <div className="ta-solution-icon">
                  <IconGlyph name={sol.icon} className="w-4 h-4" />
                </div>
                <div
                  className={`ta-solution-sticker ${idx % 2 === 0 ? "ta-float-slow" : "ta-float-alt"}`}
                >
                  {sol.image ? (
                    <img src={sol.image} alt={sol.title} loading="lazy" />
                  ) : (
                    <IconGlyph name={sol.icon} color="#F26A1B" className="w-5 h-5" />
                  )}
                </div>
              </div>

              <div style={{ marginTop: 10, position: "relative", zIndex: 2 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#0F1B4D" }}>{sol.title}</div>
                <p style={{ fontSize: 12, color: "#64748B", margin: "4px 0 10px", lineHeight: 1.45 }}>
                  {sol.description}
                </p>
              </div>

              <span className="ta-solution-arrow">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* SECTION 4 — Pinned Horizontal Portfolio */}
      <section id="ta-portfolio" className="ta-portfolio">
        <div className="ta-portfolio-header">
          <div>
            <div className="ta-script" style={{ fontSize: 22, color: "#F26A1B" }}>
              {portfolioSection.scriptEyebrow}
            </div>
            <h2 className="ta-solutions-h2" style={{ margin: "2px 0 6px", textAlign: "left" }}>
              {portfolioSection.headlineBefore}{" "}
              <span className="ta-shimmer-text">{portfolioSection.headlineAccent}</span>
            </h2>
            <p style={{ fontSize: 14, color: "#475569", margin: 0 }}>{portfolioSection.subtext}</p>
          </div>

          <div className="ta-filter-pills">
            {portfolioSection.filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setActiveFilter(f)}
                className={`ta-filter-pill ${activeFilter === f ? "is-active" : ""}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="ta-portfolio-viewport">
          <div data-portfolio-track className="ta-portfolio-track">
            {filteredProjects.length ? (
              filteredProjects.map((project) => {
                const tags = (project.tags || "")
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
                  .slice(0, 3);
                const href = `/portfolio-items/${project.id}`;
                return (
                  <a
                    key={project.id}
                    href={href}
                    data-portfolio-card
                    data-cursor="portfolio"
                    className="ta-portfolio-card"
                  >
                    <div className="ta-portfolio-thumb">
                      <img
                        src={project.thumbnail_url || "/placeholder.svg"}
                        alt={project.title}
                        loading="lazy"
                      />
                      {project.category ? (
                        <span className="ta-portfolio-cat">
                          {project.category.split(",")[0]?.trim()}
                        </span>
                      ) : null}
                      {project.country ? (
                        <span className="ta-portfolio-country">{project.country}</span>
                      ) : null}
                    </div>

                    <div style={{ padding: "14px 4px 4px" }}>
                      <div style={{ fontSize: 16, fontWeight: 700, color: "#0F1B4D" }}>
                        {project.title}
                      </div>
                      <p
                        style={{
                          fontSize: 12.5,
                          color: "#64748B",
                          margin: "6px 0 14px",
                          lineHeight: 1.5,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {project.description || project.description_title || "Custom digital solution."}
                      </p>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 8,
                        }}
                      >
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                padding: "3px 9px",
                                borderRadius: 6,
                                background: "#F1F5F9",
                                color: "#475569",
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <span className="ta-solution-arrow">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </a>
                );
              })
            ) : (
              <div style={{ padding: "40px 24px", color: "#64748B", fontSize: 14 }}>
                No portfolio projects matched "{activeFilter}".
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 5 — Valuable Customers */}
      <CustomerShowcase
        badge={customers.badge}
        badgeAccent={customers.badgeAccent}
        subtext={customers.subtext}
        items={customerLogos ?? [...customers.row1, ...customers.row2]}
      />

      {/* SECTION 5B — Client Testimonials & Video Reviews */}
      <TestimonialsSection
        config={homeData.testimonialsSection}
        testimonials={testimonials}
        videos={reviewVideos}
      />
        </>
      )}

      {/* SECTION 6 — Exact Reference CTA Banner -> Footer */}
      <section id="ta-cta-band" className="ta-cta-band">
        {/* Top-left subtle lavender curved wave */}
        <svg className="ta-cta-wave-tl" viewBox="0 0 420 420" fill="none" aria-hidden="true">
          <path
            d="M-40 0 C 120 40, 260 150, 220 360 L -40 360 Z"
            fill="url(#taCtaWaveTl1)"
          />
          <path
            d="M-40 0 C 60 100, 150 220, 110 420 L -40 420 Z"
            fill="url(#taCtaWaveTl2)"
          />
          <defs>
            <linearGradient id="taCtaWaveTl1" x1="0" y1="0" x2="220" y2="360" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#DCE4F7" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#EEF2FA" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="taCtaWaveTl2" x1="0" y1="0" x2="140" y2="420" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#CBD7F2" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#F5F7FC" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        {/* Bottom-right warm orange layered waves + dot matrix */}
        <svg className="ta-cta-wave-br" viewBox="0 0 520 260" fill="none" aria-hidden="true">
          <path
            d="M80 260 C 200 175, 360 130, 520 85 L 520 260 Z"
            fill="url(#taCtaWaveBr1)"
          />
          <path
            d="M220 260 C 310 190, 420 155, 520 125 L 520 260 Z"
            fill="url(#taCtaWaveBr2)"
          />
          <defs>
            <linearGradient id="taCtaWaveBr1" x1="120" y1="260" x2="520" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFD8BA" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FF9642" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="taCtaWaveBr2" x1="250" y1="260" x2="520" y2="125" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF8A3D" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#F26A1B" stopOpacity="1" />
            </linearGradient>
          </defs>
        </svg>
        <div className="ta-cta-dots-br" aria-hidden="true" />

        {/* Dashed flight arc + 3D Orange Paper Plane */}
        <div className="ta-cta-flight-wrap" aria-hidden="true">
          <svg className="ta-cta-flight-arc" viewBox="0 0 280 220" fill="none">
            <path
              data-cta-flight-path
              d="M 10 205 C 145 190, 250 110, 225 22"
              stroke="#F26A1B"
              strokeOpacity="0.48"
              strokeWidth="2"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
          </svg>
          <img
            src="/client/hero/technoadviser-cta-plane.png"
            alt=""
            className="ta-cta-plane-img ta-float-alt"
            loading="lazy"
          />
        </div>

        <div className="ta-cta-grid-wrap">
          {/* Left: Transparent 3D Laptop on Glowing Pedestal */}
          <div className="ta-cta-visual-wrap" data-ta-tilt>
            <div className="ta-cta-pedestal-glow" aria-hidden="true" />
            <img
              src="/client/hero/technoadviser-cta-laptop.png"
              alt="TechnoAdviser IT Solutions"
              className="ta-cta-laptop-img ta-float-slow"
              loading="lazy"
            />
          </div>

          {/* Right: Frosted Glass Card with Floating Top Pill */}
          <div className="ta-cta-glass-card">
            <div className="ta-cta-top-pill">
              <span className="ta-cta-rocket-ico" aria-hidden="true">🚀</span>
              <span>Let&apos;s Build Something Great Together</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#0F1B4D]" />
            </div>

            <h2 className="ta-cta-headline">
              Start Your <span className="ta-cta-headline-accent">IT Journey</span>
              <br />
              with Us
            </h2>

            <p className="ta-cta-desc">{ctaBand.headline}</p>

            <div className="ta-cta-actions">
              <a
                href={ctaBand.primaryCta.href}
                data-magnetic
                className="ta-cta-btn-orange ta-cta-glow"
              >
                <Send className="w-4 h-4" />
                <span>{ctaBand.primaryCta.label}</span>
              </a>

              <a
                href={ctaBand.phoneHref}
                data-magnetic
                className="ta-cta-btn-phone"
              >
                <span className="ta-phone-wiggle">
                  <Phone className="w-4 h-4 text-[#0F1B4D]" />
                </span>
                <span>{ctaBand.phoneLabel}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="ta-footer">
        <div
          className="ta-container"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 32,
          }}
        >
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#FFFFFF" }}>{brand.name}</div>
            <p style={{ fontSize: 13, color: "#94A3B8", lineHeight: 1.65, marginTop: 10 }}>
              {footer.tagline}
            </p>
            <p style={{ fontSize: 13, color: "#F26A1B", fontWeight: 600, marginTop: 12 }}>
              {brand.phone} · {brand.email}
            </p>
          </div>

          {footer.columns.map((col) => (
            <div key={col.title}>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: "#FFFFFF", marginBottom: 12 }}>
                {col.title}
              </h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 }}>
                {col.links.map((lnk) => (
                  <li key={lnk.href}>
                    <a
                      href={lnk.href}
                      style={{ color: "#CBD5E1", textDecoration: "none", fontSize: 13 }}
                    >
                      {lnk.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          className="ta-container"
          style={{
            marginTop: 38,
            paddingTop: 20,
            borderTop: "1px solid rgba(255,255,255,0.1)",
            fontSize: 12,
            color: "#94A3B8",
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <span>{footer.copyright}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button
              type="button"
              onClick={() => setShowLogoAdmin(true)}
              style={{
                background: "transparent",
                border: "1px solid rgba(255,255,255,0.22)",
                color: "#CBD5E1",
                borderRadius: 999,
                padding: "4px 12px",
                fontSize: 11.5,
                cursor: "pointer",
              }}
            >
              Manage Customer Logos
            </button>
            <span>{brand.address}</span>
          </div>
        </div>
      </footer>

      {showLogoAdmin && (
        <CustomerLogosAdmin
          onClose={() => setShowLogoAdmin(false)}
          onUpdated={(nextItems) => setCustomerLogos(nextItems)}
        />
      )}

      {/* Floating Back-to-Top Rocket */}
      <button
        type="button"
        data-ta-back-top
        className="ta-back-top"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <Rocket className="w-5 h-5" />
      </button>

      {/* Floating Canvas Presenter + 3-Tab Contact Hub */}
      <Suspense fallback={null}>
        <TechnoGuide
          config={{
            ...TECHNO_GUIDE_CONFIG,
            enabled: technoGuide.enabled ?? TECHNO_GUIDE_CONFIG.enabled,
          }}
        />
      </Suspense>
    </div>
  );
}

export default App;
