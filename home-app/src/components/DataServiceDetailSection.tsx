import React, { useEffect } from "react";
import { Check, ChevronRight } from "lucide-react";
import {
  DATA_SCRAPING_PAGES,
  type DataScrapingSlug,
} from "../data/dataScrapingPages";

interface DataServiceDetailSectionProps {
  slug: DataScrapingSlug;
  onOpenInquiry: (serviceName: string) => void;
}

export const DataServiceDetailSection: React.FC<DataServiceDetailSectionProps> = ({
  slug,
  onOpenInquiry,
}) => {
  const page = DATA_SCRAPING_PAGES[slug];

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

  const titleWords = page.shortTitle.split(" ");
  const titleFirst = titleWords[0] || page.shortTitle;
  const titleRest = titleWords.slice(1).join(" ");

  return (
    <div className="ta-andr-root" aria-label={page.title}>
      {/* 1. Hero + Breadcrumb (exact Android UI) */}
      <section className="ta-andr-hero">
        <div className="ta-andr-container">
          <nav className="ta-andr-crumb" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <a href="/service">Services</a>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Data Scraping</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="is-current">{page.shortTitle}</span>
          </nav>

          <div className="ta-andr-hero-inner">
            <h1 className="ta-andr-h1">
              {titleFirst}{" "}
              {titleRest ? (
                <span className="ta-andr-orange">{titleRest} Services</span>
              ) : (
                <span className="ta-andr-orange">Services</span>
              )}
            </h1>
            <div className="ta-andr-dotted" aria-hidden="true" />

            <p className="ta-andr-hero-lead">{page.lead}</p>
            {page.overviewParagraphs[0] && (
              <p className="ta-andr-hero-sub">{page.overviewParagraphs[0]}</p>
            )}
            {page.complianceNotice && (
              <p className="ta-andr-hero-compliance">
                <strong>{page.complianceNotice.title}:</strong> {page.complianceNotice.text}
              </p>
            )}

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

      {/* 2. Key Characteristics (3-Column White Cards on #fafafa) */}
      <section className="ta-andr-band ta-andr-band-gray">
        <div className="ta-andr-container ta-andr-max-6">
          <h2 className="ta-andr-h2">
            Key <span className="ta-andr-orange">Characteristics</span> of{" "}
            <span className="ta-andr-orange">{page.shortTitle}</span>
          </h2>
          <div className="ta-andr-dotted" aria-hidden="true" />

          <div className="ta-andr-grid-3">
            {page.keyFeatures.map((feat, idx) => (
              <div key={feat.title} className="ta-andr-card-white">
                <h3 className="ta-andr-card-title">{feat.title}</h3>
                <div className="ta-andr-card-body">
                  <p>
                    <strong>1.</strong> {feat.description}
                  </p>
                  {page.overviewParagraphs[idx % page.overviewParagraphs.length] && (
                    <p style={{ marginTop: 10 }}>
                      <strong>2.</strong>{" "}
                      {page.tools[idx % page.tools.length]
                        ? `Built with ${page.tools[idx % page.tools.length].name} (${page.tools[idx % page.tools.length].category}).`
                        : page.overviewParagraphs[0]}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Key Features / Capabilities Modules (on #ffffff) */}
      <section className="ta-andr-band ta-andr-band-white">
        <div className="ta-andr-container ta-andr-max-6">
          <h3 className="ta-andr-h3">
            <span className="ta-andr-orange">Key Features</span> of{" "}
            <span className="ta-andr-orange">{page.shortTitle}</span>
          </h3>
          <div className="ta-andr-dotted" aria-hidden="true" />

          <div className="ta-andr-grid-3">
            {page.servicesOffered.map((srv) => (
              <div key={srv.title} className="ta-andr-card-light">
                <h4 className="ta-andr-card-title">{srv.title}</h4>
                <div className="ta-andr-card-body">
                  <p>{srv.summary}</p>
                  {srv.bullets.map((b) => (
                    <p key={b} style={{ marginTop: 8 }}>
                      • {b}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Types / Industries & Use Cases (2-Column Gradient Cards on #ffffff) */}
      <section className="ta-andr-band ta-andr-band-white">
        <div className="ta-andr-container ta-andr-max-6">
          <h4 className="ta-andr-h4">
            <span className="ta-andr-orange">Types &amp; Applications</span> of{" "}
            <span className="ta-andr-orange">{page.shortTitle}</span>
          </h4>
          <div className="ta-andr-dotted" aria-hidden="true" />

          <div className="ta-andr-grid-2">
            <div className="ta-andr-type-card">
              <h5 className="ta-andr-type-title">Industries We Support</h5>
              <ul className="ta-andr-type-list">
                {page.industries.map((ind) => (
                  <li key={ind.label}>
                    <strong>{ind.label}:</strong> {ind.text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="ta-andr-type-card">
              <h5 className="ta-andr-type-title">Common Use Cases</h5>
              <ul className="ta-andr-type-list">
                {page.useCases.map((uc) => (
                  <li key={uc.label}>
                    <strong>{uc.label}:</strong> {uc.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Process Timeline (Vertical Stepper on #fafafa) */}
      <section className="ta-andr-band ta-andr-band-gray">
        <div className="ta-andr-container ta-andr-max-3">
          <h5 className="ta-andr-h5">
            {page.shortTitle}{" "}
            <span className="ta-andr-orange">Delivery Process</span>
          </h5>
          <div className="ta-andr-dotted" aria-hidden="true" />

          <div className="ta-andr-timeline">
            {page.processSteps.map((st, idx) => (
              <div key={st.step} className="ta-andr-step">
                <div className="ta-andr-step-rail">
                  {idx < page.processSteps.length - 1 && (
                    <div className="ta-andr-step-line" aria-hidden="true" />
                  )}
                  <div className="ta-andr-step-circle" aria-hidden="true">
                    <Check className="w-4 h-4" strokeWidth={2.5} />
                  </div>
                </div>
                <div className="ta-andr-step-content">
                  <span className="sr-only">
                    Step {idx + 1}: {st.title}
                  </span>
                  <h6 className="ta-andr-card-title">{st.title}</h6>
                  <p className="ta-andr-card-body">{st.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Benefits (3-Column Light Cards on #ffffff) */}
      <section className="ta-andr-band ta-andr-band-white">
        <div className="ta-andr-container ta-andr-max-5">
          <h6 className="ta-andr-h6">
            <span className="ta-andr-orange">Benefits of</span> {page.shortTitle}
          </h6>
          <div className="ta-andr-dotted" aria-hidden="true" />

          <div className="ta-andr-grid-3">
            {page.whyChoose.map((item) => (
              <div key={item.title} className="ta-andr-card-light">
                <p className="ta-andr-card-title">{item.title}</p>
                <p className="ta-andr-card-body" style={{ marginTop: 12 }}>
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Get in Touch (exact Android CTA band) */}
      <section className="ta-andr-touch">
        <div className="ta-andr-container ta-andr-max-2">
          <h2 className="ta-andr-touch-title">Get in Touch</h2>
          <div className="ta-andr-dotted" aria-hidden="true" />
          <p className="ta-andr-touch-sub">
            Ready to elevate your IT business? Contact us today to discuss your requirements and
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
