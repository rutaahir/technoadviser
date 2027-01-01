import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { PortfolioProject } from "../types/home";
import { normalizeExternalUrl } from "../api/homeApi";
import { ImageWithFallback } from "./ImageWithFallback";
import { ShareButton } from "./ShareButton";

interface WorkDetailSectionProps {
  slug: string;
  projects: PortfolioProject[];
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

function parseGallery(raw: PortfolioProject["gallery_images"], fallbackThumb?: string | null): string[] {
  const list: string[] = [];
  const pushUnique = (u?: string | null) => {
    if (!u || typeof u !== "string") return;
    const clean = u.trim();
    if (!clean) return;
    const norm = clean.startsWith("/uploads/images/")
      ? clean.replace("/uploads/images/", "/api/uploads/images/")
      : clean;
    if (!list.includes(norm)) list.push(norm);
  };

  if (Array.isArray(raw)) {
    raw.forEach((x) => pushUnique(x));
  } else if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) parsed.forEach((x) => pushUnique(String(x)));
    } catch {
      raw.split(/[\n,]/).forEach((x) => pushUnique(x));
    }
  }

  pushUnique(fallbackThumb);
  return list;
}

export const WorkDetailSection: React.FC<WorkDetailSectionProps> = ({ slug, projects }) => {
  const project = useMemo(() => {
    const clean = slug.replace(/^\/+|\/+$/g, "").toLowerCase();
    return (
      projects.find((p) => String(p.id) === clean) ||
      projects.find((p) => getSlug(p) === clean) ||
      projects.find((p) => p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") === clean) ||
      projects[0]
    );
  }, [projects, slug]);

  const gallery = useMemo(
    () => (project ? parseGallery(project.gallery_images, project.thumbnail_url) : []),
    [project]
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    setActiveIdx(0);
    setLightboxIdx(null);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    document.title = `${project.title} — Portfolio | TechnoAdviser`;
  }, [project]);

  useEffect(() => {
    if (gallery.length <= 1 || lightboxIdx !== null) return;
    const timer = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % gallery.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [gallery.length, lightboxIdx]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i === null ? 0 : (i - 1 + gallery.length) % gallery.length));
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % gallery.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, gallery.length]);

  const techList = useMemo(() => {
    const raw = project?.tech_stack || "";
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [project]);

  const featureList = useMemo(() => {
    const raw = project?.features || "";
    return raw
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }, [project]);

  if (!project) {
    return (
      <section className="ta-wd-page">
        <div className="ta-wd-container" style={{ textAlign: "center", padding: "80px 24px" }}>
          <h2>Project not found</h2>
          <a href="/work" className="ta-wd-back-btn" style={{ marginTop: 18 }}>
            <ArrowLeft className="w-4 h-4" />
            <span>Back to portfolio</span>
          </a>
        </div>
      </section>
    );
  }

  const firstCat = project.category?.split(",")[0]?.trim() || "Portfolio";
  const thumb = project.thumbnail_url || gallery[0] || "";
  const externalProjectUrl = normalizeExternalUrl(project.project_url);
  const cleanUrlLabel = (project.project_url || "").replace(/^https?:\/\//i, "").replace(/\/+$/, "");

  // Build 3 visible slides centered on activeIdx when >= 3 images, otherwise show available
  const visibleSlides = useMemo(() => {
    if (gallery.length === 0) return [];
    if (gallery.length <= 2) return gallery.map((src, i) => ({ src, idx: i, isCenter: i === 0 }));
    const prev = (activeIdx - 1 + gallery.length) % gallery.length;
    const next = (activeIdx + 1) % gallery.length;
    return [
      { src: gallery[prev], idx: prev, isCenter: false },
      { src: gallery[activeIdx], idx: activeIdx, isCenter: true },
      { src: gallery[next], idx: next, isCenter: false },
    ];
  }, [gallery, activeIdx]);

  return (
    <section id="ta-work-detail" className="ta-wd-page">
      {/* Top Grid-Line Hero Header */}
      <div className="ta-wd-hero">
        <div className="ta-wd-hero-inner">
          <div className="ta-wd-breadcrumb">
            <a href="/home">Home</a>
            <span>&gt;</span>
            <a href="/work">Portfolio</a>
            <span>&gt;</span>
            <strong>{project.title}</strong>
          </div>
          <h1 className="ta-wd-title">{project.title}</h1>
          <div className="ta-wd-cat-wrap">
            <span className="ta-wd-cat-label">{firstCat}</span>
            <span className="ta-wd-cat-bars" aria-hidden="true">
              <span />
              <span />
            </span>
          </div>
        </div>
      </div>

      <div className="ta-wd-container">
        {/* Back to portfolio */}
        <div className="ta-wd-top-actions">
          <a href="/work" className="ta-wd-back-btn">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to portfolio</span>
          </a>
          <ShareButton title={`${project.title} | TechnoAdviser`} description={project.description || ""} />
        </div>

        {/* 3-Card Gallery Slider Box */}
        {gallery.length > 0 && (
          <div className="ta-wd-slider-box">
            <div className="ta-wd-slider-stage">
              {gallery.length > 1 && (
                <button
                  type="button"
                  className="ta-wd-arrow ta-wd-arrow--prev"
                  aria-label="Previous image"
                  onClick={() => setActiveIdx((i) => (i - 1 + gallery.length) % gallery.length)}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}

              <div className="ta-wd-slides-row">
                {visibleSlides.map((slide, pos) => (
                  <button
                    key={`${slide.idx}-${pos}`}
                    type="button"
                    className={`ta-wd-slide-card ${slide.isCenter ? "is-center" : ""}`}
                    onClick={() => setLightboxIdx(slide.idx)}
                    aria-label={`View ${project.title} screenshot ${slide.idx + 1}`}
                  >
                    <ImageWithFallback src={slide.src} alt={`${project.title} view ${slide.idx + 1}`} />
                  </button>
                ))}
              </div>

              {gallery.length > 1 && (
                <button
                  type="button"
                  className="ta-wd-arrow ta-wd-arrow--next"
                  aria-label="Next image"
                  onClick={() => setActiveIdx((i) => (i + 1) % gallery.length)}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="ta-wd-dots">
                {gallery.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    className={`ta-wd-dot ${idx === activeIdx ? "is-active" : ""}`}
                    onClick={() => setActiveIdx(idx)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2-Column Main Content + Project Details */}
        <div className="ta-wd-main-grid">
          {/* Left Column: Description & Value Message */}
          <div className="ta-wd-left-card">
            <h2 className="ta-wd-orange-h2">{project.description_title || project.title}</h2>
            <div className="ta-wd-prose">
              {project.description ||
                "Custom-engineered digital solution designed and delivered by TechnoAdviser Technologies."}
            </div>

            {(project.message || project.message_title) && (
              <div className="ta-wd-message-block">
                <h3 className="ta-wd-orange-h2" style={{ fontSize: "1.25rem", marginTop: 28 }}>
                  {project.message_title || "Adding values to our business presentation"}
                </h3>
                <div className="ta-wd-prose">{project.message}</div>
              </div>
            )}
          </div>

          {/* Right Column: Project Details */}
          <aside className="ta-wd-right-card">
            <h2 className="ta-wd-orange-h2" style={{ marginBottom: 14 }}>
              Project Details
            </h2>

            {thumb && (
              <div className="ta-wd-detail-thumb">
                <ImageWithFallback src={thumb} alt={project.title} />
              </div>
            )}

            <div className="ta-wd-meta-stack">
              {project.project_date && (
                <div className="ta-wd-meta-item">
                  <span className="ta-wd-meta-lbl">DATE</span>
                  <span className="ta-wd-meta-val">{project.project_date}</span>
                </div>
              )}

              {project.client_name && (
                <div className="ta-wd-meta-item">
                  <span className="ta-wd-meta-lbl">CLIENT</span>
                  <span className="ta-wd-meta-val">{project.client_name}</span>
                </div>
              )}

              {project.category && (
                <div className="ta-wd-meta-item">
                  <span className="ta-wd-meta-lbl">CATEGORY</span>
                  <span className="ta-wd-meta-val">{project.category}</span>
                </div>
              )}

              {externalProjectUrl && (
                <div className="ta-wd-meta-item">
                  <span className="ta-wd-meta-lbl">WEBSITE URL</span>
                  <a
                    href={externalProjectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ta-wd-meta-link"
                  >
                    {cleanUrlLabel || externalProjectUrl}
                  </a>
                </div>
              )}

              {project.tags && (
                <div className="ta-wd-meta-item">
                  <span className="ta-wd-meta-lbl">PROJECT TAGS</span>
                  <span className="ta-wd-meta-val">{project.tags}</span>
                </div>
              )}

              {techList.length > 0 && (
                <div className="ta-wd-meta-item">
                  <span className="ta-wd-meta-lbl">TECH STACK</span>
                  <div className="ta-wd-tech-row">
                    {techList.map((t) => (
                      <span key={t} className="ta-wd-tech-badge">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {project.country && (
                <div className="ta-wd-meta-item">
                  <span className="ta-wd-meta-lbl">COUNTRY</span>
                  <span className="ta-wd-meta-val">{project.country}</span>
                </div>
              )}

              {featureList.length > 0 && (
                <div className="ta-wd-meta-item">
                  <span className="ta-wd-meta-lbl">FEATURES / SERVICES</span>
                  <ul className="ta-wd-feat-list">
                    {featureList.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIdx !== null && gallery[lightboxIdx] && (
        <div className="ta-mapp-lightbox" role="dialog" aria-modal="true" onClick={() => setLightboxIdx(null)}>
          <button
            type="button"
            className="ta-mapp-lightbox-close"
            aria-label="Close"
            onClick={() => setLightboxIdx(null)}
          >
            <X className="w-6 h-6" />
          </button>
          {gallery.length > 1 && (
            <button
              type="button"
              className="ta-mapp-lightbox-nav ta-mapp-lightbox-nav--prev"
              aria-label="Previous"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((i) => (i === null ? 0 : (i - 1 + gallery.length) % gallery.length));
              }}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}
          <div className="ta-mapp-lightbox-stage" onClick={(e) => e.stopPropagation()}>
            <img src={gallery[lightboxIdx]} alt={`${project.title} full view`} />
          </div>
          {gallery.length > 1 && (
            <button
              type="button"
              className="ta-mapp-lightbox-nav ta-mapp-lightbox-nav--next"
              aria-label="Next"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((i) => (i === null ? 0 : (i + 1) % gallery.length));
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
