import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Images,
  Maximize2,
  Rocket,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import type { PortfolioProject } from "../types/home";
import { normalizeExternalUrl } from "../api/homeApi";
import { ImageWithFallback } from "./ImageWithFallback";
import { ShareButton } from "./ShareButton";

interface MobileAppDetailSectionProps {
  slug: string;
  projects: PortfolioProject[];
  onOpenInquiry?: (defaultService?: string) => void;
}

function getSlug(p: PortfolioProject): string {
  if (p.slug && p.slug.trim()) return p.slug.trim().toLowerCase();
  return (
    p.title
      .toLowerCase()
      .replace(/[0-9]+/g, " ")
      .replace(/[^a-z]+/g, "-")
      .replace(/^-+|-+$/g, "") || String(p.id)
  );
}

function parseGalleryImages(
  raw: PortfolioProject["gallery_images"],
  fallbackThumb?: string | null
): string[] {
  const list: string[] = [];
  const pushUnique = (u?: string | null) => {
    if (!u || typeof u !== "string") return;
    const clean = u.trim();
    if (!clean) return;
    const normalized = clean.startsWith("/uploads/images/")
      ? clean.replace("/uploads/images/", "/api/uploads/images/")
      : clean;
    if (!list.includes(normalized)) list.push(normalized);
  };

  pushUnique(fallbackThumb);

  if (Array.isArray(raw)) {
    raw.forEach((item) => pushUnique(item));
  } else if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((item) => pushUnique(String(item)));
      }
    } catch {
      raw.split(/[\n,]/).forEach((item) => pushUnique(item));
    }
  }

  if (list.length === 0) {
    list.push("/api/uploads/images/mobile-app-demo-screen.jpg");
  }
  return list;
}

export const MobileAppDetailSection: React.FC<MobileAppDetailSectionProps> = ({
  slug,
  projects,
  onOpenInquiry,
}) => {
  const mobileApps = useMemo(
    () => projects.filter((p) => (p.project_type || "website").toLowerCase() === "mobile_app"),
    [projects]
  );

  const app = useMemo(() => {
    const clean = slug.replace(/^\/+|\/+$/g, "").toLowerCase();
    const cleanNoApp = clean.replace(/^app-/, "");
    const pool = mobileApps.length > 0 ? mobileApps : projects;
    return (
      pool.find((p) => String(p.id) === clean || String(p.id) === cleanNoApp) ||
      pool.find((p) => getSlug(p) === clean || getSlug(p) === cleanNoApp) ||
      pool.find(
        (p) =>
          p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") === clean ||
          p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") === cleanNoApp
      ) ||
      pool[0]
    );
  }, [mobileApps, projects, slug]);

  const screens = useMemo(
    () => (app ? parseGalleryImages(app.gallery_images, app.thumbnail_url) : []),
    [app]
  );

  const [activeSlide, setActiveSlide] = useState(0);
  const [phonePaused, setPhonePaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveSlide(0);
  }, [app?.id]);

  useEffect(() => {
    if (screens.length <= 1 || phonePaused || lightboxOpen) return;

    const timer = window.setInterval(() => {
      setActiveSlide((s) => (s + 1) % screens.length);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [screens.length, phonePaused, lightboxOpen]);

  useEffect(() => {
    if (!app) return;
    document.title = `${app.title} — Mobile Application | TechnoAdviser`;
  }, [app]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") setActiveSlide((s) => (s - 1 + screens.length) % screens.length);
      if (e.key === "ArrowRight") setActiveSlide((s) => (s + 1) % screens.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, screens.length]);

  const techList = useMemo(() => {
    const raw = app?.tech_stack || app?.tags || "";
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [app]);

  const featureList = useMemo(() => {
    const raw = app?.features || "";
    const parsed = raw
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    return parsed.length > 0
      ? parsed
      : [
          "Intuitive Mobile-First UI/UX",
          "Real-Time Push Notifications & Live Updates",
          "Fast, Secure REST & Real-Time API Integration",
          "Cross-Platform iOS & Android Performance",
        ];
  }, [app]);

  const related = useMemo(() => {
    if (!app) return [];
    const pool = mobileApps.length > 1 ? mobileApps : projects;
    return pool.filter((p) => p.id !== app.id).slice(0, 4);
  }, [mobileApps, projects, app]);

  if (!app) {
    return (
      <section className="ta-detail-page">
        <div className="ta-detail-body" style={{ textAlign: "center", padding: "80px 24px" }}>
          <h2>Mobile Application not found</h2>
          <a href="/#ta-mobile-apps" className="ta-btn-primary" style={{ marginTop: 18 }}>
            Back to Mobile Apps
          </a>
        </div>
      </section>
    );
  }

  const capabilities = [
    {
      icon: Sparkles,
      title: "Mobile-First UX",
      desc: "Clean, thumb-friendly navigation, fluid transitions, and responsive layouts tailored for modern smartphones.",
    },
    {
      icon: BellRing,
      title: "Real-Time Engagement",
      desc: "Instant push notifications, live status tracking, and seamless background synchronization.",
    },
    {
      icon: ShieldCheck,
      title: "Secure & Scalable APIs",
      desc: "Token-based authentication, encrypted data exchange, and resilient cloud backend architecture.",
    },
    {
      icon: Rocket,
      title: "Store-Ready Delivery",
      desc: "Optimized app binary, crash-free QA testing, and smooth App Store & Google Play deployment.",
    },
  ];

  return (
    <section id="ta-mobile-app-detail" className="ta-detail-page ta-mapp-detail-page">
      <div className="ta-detail-body ta-mapp-detail-container">
        {/* HERO */}
        <div className="ta-mapp-detail-hero">
          <div className="ta-work-detail-info">
            <div className="ta-mapp-header-panel">
              <div className="ta-mapp-header-glow" aria-hidden="true" />
              <span className="ta-mapp-header-prefix">App</span>
              <h1 className="ta-mapp-detail-h1">{app.title}</h1>
              {app.description_title && (
                <p className="ta-mapp-detail-tagline">{app.description_title}</p>
              )}
            </div>

            <div className="ta-mapp-desc-card">
              <p className="ta-mapp-detail-desc">
                {app.description ||
                  "Custom-engineered mobile application designed and delivered by TechnoAdviser Technologies."}
              </p>
            </div>

            {techList.length > 0 && (
              <div className="ta-mapp-tech-pills">
                {techList.map((t) => (
                  <span key={t} className="ta-mapp-tech-pill">
                    <span className="ta-mapp-tech-dot" aria-hidden="true" />
                    <span>{t}</span>
                  </span>
                ))}
              </div>
            )}

            <div className="ta-mapp-meta-cards">
              <div className="ta-mapp-meta-card">
                <span className="ta-mapp-meta-label">Platforms</span>
                <strong className="ta-mapp-meta-val">iOS &amp; Android</strong>
              </div>
              <div className="ta-mapp-meta-card">
                <span className="ta-mapp-meta-label">Category</span>
                <strong className="ta-mapp-meta-val">{app.category || "Mobile App"}</strong>
              </div>
              {app.country && (
                <div className="ta-mapp-meta-card">
                  <span className="ta-mapp-meta-label">Region</span>
                  <strong className="ta-mapp-meta-val">{app.country}</strong>
                </div>
              )}
              {app.project_date && (
                <div className="ta-mapp-meta-card">
                  <span className="ta-mapp-meta-label">Timeline</span>
                  <strong className="ta-mapp-meta-val">{app.project_date}</strong>
                </div>
              )}
            </div>

            <div className="ta-mapp-highlights-box">
              <div className="ta-mapp-highlights-title">Key Highlights</div>
              <ul className="ta-detail-highlights" style={{ margin: 0 }}>
                {featureList.map((feat, idx) => (
                  <li key={idx}>
                    <CheckCircle2 className="w-4 h-4 text-[#F26A1B] flex-shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="ta-mapp-hero-actions">
              {app.project_url && (
                <a
                  href={normalizeExternalUrl(app.project_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ta-btn-primary ta-cta-glow"
                >
                  <span>View App / Store</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <button
                type="button"
                className="ta-btn-primary ta-cta-glow"
                onClick={() => onOpenInquiry?.(`Mobile App — ${app.title}`)}
              >
                <span>Build Similar App</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <ShareButton title={`${app.title} — Mobile Application | TechnoAdviser`} />
            </div>
          </div>

          {/* Interactive Phone Frame Showcase */}
          <div className="ta-mapp-detail-mockup-col">
            <div className="ta-mapp-detail-glow" aria-hidden="true" />
            <div className="ta-mapp-detail-phone-wrap">
              {screens.length > 1 && (
                <button
                  type="button"
                  className="ta-mapps-nav-btn ta-mapps-nav-btn--prev"
                  aria-label="Previous screen"
                  onClick={() => setActiveSlide((s) => (s - 1 + screens.length) % screens.length)}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <div
                className="ta-mapps-phone ta-mapps-phone--detail"
                onMouseEnter={() => setPhonePaused(true)}
                onMouseLeave={() => setPhonePaused(false)}
              >
                <div className="ta-mapps-phone-bezel">
                  <div className="ta-mapps-phone-notch" aria-hidden="true">
                    <span className="ta-mapps-phone-speaker" />
                    <span className="ta-mapps-phone-cam" />
                  </div>
                  <div
                    className="ta-mapps-phone-screen"
                    style={{ cursor: "zoom-in" }}
                    onClick={() => setLightboxOpen(true)}
                  >
                    <ImageWithFallback
                      src={screens[activeSlide]}
                      alt={`${app.title} screen ${activeSlide + 1}`}
                    />
                  </div>
                  <div className="ta-mapps-phone-homebar" aria-hidden="true" />
                </div>
                <button
                  type="button"
                  className="ta-mapp-expand-btn"
                  aria-label="Expand screenshot"
                  onClick={() => setLightboxOpen(true)}
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {screens.length > 1 && (
                <button
                  type="button"
                  className="ta-mapps-nav-btn ta-mapps-nav-btn--next"
                  aria-label="Next screen"
                  onClick={() => setActiveSlide((s) => (s + 1) % screens.length)}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {screens.length > 1 && (
              <div className="ta-mapp-thumb-strip">
                {screens.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    className={`ta-mapp-thumb-btn ${idx === activeSlide ? "is-active" : ""}`}
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`View screen ${idx + 1}`}
                  >
                    <ImageWithFallback src={src} alt={`${app.title} thumb ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CORE CAPABILITIES */}
        <div className="ta-mapp-section-block">
          <div className="ta-mapp-section-head">
            <span className="ta-mapp-section-eyebrow">Engineering &amp; Experience</span>
            <h2 className="ta-mapp-section-title">Built for Speed, Usability &amp; Scale</h2>
          </div>

          <div className="ta-mapp-cap-grid">
            {capabilities.map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="ta-mapp-cap-card">
                  <div className="ta-mapp-cap-icon">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3>{cap.title}</h3>
                  <p>{cap.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ALL APP SCREENS GALLERY (Auto-Scrolling Marquee) */}
        {screens.length > 0 && (() => {
          const isSingle = screens.length <= 1;
          const repeatPerHalf = isSingle ? 1 : Math.max(1, Math.ceil(10 / screens.length));
          const oneHalf = isSingle
            ? screens
            : Array.from({ length: repeatPerHalf }, () => screens).reduce<string[]>(
                (acc, arr) => acc.concat(arr),
                []
              );
          const trackItems = isSingle ? oneHalf : [...oneHalf, ...oneHalf];
          return (
            <div className="ta-mapp-section-block">
              <div className="ta-mapp-section-head" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Images className="w-5 h-5 text-[#F26A1B]" />
                <h2 className="ta-mapp-section-title" style={{ margin: 0 }}>
                  App Screens &amp; UI Showcase
                </h2>
              </div>

              <div className="ta-mapp-screens-marquee">
                <div
                  className={`ta-mapp-screens-track ${isSingle ? "is-static" : ""}`}
                  style={
                    !isSingle
                      ? ({ "--ta-screen-duration": `${Math.max(24, oneHalf.length * 3.2)}s` } as React.CSSProperties)
                      : undefined
                  }
                >
                  {trackItems.map((src, idx) => {
                    const realIdx = idx % screens.length;
                    return (
                      <button
                        key={`grid-${realIdx}-${idx}`}
                        type="button"
                        className="ta-mapp-screen-card ta-mapp-screen-card--marquee"
                        onClick={() => {
                          setActiveSlide(realIdx);
                          setLightboxOpen(true);
                        }}
                      >
                        <div className="ta-mapp-screen-card-frame">
                          <ImageWithFallback
                            src={src}
                            alt={`${app.title} UI Screen ${realIdx + 1}`}
                            loading="lazy"
                          />
                        </div>
                        <span className="ta-mapp-screen-label">Screen {realIdx + 1}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {/* TECHNOLOGY & CTA BANNER */}
        <div className="ta-mapp-cta-banner">
          <div className="ta-mapp-cta-text">
            <div className="ta-mapp-cta-badge">
              <Cpu className="w-4 h-4" />
              <span>Custom Mobile App Development</span>
            </div>
            <h2>Want to build a mobile app like {app.title}?</h2>
            <p>
              Our Android, iOS, Flutter, and React Native engineers design and launch high-performing
              mobile products tailored to your business workflow.
            </p>
          </div>
          <button
            type="button"
            className="ta-btn-primary ta-cta-glow"
            onClick={() => onOpenInquiry?.(`Mobile App — ${app.title}`)}
          >
            <span>Request Free Consultation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* MORE MOBILE APPLICATIONS */}
        {related.length > 0 && (
          <div className="ta-mapp-section-block">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 22,
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <h2 className="ta-mapp-section-title" style={{ margin: 0 }}>
                More Mobile Applications
              </h2>
              <a
                href="/#ta-mobile-apps"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  color: "#F26A1B",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>All Mobile Apps</span>
              </a>
            </div>

            <div className="ta-mapp-related-grid">
              {related.map((item) => {
                const relSlug = getSlug(item);
                const relHref = `/mobile-apps/${relSlug.startsWith("app-") ? relSlug : `app-${relSlug}`}`;
                return (
                <a
                  key={item.id}
                  href={relHref}
                  className="ta-mapp-related-card"
                >
                  <div className="ta-mapp-related-thumb">
                    <ImageWithFallback
                      src={item.thumbnail_url || "/api/uploads/images/mobile-app-demo-screen.jpg"}
                      alt={item.title}
                      loading="lazy"
                    />
                  </div>
                  <div style={{ padding: "14px 16px" }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#F26A1B" }}>
                      {item.category || "Mobile App"}
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#0F1B4D", marginTop: 4 }}>
                      {item.title}
                    </div>
                  </div>
                </a>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="ta-mapp-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            className="ta-mapp-lightbox-close"
            aria-label="Close preview"
            onClick={() => setLightboxOpen(false)}
          >
            <X className="w-6 h-6" />
          </button>

          {screens.length > 1 && (
            <button
              type="button"
              className="ta-mapp-lightbox-nav ta-mapp-lightbox-nav--prev"
              aria-label="Previous screen"
              onClick={(e) => {
                e.stopPropagation();
                setActiveSlide((s) => (s - 1 + screens.length) % screens.length);
              }}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <div className="ta-mapp-lightbox-stage" onClick={(e) => e.stopPropagation()}>
            <img src={screens[activeSlide]} alt={`${app.title} screen ${activeSlide + 1}`} />
          </div>

          {screens.length > 1 && (
            <button
              type="button"
              className="ta-mapp-lightbox-nav ta-mapp-lightbox-nav--next"
              aria-label="Next screen"
              onClick={(e) => {
                e.stopPropagation();
                setActiveSlide((s) => (s + 1) % screens.length);
              }}
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </section>
  );
};
