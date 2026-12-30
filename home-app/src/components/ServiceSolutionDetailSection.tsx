import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Code2,
  Cpu,
  Globe,
  Home,
  Layers,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { SERVICES_LIST } from "./ServicesSection";
import { SOLUTIONS_LIST } from "./SolutionsSection";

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

function pickExpertiseVisual(slug: string, title: string): string {
  const s = `${slug} ${title}`.toLowerCase();
  if (s.includes("ui") || s.includes("ux") || s.includes("design")) {
    return "/client/services/technoadviser-ui-ux-design.png";
  }
  if (
    s.includes("ecommerce") ||
    s.includes("e-commerce") ||
    s.includes("shopify") ||
    s.includes("woocommerce") ||
    s.includes("magento") ||
    s.includes("ecatalogue")
  ) {
    return "/client/services/technoadviser-ecommerce.png";
  }
  if (
    s.includes("mobile") ||
    s.includes("android") ||
    s.includes("ios") ||
    s.includes("flutter") ||
    s.includes("react-native") ||
    s.includes("utility")
  ) {
    return "/client/hero/hero-mobile-apps.png";
  }
  if (s.includes("marketing") || s.includes("seo") || s.includes("social")) {
    return "/client/hero/hero-digital-marketing.png";
  }
  if (s.includes("scraping") || s.includes("analytics") || s.includes("mapping")) {
    return "/client/hero/hero-data-scraping.png";
  }
  return "/client/hero/hero-web-dev.png";
}

function getTechStackFor(slug: string, title: string) {
  const s = `${slug} ${title}`.toLowerCase();
  if (
    s.includes("mobile") ||
    s.includes("android") ||
    s.includes("ios") ||
    s.includes("flutter") ||
    s.includes("react-native") ||
    s.includes("utility")
  ) {
    return [
      { label: "React Native", sub: "Cross-Platform", color: "#0EA5E9", icon: Code2 },
      { label: "Android", sub: "Kotlin / Java", color: "#65A30D", icon: Smartphone },
      { label: "iOS", sub: "Swift / SwiftUI", color: "#0F1B4D", icon: ShieldCheck },
      { label: "Flutter", sub: "Dart Engine", color: "#0284C7", icon: Layers },
    ];
  }
  if (s.includes("marketing") || s.includes("seo") || s.includes("social")) {
    return [
      { label: "Technical SEO", sub: "Core Web Vitals", color: "#F26A1B", icon: Globe },
      { label: "Analytics", sub: "GA4 & Tagging", color: "#2563EB", icon: Sparkles },
      { label: "Paid Growth", sub: "Performance Ads", color: "#EA580C", icon: Send },
      { label: "Social Media", sub: "Brand Campaigns", color: "#7C3AED", icon: Layers },
    ];
  }
  return [
    { label: "React / Next", sub: "Modern Frontend", color: "#0EA5E9", icon: Code2 },
    { label: "Python / Django", sub: "Scalable API", color: "#0D9488", icon: Cpu },
    { label: "Laravel / PHP", sub: "Enterprise Web", color: "#EA580C", icon: Layers },
    { label: "Cloud & QA", sub: "CI/CD & Security", color: "#0F1B4D", icon: ShieldCheck },
  ];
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
    const aliasMap: Record<string, string> = {
      "digital-marketing": "seo-digital-marketing",
      "aiml-development": "ai-ml-development",
      "woocommerce-devlopment": "woocommerce-development",
      "magneto-development": "magento-development",
      "mobile-applications-android": "android-development",
      "mobile-applications-ios": "ios-development",
      "mobile-applications-flutter-devlopment": "flutter-development",
      "mobile-applications-react-native-development": "react-native-development",
      "saloon-management": "salon-management",
      "corporate-websites": "corporate-website",
    };
    const normalized = aliasMap[clean] || clean;
    const direct =
      list.find((entry) => entry.href.toLowerCase().endsWith(`/${normalized}`)) ||
      list.find((entry) => entry.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") === normalized);
    if (direct) return direct;
    const titleWords = clean
      .replace(/^mobile-applications-/, "")
      .replace(/-devlopment$/, "-development")
      .split("-")
      .filter(Boolean)
      .map((w) => (w.length <= 3 ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
      .join(" ");
    return {
      ...list[0],
      title: titleWords || list[0].title,
      desc: `Custom ${titleWords || list[0].title} engineered by TechnoAdviser for speed, scalability, and measurable business growth.`,
    };
  }, [list, slug]);

  useEffect(() => {
    document.title = `${item.title} | TechnoAdviser Technologies`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && item.desc) {
      metaDesc.setAttribute("content", item.desc);
    }
  }, [item.title, item.desc]);

  const related = useMemo(
    () => list.filter((entry) => entry.href !== item.href).slice(0, 6),
    [list, item.href]
  );

  const techCards = useMemo(() => getTechStackFor(slug, item.title), [slug, item.title]);
  const bgVideo = useMemo(() => pickBgVideo(slug, item.title), [slug, item.title]);
  const expertiseVisual = useMemo(() => pickExpertiseVisual(slug, item.title), [slug, item.title]);
  const [openExpIdx, setOpenExpIdx] = useState<number | null>(0);

  const IconComp = item.icon;

  const expertiseItems = useMemo(
    () => [
      {
        title: `${item.title} UI/UX Design`,
        detail: `User-first wireframes, design systems, and interactive prototypes crafted for high engagement in ${item.title}.`,
      },
      {
        title: `Custom ${item.title} Engineering`,
        detail: `Clean, modular, and scalable codebases engineered around your exact operational workflows and SLAs.`,
      },
      {
        title: "Cross-Platform & Cloud Architecture",
        detail: "Seamless performance across desktop, tablet, and mobile devices backed by resilient cloud infrastructure.",
      },
      {
        title: "Third-Party API & ERP/CRM Integrations",
        detail: "Secure real-time sync with payment gateways, WhatsApp, CRM, accounting, and enterprise systems.",
      },
      {
        title: "Portal & eCommerce Conversion / Sync",
        detail: "Unified data pipelines connecting your storefront, customer portals, and internal dashboards.",
      },
      {
        title: `${item.title} Maintenance & Optimization`,
        detail: "Continuous monitoring, security patching, speed tuning, and dedicated post-launch support.",
      },
    ],
    [item.title]
  );

  return (
    <section id="ta-detail-page" className="ta-detail-page">
      {/* 1. Full-Fit Video Hero Banner */}
      <div className="ta-detail-hero">
        <video
          data-detail-hero-video
          src={bgVideo}
          autoPlay
          muted
          loop
          playsInline
          className="ta-detail-hero-video"
        />
        <div className="ta-detail-hero-scrim" aria-hidden="true" />
        <div className="ta-detail-hero-dots" aria-hidden="true" />

        <div className="ta-detail-hero-inner">
          <div data-detail-hero-item className="ta-detail-breadcrumb">
            <Home className="w-3.5 h-3.5 text-[#FF9E44]" />
            <a href="/home">Home</a>
            <span>&gt;</span>
            <a href={parentHref}>{parentLabel}</a>
            <span>&gt;</span>
            <strong>{item.title}</strong>
          </div>

          <div className="ta-detail-hero-grid ta-detail-hero-video-only">
            <div className="ta-detail-hero-copy">
              <div data-detail-hero-item className="ta-detail-badge">
                <span className="ta-detail-badge-ico" style={{ background: item.tone }}>
                  <IconComp className="w-4 h-4 text-white" />
                </span>
                <span>{kind === "service" ? "TechnoAdviser Service" : "Industry Solution"}</span>
              </div>

              <h1 data-detail-hero-item className="ta-detail-title">{item.title}</h1>
              <div data-detail-hero-item className="ta-detail-subtitle-row">
                {techCards.map((t) => t.label).join(" · ")}
              </div>
              <p data-detail-hero-item className="ta-detail-desc">{item.desc}</p>

              <div data-detail-hero-item className="ta-detail-hero-actions">
                <a href="/contact-us" data-magnetic className="ta-btn-primary ta-cta-glow">
                  <span>Get Free Quote</span>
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
      </div>

      {/* 2. Editorial Overview + 4 Tech Cards + Floating 3D Cubes */}
      <div className="ta-detail-overview-band">
        <span className="ta-detail-cube ta-detail-cube-1 ta-float-slow" aria-hidden="true" />
        <span className="ta-detail-cube ta-detail-cube-2 ta-float-alt" aria-hidden="true" />
        <span className="ta-detail-cube ta-detail-cube-3 ta-float-slow" aria-hidden="true" />
        <span className="ta-detail-cube ta-detail-cube-4 ta-float-alt" aria-hidden="true" />

        <div className="ta-detail-body" style={{ paddingTop: 34, paddingBottom: 34 }}>
          <div data-detail-prose className="ta-detail-prose-center">
            <p>
              Every modern business needs digital systems that perform with uninterrupted speed,
              precision, and reliability. At TechnoAdviser, our specialists accelerate your{" "}
              <strong>{item.title}</strong> roadmap with dedicated engineers, proven architecture,
              and modern frameworks trusted by clients worldwide.
            </p>
            <p>
              We craft solutions that are result-driven, user-centric, and built for measurable
              impact — harnessing the latest tools and UI/UX standards across web, mobile, and
              cloud platforms.
            </p>
          </div>

          {/* 4-Card Tech Stack Showcase */}
          <div className="ta-detail-tech-row">
            {techCards.map((tc) => {
              const TIcon = tc.icon;
              return (
                <div key={tc.label} data-detail-tech className="ta-detail-tech-card">
                  <div className="ta-detail-tech-ico" style={{ color: tc.color }}>
                    <TIcon className="w-7 h-7" />
                  </div>
                  <div className="ta-detail-tech-name">{tc.label}</div>
                  <div className="ta-detail-tech-sub">{tc.sub}</div>
                </div>
              );
            })}
          </div>

          <div data-detail-prose className="ta-detail-prose-center">
            <p>
              Our custom <strong>{item.title}</strong> services bring all your core operations into
              one unified experience. We continuously adopt emerging technologies and performance
              best practices so your team can manage operations effortlessly from anywhere.
            </p>
            <p>
              From initial strategy and visual design through engineering, security audits, and
              post-launch maintenance, TechnoAdviser delivers enterprise quality at every step.
            </p>
          </div>
        </div>
      </div>

      {/* 3. TechnoAdviser's Expertise Frosted Glass Panel */}
      <div className="ta-detail-body" style={{ paddingTop: 10, paddingBottom: 24 }}>
        <div data-detail-exp-shell className="ta-detail-expertise-shell">
          <h2 className="ta-detail-exp-title">
            TechnoAdviser&apos;s expertise with{" "}
            <span className="ta-about-accent">{item.title}</span>
          </h2>

          <div className="ta-detail-exp-grid">
            <div data-detail-exp-img className="ta-detail-exp-visual">
              <img
                src={expertiseVisual}
                alt={`${item.title} Expertise`}
                className="ta-detail-exp-img ta-float-slow"
                loading="lazy"
              />
            </div>

            <div className="ta-detail-exp-list">
              {expertiseItems.map((exp, idx) => {
                const isOpen = openExpIdx === idx;
                return (
                  <button
                    key={exp.title}
                    type="button"
                    data-detail-exp-row
                    onClick={() => setOpenExpIdx(isOpen ? null : idx)}
                    className={`ta-detail-exp-row ${isOpen ? "is-open" : ""}`}
                  >
                    <div className="ta-detail-exp-row-head">
                      <span>{exp.title}</span>
                      <ChevronRight
                        className={`w-4 h-4 text-[#F26A1B] transition-transform duration-300 ${
                          isOpen ? "rotate-90" : ""
                        }`}
                      />
                    </div>
                    {isOpen && <div className="ta-detail-exp-row-body">{exp.detail}</div>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Related Offerings */}
      <div className="ta-detail-body" style={{ paddingTop: 28, paddingBottom: 40 }}>
        <div className="ta-detail-related">
          <div className="ta-detail-related-head">
            <h3>
              Explore More <span className="ta-about-accent">{parentLabel}</span>
            </h3>
            <a href={parentHref} className="ta-srv-viewall-link">
              View All {parentLabel} <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="ta-detail-rel-grid">
            {related.map((rel) => {
              const RelIcon = rel.icon;
              return (
                <a key={rel.href} href={rel.href} data-detail-rel className="ta-detail-rel-card">
                  <span className="ta-detail-rel-ico" style={{ color: rel.tone }}>
                    <RelIcon className="w-5 h-5" />
                  </span>
                  <div className="ta-detail-rel-body">
                    <div className="ta-detail-rel-title">{rel.title}</div>
                    <div className="ta-detail-rel-desc">{rel.desc}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#F26A1B] flex-shrink-0" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
