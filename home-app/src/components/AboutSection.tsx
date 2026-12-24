import React, { useMemo } from "react";
import {
  ArrowRight,
  BarChart3,
  Cpu,
  Globe,
  Rocket,
  Smartphone,
  Star,
  Users,
} from "lucide-react";
import type { AboutSectionConfig } from "../types/home";

interface AboutSectionProps {
  config?: AboutSectionConfig;
}

const TIMELINE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  rocket: Rocket,
  users: Users,
  smartphone: Smartphone,
  "bar-chart-3": BarChart3,
  cpu: Cpu,
  globe: Globe,
};

const DEFAULT_ABOUT: AboutSectionConfig = {
  badge: "About Us",
  headlineBefore: "About",
  headlineAccent: "TechnoAdviser",
  subtext: "A decade of engineering reliable digital products that grow businesses.",
  buildingImage: "/client/about/technoadviser-about-building.jpg",
  storyTitleBefore: "Our",
  storyTitleAccent: "Story",
  storyParagraphs: [
    "Founded in 2014 in Ahmedabad, TechnoAdviser Technologies has grown from a small web studio into a full-service IT partner for businesses across 15+ countries. We specialize in turning ambitious ideas into elegant, scalable digital products.",
    "Our cross-functional team of 50+ engineers, designers, and strategists works as an extension of your business — covering everything from web and mobile development to digital marketing, data analytics, and IT consulting.",
  ],
  ctaLabel: "Know More",
  ctaHref: "/about-us",
  timeline: [
    { year: "2014", title: "Founded", desc: "TechnoAdviser is born in Ahmedabad", icon: "rocket" },
    { year: "2018", title: "First 50 Clients", desc: "Crossed our first major milestone", icon: "users" },
    { year: "2018", title: "Mobility Division", desc: "Launched dedicated mobile app practice", icon: "smartphone" },
    { year: "2020", title: "Data Services", desc: "Added scraping & analytics services", icon: "bar-chart-3" },
    { year: "2022", title: "AI/ML Practice", desc: "Embraced intelligent product engineering", icon: "cpu" },
    { year: "2024", title: "Global Expansion", desc: "Our footprint spans 15+ countries", icon: "globe" },
  ],
  mission: {
    title: "Our",
    accentWord: "Mission",
    desc: "To empower businesses with innovative technology and deliver measurable value.",
    image: "/client/about/about-mission.png",
    href: "/about-us",
  },
  vision: {
    title: "Our",
    accentWord: "Vision",
    desc: "To be a global leader in innovative IT solutions and digital transformation.",
    image: "/client/about/about-vision.png",
    href: "/company",
  },
  valuesTitleBefore: "Our",
  valuesTitleAccent: "Core Values",
  values: [
    {
      title: "Innovation",
      desc: "Pushing boundaries with every project.",
      image: "/client/about/about-val-innovation.png",
    },
    {
      title: "Quality",
      desc: "Pixel-perfect, performance-tuned, secure.",
      image: "/client/about/about-val-quality.png",
    },
    {
      title: "Trust",
      desc: "Long-term partnerships, not transactions.",
      image: "/client/about/about-val-trust.png",
    },
    {
      title: "Growth",
      desc: "Your success drives our roadmap.",
      image: "/client/about/about-val-growth.png",
    },
  ],
};

export const AboutSection: React.FC<AboutSectionProps> = ({ config }) => {
  const data = useMemo(() => config || DEFAULT_ABOUT, [config]);

  return (
    <section id="ta-about" className="ta-about">
      {/* Ambient curved waves, dot grids & floating 3D spheres */}
      <div className="ta-about-wave-tl" aria-hidden="true" />
      <div className="ta-about-dots-left" aria-hidden="true" />
      <div className="ta-about-dots-right" aria-hidden="true" />
      <span className="ta-about-orb ta-about-orb-1 ta-float-slow" aria-hidden="true" />
      <span className="ta-about-orb ta-about-orb-2 ta-float-alt" aria-hidden="true" />
      <span className="ta-about-orb ta-about-orb-3 ta-float-slow" aria-hidden="true" />
      <span className="ta-about-orb ta-about-orb-4 ta-float-alt" aria-hidden="true" />
      <span className="ta-about-orb ta-about-orb-5 ta-float-slow" aria-hidden="true" />

      <div className="ta-about-inner">
        {/* Header */}
        <div data-about-header className="ta-about-head">
          <span className="ta-about-badge">
            <Star className="w-3.5 h-3.5" fill="#F26A1B" color="#F26A1B" />
            {data.badge}
          </span>
          <h2 className="ta-about-title">
            {data.headlineBefore}{" "}
            <span className="ta-about-accent">{data.headlineAccent}</span>
          </h2>
          <p className="ta-about-sub">{data.subtext}</p>
          <div className="ta-about-divider" aria-hidden="true">
            <span />
            <i />
            <span />
          </div>
        </div>

        {/* Row 1: Building Circle + Our Story + Timeline */}
        <div className="ta-about-story-grid">
          <div data-about-building data-ta-tilt className="ta-about-building-wrap">
            <div className="ta-about-building-ring" aria-hidden="true" />
            <div className="ta-about-building-circle">
              <img src={data.buildingImage} alt="TechnoAdviser Corporate Office" loading="lazy" />
            </div>
          </div>

          <div data-about-story className="ta-about-story-col">
            <h3 className="ta-about-story-h3">
              {data.storyTitleBefore}{" "}
              <span className="ta-about-accent">{data.storyTitleAccent}</span>
            </h3>
            {data.storyParagraphs.map((para, i) => (
              <p key={i} className="ta-about-story-p">
                {para}
              </p>
            ))}
            <a href={data.ctaHref} data-magnetic className="ta-about-cta-btn ta-cta-glow">
              <span>{data.ctaLabel}</span>
              <span className="ta-about-cta-circle">
                <ArrowRight className="w-3.5 h-3.5 text-[#F26A1B]" />
              </span>
            </a>
          </div>

          <div data-about-timeline className="ta-about-timeline-card">
            <div className="ta-about-tl-line" aria-hidden="true" />
            {data.timeline.map((item, idx) => {
              const IconComp = TIMELINE_ICONS[item.icon] || Rocket;
              return (
                <div key={`${item.year}-${idx}`} data-about-tl-item className="ta-about-tl-row">
                  <span className="ta-about-tl-dot" aria-hidden="true" />
                  <div className="ta-about-tl-icon">
                    <IconComp className="w-4 h-4 text-[#0F1B4D]" />
                  </div>
                  <div className="ta-about-tl-body">
                    <div className="ta-about-tl-year">{item.year}</div>
                    <div className="ta-about-tl-title">{item.title}</div>
                    <div className="ta-about-tl-desc">{item.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Row 2: Our Mission + Our Vision */}
        <div className="ta-about-pillars-grid">
          {[data.mission, data.vision].map((pillar, idx) => (
            <a
              key={pillar.accentWord}
              href={pillar.href}
              data-about-pillar={idx === 0 ? "left" : "right"}
              data-ta-tilt
              className="ta-about-pillar-card"
            >
              <div data-ta-glare className="ta-glare-layer" />
              <div className={`ta-about-pillar-img ${idx === 0 ? "ta-float-slow" : "ta-float-alt"}`}>
                <img src={pillar.image} alt={`${pillar.title} ${pillar.accentWord}`} loading="lazy" />
              </div>
              <div className="ta-about-pillar-content">
                <h4>
                  {pillar.title} <span className="ta-about-accent">{pillar.accentWord}</span>
                </h4>
                <p>{pillar.desc}</p>
                <span className="ta-about-pillar-bar" aria-hidden="true" />
              </div>
              <span className="ta-about-pillar-arrow">
                <ArrowRight className="w-4 h-4" />
              </span>
            </a>
          ))}
        </div>

        {/* Row 3: Our Core Values */}
        <div className="ta-about-values-wrap">
          <div className="ta-about-values-head">
            <span className="ta-about-values-line" aria-hidden="true" />
            <h3>
              {data.valuesTitleBefore}{" "}
              <span className="ta-about-accent">{data.valuesTitleAccent}</span>
            </h3>
            <span className="ta-about-values-line" aria-hidden="true" />
          </div>

          <div className="ta-about-values-grid">
            {data.values.map((val, idx) => (
              <div
                key={val.title}
                data-about-value
                data-ta-tilt
                className="ta-about-value-card"
              >
                <div data-ta-glare className="ta-glare-layer" />
                <div className={`ta-about-value-img ${idx % 2 === 0 ? "ta-float-slow" : "ta-float-alt"}`}>
                  <img src={val.image} alt={val.title} loading="lazy" />
                </div>
                <h5>{val.title}</h5>
                <p>{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
