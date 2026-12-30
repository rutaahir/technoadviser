import React, { useMemo } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Home, Layers } from "lucide-react";
import type { PortfolioProject } from "../types/home";
import { ShareButton } from "./ShareButton";

interface WorkDetailSectionProps {
  slug: string;
  projects: PortfolioProject[];
}

export const WorkDetailSection: React.FC<WorkDetailSectionProps> = ({ slug, projects }) => {
  const project = useMemo(() => {
    const clean = slug.replace(/^\/+|\/+$/g, "").toLowerCase();
    return (
      projects.find((p) => String(p.id) === clean) ||
      projects.find(
        (p) => p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") === clean
      ) ||
      projects[0]
    );
  }, [projects, slug]);

  const techList = useMemo(() => {
    const raw = project?.tech_stack || project?.tags || "";
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [project]);

  const related = useMemo(() => {
    if (!project) return [];
    return projects.filter((p) => p.id !== project.id).slice(0, 3);
  }, [projects, project]);

  if (!project) {
    return (
      <section className="ta-detail-page">
        <div className="ta-detail-body" style={{ textAlign: "center", padding: "80px 24px" }}>
          <h2>Project not found</h2>
          <a href="/work" className="ta-btn-primary" style={{ marginTop: 18 }}>
            Back to Portfolio
          </a>
        </div>
      </section>
    );
  }

  return (
    <section id="ta-work-detail" className="ta-detail-page">
      <div className="ta-detail-body" style={{ paddingTop: 36 }}>
        <div className="ta-work-breadcrumb" style={{ marginBottom: 18 }}>
          <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
          <a href="/home">Home</a>
          <span>&gt;</span>
          <a href="/work">Our Work</a>
          <span>&gt;</span>
          <strong>{project.title}</strong>
        </div>

        <div className="ta-work-detail-hero">
          <div className="ta-work-detail-info">
            <span className="ta-testi-badge">
              <Layers className="w-3.5 h-3.5 text-[#F26A1B]" />
              {project.category}
            </span>
            <h1>{project.title}</h1>
            <p className="ta-work-detail-desc">
              {project.description ||
                "Custom-engineered digital solution designed and delivered by TechnoAdviser Technologies."}
            </p>

            {techList.length > 0 && (
              <div className="ta-work-detail-tags">
                {techList.map((t) => (
                  <span key={t} className="ta-tag-pill">
                    {t}
                  </span>
                ))}
              </div>
            )}

            <ul className="ta-detail-highlights" style={{ marginTop: 18 }}>
              <li>
                <CheckCircle2 className="w-4 h-4 text-[#F26A1B] flex-shrink-0" />
                <span>Responsive UI/UX &amp; Performance-Optimized Architecture</span>
              </li>
              <li>
                <CheckCircle2 className="w-4 h-4 text-[#F26A1B] flex-shrink-0" />
                <span>End-to-End QA, Security Hardening &amp; Production Deployment</span>
              </li>
            </ul>

            <div className="ta-detail-hero-actions" style={{ marginTop: 24 }}>
              {project.project_url && (
                <a
                  href={project.project_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ta-btn-primary ta-cta-glow"
                >
                  <span>Visit Live Project</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <a href="/contact-us" className="ta-btn-primary">
                <span>Build Something Similar</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a href="/work" className="ta-btn-secondary">
                <ArrowLeft className="w-4 h-4" />
                <span>All Projects</span>
              </a>
              <ShareButton title={project.title} description={project.description || ""} />
            </div>
          </div>

          <div className="ta-work-detail-preview">
            <div className="ta-browser-chrome">
              <span className="ta-browser-dot" style={{ background: "#FF5F56" }} />
              <span className="ta-browser-dot" style={{ background: "#FFBD2E" }} />
              <span className="ta-browser-dot" style={{ background: "#27C93F" }} />
              <span className="ta-browser-url">{project.title}</span>
            </div>
            <div className="ta-work-detail-img-wrap">
              <img
                src={project.thumbnail_url || "/client/hero/technoadviser-cta-laptop.png"}
                alt={project.title}
                loading="lazy"
              />
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="ta-detail-related" style={{ marginTop: 48 }}>
            <div className="ta-detail-related-head">
              <h3>
                More <span className="ta-about-accent">Projects</span>
              </h3>
              <a href="/work" className="ta-srv-viewall-link">
                View Full Portfolio <ArrowRight className="w-4 h-4" />
              </a>
            </div>
            <div className="ta-work-detail-rel-grid">
              {related.map((rel) => (
                <a key={rel.id} href={`/work/${rel.id}`} className="ta-work-detail-rel-card">
                  <div className="ta-work-detail-rel-img">
                    <img
                      src={rel.thumbnail_url || "/client/hero/technoadviser-cta-laptop.png"}
                      alt={rel.title}
                      loading="lazy"
                    />
                  </div>
                  <div className="ta-work-detail-rel-meta">
                    <span className="ta-work-detail-rel-cat">{rel.category}</span>
                    <h4>{rel.title}</h4>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
