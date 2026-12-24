import React, { useMemo } from "react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { SERVICES_LIST } from "./ServicesSection";
import { SOLUTIONS_LIST } from "./SolutionsSection";
import { PageBreadcrumb } from "./shared/PageBreadcrumb";
import { DetailHeroVideo } from "./shared/DetailHeroVideo";
import { StateNotice } from "./shared/StateNotice";

interface ServiceSolutionDetailSectionProps {
  kind: "service" | "solutions";
  slug: string;
}

function pickBgVideo(slug: string, title: string): string {
  const s = `${slug} ${title}`.toLowerCase();
  if (
    s.includes("mobile") ||
    s.includes("android") ||
    s.includes("ios") ||
    s.includes("flutter") ||
    s.includes("react-native") ||
    s.includes("app")
  ) {
    return "/videos/mobile_application.mp4";
  }
  if (
    s.includes("marketing") ||
    s.includes("seo") ||
    s.includes("social") ||
    s.includes("analytics") ||
    s.includes("scraping") ||
    s.includes("mapping")
  ) {
    return "/videos/digital_marketing.mp4";
  }
  return "/videos/web_development.mp4";
}

export const ServiceSolutionDetailSection: React.FC<ServiceSolutionDetailSectionProps> = ({
  kind,
  slug,
}) => {
  const list = kind === "service" ? SERVICES_LIST : SOLUTIONS_LIST;
  const parentLabel = kind === "service" ? "Services" : "Solutions";
  const parentHref = kind === "service" ? "/service" : "/solutions";

  const item = useMemo(() => {
    const clean = slug.replace(/^\/+|\/+$/g, "").toLowerCase();
    return (
      list.find((entry) => entry.href.toLowerCase().endsWith(`/${clean}`)) ||
      list.find((entry) => entry.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") === clean) ||
      null
    );
  }, [list, slug]);

  if (!item) {
    return (
      <section className="ta-detail-page">
        <StateNotice
          kind="not-found"
          badge="404 · Not Found"
          title={`${kind === "service" ? "Service" : "Solution"} not found`}
          message={`We could not find a ${kind === "service" ? "service" : "solution"} matching "${slug}". Explore our full catalog below.`}
          actions={[
            { label: `All ${parentLabel}`, href: parentHref },
            { label: "Back to Home", href: "/home", variant: "secondary" },
          ]}
          fullPage
        />
      </section>
    );
  }

  const related = useMemo(
    () => list.filter((entry) => entry.href !== item.href).slice(0, 6),
    [list, item.href]
  );

  const bgVideo = useMemo(() => pickBgVideo(slug, item.title), [slug, item.title]);
  const IconComp = item.icon;
  const titleWords = useMemo(() => item.title.split(/\s+/).filter(Boolean), [item.title]);

  return (
    <section id="ta-detail-page" className="ta-detail-page">
      {/* Full-Width Video Hero */}
      <div className="ta-detail-hero">
        <DetailHeroVideo src={bgVideo} poster="/client/hero/technoadviser-cta-laptop.png" />

        {/* Floating Accent Shapes */}
        <span className="ta-detail-orb ta-detail-orb-1 ta-float-slow" aria-hidden="true" />
        <span className="ta-detail-orb ta-detail-orb-2 ta-float-alt" aria-hidden="true" />
        <div className="ta-detail-hero-dots" aria-hidden="true" />

        <div className="ta-detail-hero-inner">
          <PageBreadcrumb
            variant="dark"
            items={[
              { label: "Home", href: "/home" },
              { label: parentLabel, href: parentHref },
              { label: item.title },
            ]}
          />

          <div className="ta-detail-hero-content">
            <div className="ta-detail-badge">
              <span className="ta-detail-badge-ico" style={{ background: item.tone }}>
                <IconComp className="w-4 h-4 text-white" />
              </span>
              <span>{kind === "service" ? "TechnoAdviser Service" : "Industry Solution"}</span>
            </div>

            <h1 className="ta-detail-title" aria-label={item.title}>
              {titleWords.map((word, idx) => (
                <span key={`${word}-${idx}`} className="ta-detail-word-mask">
                  <span data-detail-word className="ta-detail-word">
                    {word}
                  </span>
                </span>
              ))}
            </h1>

            <p className="ta-detail-desc ta-prose-70ch">{item.desc}</p>

            <div className="ta-detail-hero-actions">
              <a href="/contact-us" data-magnetic className="ta-btn-primary ta-cta-glow">
                <span>Request Free Quote</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a href={parentHref} className="ta-detail-btn-ghost">
                <ArrowLeft className="w-4 h-4" />
                <span>All {parentLabel}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Section: Sticky Side Panel (Large Icon Treatment) + 70ch Catalog Summary */}
      <div className="ta-detail-body">
        <div className="ta-detail-overview-grid">
          <aside className="ta-detail-sticky-panel" data-detail-reveal>
            <div
              className="ta-detail-large-icon"
              style={{
                background: `radial-gradient(circle at 30% 30%, #ffffff 0%, ${item.tone}16 100%)`,
                borderColor: `${item.tone}38`,
                color: item.tone,
              }}
            >
              <IconComp className="w-12 h-12" />
            </div>
            <div className="ta-detail-sticky-kicker">
              <Sparkles className="w-3.5 h-3.5 text-[#F26A1B]" />
              <span>{kind === "service" ? "Service Overview" : "Solution Overview"}</span>
            </div>
            <h2 className="ta-detail-sticky-title">{item.title}</h2>
            <a href="/contact-us" className="ta-btn-primary" style={{ marginTop: 14 }}>
              <span>Discuss Requirements</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </aside>

          <div className="ta-detail-overview-main" data-detail-reveal>
            <span className="ta-testi-badge">
              {kind === "service" ? "Core Offering" : "Vertical Solution"}
            </span>
            <h2 className="ta-detail-overview-h2">
              About <span className="ta-about-accent">{item.title}</span>
            </h2>
            <p className="ta-detail-overview-copy ta-prose-70ch">{item.desc}</p>
            <div className="ta-detail-overview-actions">
              <a href="/contact-us" className="ta-btn-primary ta-cta-glow">
                <span>Get Free Quote</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a href={parentHref} className="ta-btn-secondary">
                <ArrowLeft className="w-4 h-4" />
                <span>Browse All {parentLabel}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Related Offerings */}
        <div className="ta-detail-related">
          <div className="ta-detail-related-head">
            <h3>
              Related <span className="ta-about-accent">{parentLabel}</span>
            </h3>
            <a href={parentHref} className="ta-srv-viewall-link">
              View All {parentLabel} <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="ta-detail-rel-grid">
            {related.map((rel) => {
              const RelIcon = rel.icon;
              return (
                <a
                  key={rel.href}
                  href={rel.href}
                  data-detail-reveal
                  className="ta-detail-rel-card"
                >
                  <span className="ta-detail-rel-ico" style={{ color: rel.tone }}>
                    <RelIcon className="w-5 h-5" />
                  </span>
                  <div className="ta-detail-rel-body">
                    <div className="ta-detail-rel-title">{rel.title}</div>
                    <div className="ta-detail-rel-desc">{rel.desc}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#F26A1B] flex-shrink-0 ta-detail-rel-arrow" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
