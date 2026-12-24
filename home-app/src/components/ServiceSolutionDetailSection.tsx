import React, { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Home,
  Layers,
  Pause,
  Play,
  Rocket,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { SERVICES_LIST } from "./ServicesSection";
import { SOLUTIONS_LIST } from "./SolutionsSection";

interface ServiceSolutionDetailSectionProps {
  kind: "service" | "solutions";
  slug: string;
}

function pickBgVideo(kind: "service" | "solutions", slug: string, title: string): string {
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
  if (kind === "service" || kind === "solutions") {
    return "/videos/web_development.mp4";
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
      list[0]
    );
  }, [list, slug]);

  const related = useMemo(
    () => list.filter((entry) => entry.href !== item.href).slice(0, 6),
    [list, item.href]
  );

  const bgVideo = useMemo(() => pickBgVideo(kind, slug, item.title), [kind, slug, item.title]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);

  const IconComp = item.icon;

  const capabilities = [
    {
      icon: Zap,
      title: "High-Performance Architecture",
      desc: `Engineered for speed, reliability, and seamless scalability across your ${item.title.toLowerCase()} workflows.`,
    },
    {
      icon: ShieldCheck,
      title: "Enterprise-Grade Security",
      desc: "Role-based access control, encrypted API communication, and hardened cloud deployment.",
    },
    {
      icon: Layers,
      title: "Custom Integrations & APIs",
      desc: "Connect effortlessly with your ERP, CRM, payment gateways, WhatsApp, and third-party tools.",
    },
    {
      icon: Sparkles,
      title: "Intuitive Modern Experience",
      desc: "Responsive, user-friendly interfaces crafted to maximize adoption and measurable ROI.",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Discovery & Strategy",
      desc: "Deep-dive into your goals, workflows, and technical requirements to map a clear blueprint.",
    },
    {
      num: "02",
      title: "UI/UX & Architecture",
      desc: "Interactive wireframes, visual design system, and scalable database/API design.",
    },
    {
      num: "03",
      title: "Agile Engineering & QA",
      desc: "Iterative sprints with automated testing, security audits, and live staging previews.",
    },
    {
      num: "04",
      title: "Launch & Growth Support",
      desc: "Zero-downtime deployment, team onboarding, and continuous post-launch optimization.",
    },
  ];

  const toggleVideo = () => {
    const v = videoRef.current;
    if (!v) return;
    if (videoPlaying) {
      v.pause();
      setVideoPlaying(false);
    } else {
      v.play().catch(() => {});
      setVideoPlaying(true);
    }
  };

  return (
    <section id="ta-detail-page" className="ta-detail-page">
      {/* Hero Banner with Ambient Background Video */}
      <div className="ta-detail-hero">
        <video
          ref={videoRef}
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
          <div className="ta-detail-breadcrumb">
            <Home className="w-3.5 h-3.5 text-[#FF9E44]" />
            <a href="/home">Home</a>
            <span>&gt;</span>
            <a href={parentHref}>{parentLabel}</a>
            <span>&gt;</span>
            <strong>{item.title}</strong>
          </div>

          <div className="ta-detail-hero-grid">
            <div className="ta-detail-hero-copy">
              <div className="ta-detail-badge">
                <span className="ta-detail-badge-ico" style={{ background: item.tone }}>
                  <IconComp className="w-4 h-4 text-white" />
                </span>
                <span>{kind === "service" ? "TechnoAdviser Service" : "Industry Solution"}</span>
              </div>

              <h1 className="ta-detail-title">{item.title}</h1>
              <p className="ta-detail-desc">{item.desc}</p>
              <p className="ta-detail-subline">
                Beyond boundaries — we engineer tailored, high-impact digital solutions crafted
                around your unique business vision.
              </p>

              <div className="ta-detail-hero-actions">
                <a href="/contact-us" data-magnetic className="ta-btn-primary ta-cta-glow">
                  <span>Request Free Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a href={parentHref} className="ta-detail-btn-ghost">
                  <ArrowLeft className="w-4 h-4" />
                  <span>All {parentLabel}</span>
                </a>
                <button
                  type="button"
                  onClick={toggleVideo}
                  aria-label={videoPlaying ? "Pause background video" : "Play background video"}
                  className="ta-detail-vid-toggle"
                >
                  {videoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{videoPlaying ? "Pause Motion" : "Play Motion"}</span>
                </button>
              </div>
            </div>

            <div className="ta-detail-hero-card">
              <div className="ta-detail-card-ico" style={{ color: item.tone }}>
                <IconComp className="w-8 h-8" />
              </div>
              <h3>Why Choose TechnoAdviser</h3>
              <ul className="ta-detail-highlights">
                <li>
                  <CheckCircle2 className="w-4 h-4 text-[#F26A1B] flex-shrink-0" />
                  <span>10+ Years of Engineering Excellence</span>
                </li>
                <li>
                  <CheckCircle2 className="w-4 h-4 text-[#F26A1B] flex-shrink-0" />
                  <span>600+ Projects Delivered Across 30+ Countries</span>
                </li>
                <li>
                  <CheckCircle2 className="w-4 h-4 text-[#F26A1B] flex-shrink-0" />
                  <span>Dedicated QA, Security &amp; Post-Launch Support</span>
                </li>
                <li>
                  <CheckCircle2 className="w-4 h-4 text-[#F26A1B] flex-shrink-0" />
                  <span>100% Custom-Tailored to Your Operations</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Key Capabilities & Process */}
      <div className="ta-detail-body">
        <div className="ta-detail-section-head">
          <span className="ta-testi-badge">
            <Rocket className="w-3.5 h-3.5 text-[#F26A1B]" />
            Core Capabilities
          </span>
          <h2>
            Built for <span className="ta-about-accent">Scale &amp; Precision</span>
          </h2>
          <p>
            Every {item.title} engagement combines clean architecture, thoughtful design, and
            measurable business outcomes.
          </p>
        </div>

        <div className="ta-detail-cap-grid">
          {capabilities.map((cap) => {
            const CapIcon = cap.icon;
            return (
              <div key={cap.title} className="ta-detail-cap-card">
                <div className="ta-detail-cap-ico">
                  <CapIcon className="w-5 h-5 text-[#F26A1B]" />
                </div>
                <h3>{cap.title}</h3>
                <p>{cap.desc}</p>
              </div>
            );
          })}
        </div>

        {/* 4-Step Delivery Blueprint */}
        <div className="ta-detail-process-shell">
          <div className="ta-detail-section-head" style={{ marginBottom: 24 }}>
            <h2>
              Our Delivery <span className="ta-about-accent">Blueprint</span>
            </h2>
          </div>
          <div className="ta-detail-steps-grid">
            {steps.map((st) => (
              <div key={st.num} className="ta-detail-step-card">
                <div className="ta-detail-step-num">{st.num}</div>
                <h3>{st.title}</h3>
                <p>{st.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Related Offerings */}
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
                <a key={rel.href} href={rel.href} className="ta-detail-rel-card">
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
