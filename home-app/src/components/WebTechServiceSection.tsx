import React, { useEffect } from "react";
import {
  BarChart3,
  ChevronRight,
  Database,
  Globe,
  Layers,
  Layout,
  Server,
  ShieldCheck,
  Smartphone,
  Workflow,
  Zap,
} from "lucide-react";
import {
  WEB_TECH_PAGES,
  type WebTechIconName,
  type WebTechSlug,
} from "../data/webTechPages";

interface WebTechServiceSectionProps {
  slug: WebTechSlug;
  onOpenInquiry: (serviceName: string) => void;
}

const SHOWCASE_ICONS: Record<
  WebTechIconName,
  React.ComponentType<{ className?: string }>
> = {
  globe: Globe,
  layers: Layers,
  layout: Layout,
  "bar-chart": BarChart3,
  smartphone: Smartphone,
  server: Server,
  zap: Zap,
  shield: ShieldCheck,
  database: Database,
  workflow: Workflow,
};

export const WebTechServiceSection: React.FC<WebTechServiceSectionProps> = ({
  slug,
  onOpenInquiry,
}) => {
  const page = WEB_TECH_PAGES[slug];

  useEffect(() => {
    document.title = page.metaTitle;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = page.metaDescription;
  }, [page]);

  return (
    <div className="ta-andr-root" aria-label={page.shortTitle}>
      {/* 1. Hero + Breadcrumb (exact Python page UI) */}
      <section className="ta-andr-hero">
        <div className="ta-andr-container">
          <nav className="ta-andr-crumb" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <a href="/service">Services</a>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="is-current">{page.shortTitle}</span>
          </nav>

          <div className="ta-andr-hero-inner">
            <h1 className="ta-andr-h1">
              {page.titleFirst}{" "}
              <span className="ta-andr-orange">{page.titleAccent}</span>
            </h1>
            <div className="ta-andr-dotted" aria-hidden="true" />

            <p className="ta-andr-hero-lead">{page.lead}</p>

            <div className="ta-andr-hero-cta">
              <button
                type="button"
                onClick={() => onOpenInquiry(page.inquiryService)}
                className="ta-andr-btn"
              >
                Enquiry Us
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Why Use {Tech} (3-Column White Cards on #fafafa) */}
      <section className="ta-andr-band ta-andr-band-gray">
        <div className="ta-andr-container ta-andr-max-5">
          <h2 className="ta-andr-h2">
            {page.whyHeadingBefore}{" "}
            <span className="ta-andr-orange">{page.whyHeadingAccent}</span>{" "}
            {page.whyHeadingAfter}
          </h2>
          <div className="ta-andr-dotted" aria-hidden="true" />

          <div className="ta-andr-grid-3">
            {page.whyCards.map((card) => (
              <div key={card.title} className="ta-andr-card-white">
                <h3 className="ta-andr-card-title">{card.title}</h3>
                <p className="ta-andr-card-body">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Top {Tech} Ecosystem (3-Column Gradient Cards with Badge on #ffffff) */}
      <section className="ta-andr-band ta-andr-band-white">
        <div className="ta-andr-container ta-andr-max-6">
          <h3 className="ta-andr-h3">
            {page.frameworksHeadingBefore}{" "}
            <span className="ta-andr-orange">{page.frameworksHeadingAccent}</span>{" "}
            {page.frameworksHeadingAfter}
          </h3>
          <div className="ta-andr-dotted" aria-hidden="true" />

          <div className="ta-andr-grid-3">
            {page.frameworks.map((fw) => (
              <div key={fw.name} className="ta-andr-type-card">
                <div className="ta-py-fw-head">
                  <span className="ta-py-fw-badge">{page.badgeCode}</span>
                  <h4 className="ta-py-fw-title">{fw.name}</h4>
                </div>
                <ul className="ta-andr-type-list">
                  {fw.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Key Features (3-Column Light Cards on #fafafa) */}
      <section className="ta-andr-band ta-andr-band-gray">
        <div className="ta-andr-container ta-andr-max-6">
          <h4 className="ta-andr-h4">
            <span className="ta-andr-orange">{page.featuresHeadingAccent}</span>{" "}
            {page.featuresHeadingAfter}
          </h4>
          <div className="ta-andr-dotted" aria-hidden="true" />

          <div className="ta-andr-grid-3">
            {page.features.map((feat) => (
              <div key={feat.title} className="ta-andr-card-white">
                <h5 className="ta-andr-card-title">{feat.title}</h5>
                <p className="ta-andr-card-body">{feat.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Dual 2-Column List Band (What Can You Build + Advantages on #ffffff) */}
      <section className="ta-andr-band ta-andr-band-white">
        <div className="ta-andr-container ta-py-max-4">
          <div className="ta-py-dual-grid">
            <div>
              <h5 className="ta-andr-h5">
                {page.buildHeadingBefore}{" "}
                <span className="ta-andr-orange">{page.buildHeadingAccent}</span>
              </h5>
              <div className="ta-andr-dotted" aria-hidden="true" />
              <ul className="ta-andr-type-list" style={{ marginTop: 24 }}>
                {page.buildItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h5 className="ta-andr-h5">
                <span className="ta-andr-orange">{page.advantagesHeadingAccent}</span>{" "}
                {page.advantagesHeadingAfter}
              </h5>
              <div className="ta-andr-dotted" aria-hidden="true" />
              <ul className="ta-andr-type-list" style={{ marginTop: 24 }}>
                {page.advantagesItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 6. 5-Card Icon Showcase + Closing Summary (on #fafafa) */}
      <section className="ta-andr-band ta-andr-band-gray">
        <div className="ta-andr-container ta-andr-max-5">
          <h5 className="ta-andr-h5">{page.showcaseHeading}</h5>
          <div className="ta-andr-dotted" aria-hidden="true" />

          <div className="ta-py-showcase-grid">
            {page.showcaseItems.map((item) => {
              const IconComp = SHOWCASE_ICONS[item.icon] || Globe;
              return (
                <div key={item.name} className="ta-py-showcase-card">
                  <div className="ta-py-showcase-ico">
                    <IconComp className="w-7 h-7 text-[#f36b21]" />
                  </div>
                  <h6 className="ta-py-showcase-name">{item.name}</h6>
                </div>
              );
            })}
          </div>

          <p className="ta-py-closing">{page.closingSummary}</p>
        </div>
      </section>

      {/* 7. Get in Touch (exact Python CTA band) */}
      <section className="ta-andr-touch">
        <div className="ta-andr-container ta-andr-max-2">
          <h2 className="ta-andr-touch-title">Get in Touch</h2>
          <div className="ta-andr-dotted" aria-hidden="true" />
          <p className="ta-andr-touch-sub">
            Ready to elevate your IT business ? Contact us today to discuss your requirements and
            get a tailored proposal!
          </p>
          <button
            type="button"
            onClick={() => onOpenInquiry(page.inquiryService)}
            className="ta-andr-btn ta-andr-btn-lg"
          >
            Enquiry Us
          </button>
        </div>
      </section>
    </div>
  );
};
