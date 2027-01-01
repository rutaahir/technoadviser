import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PortfolioProject } from "../types/home";
import { ImageWithFallback } from "./ImageWithFallback";

interface MobileAppsSectionProps {
  apps: PortfolioProject[];
}

function getAppSlug(app: PortfolioProject): string {
  if (app.slug && app.slug.trim()) return app.slug.trim();
  return (
    app.title
      .toLowerCase()
      .replace(/[0-9]+/g, " ")
      .replace(/[^a-z]+/g, "-")
      .replace(/^-+|-+$/g, "") || String(app.id)
  );
}

export const MobileAppsSection: React.FC<MobileAppsSectionProps> = ({ apps }) => {
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const items = useMemo(() => apps.filter(Boolean), [apps]);
  const count = items.length;

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      if (maxScroll <= 4) return;
      const firstCard = el.querySelector<HTMLElement>(".ta-mapps-row-item");
      const gap = parseFloat(window.getComputedStyle(el).columnGap || window.getComputedStyle(el).gap || "24") || 24;
      const stepPx = firstCard ? firstCard.offsetWidth + gap : el.clientWidth;
      if (el.scrollLeft >= maxScroll - 8) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: stepPx, behavior: "smooth" });
      }
    }, 2800);
    return () => window.clearInterval(timer);
  }, [count, isPaused]);

  if (count === 0) return null;

  const step = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 4) return;
    const firstCard = el.querySelector<HTMLElement>(".ta-mapps-row-item");
    const gap = parseFloat(window.getComputedStyle(el).columnGap || window.getComputedStyle(el).gap || "24") || 24;
    const stepPx = firstCard ? firstCard.offsetWidth + gap : el.clientWidth;
    if (dir === 1 && el.scrollLeft >= maxScroll - 8) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else if (dir === -1 && el.scrollLeft <= 8) {
      el.scrollTo({ left: maxScroll, behavior: "smooth" });
    } else {
      el.scrollBy({ left: dir * stepPx, behavior: "smooth" });
    }
  };

  return (
    <section id="ta-mobile-apps" className="ta-mapps-section">
      <div className="ta-mapps-dots ta-mapps-dots--left" aria-hidden="true" />
      <div className="ta-mapps-dots ta-mapps-dots--right" aria-hidden="true" />
      <div className="ta-mapps-wave" aria-hidden="true" />

      <div className="ta-mapps-inner">
        <div className="ta-mapps-header">
          <div className="ta-mapps-eyebrow">Our Mobile Applications</div>
          <h2 className="ta-mapps-title">
            Explore Our <span className="ta-mapps-title-accent">Mobile Apps</span>
          </h2>
          <p className="ta-mapps-subtitle">
            Innovative, scalable and user-friendly mobile applications designed to simplify your
            business and enhance user experience.
          </p>
        </div>

        <div className="ta-mapps-stage">
          <button
            type="button"
            className="ta-mapps-nav-btn ta-mapps-nav-btn--prev"
            aria-label="Scroll mobile apps left"
            onClick={() => step(-1)}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            ref={trackRef}
            className="ta-mapps-row-track"
            role="region"
            aria-label="Mobile applications showcase"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {items.map((app) => {
              const rawSlug = getAppSlug(app);
              const href = `/mobile-apps/${rawSlug.startsWith("app-") ? rawSlug : `app-${rawSlug}`}`;
              const shortDesc =
                app.description ||
                app.description_title ||
                "Custom mobile experience crafted by TechnoAdviser.";

              return (
                <div key={app.id} className="ta-mapps-row-item">
                  <a
                    href={href}
                    className="ta-mapps-card-link"
                    aria-label={`${app.title} — View Mobile Application`}
                  >
                    <div className="ta-mapps-phone">
                      <div className="ta-mapps-phone-bezel">
                        <div className="ta-mapps-phone-notch" aria-hidden="true">
                          <span className="ta-mapps-phone-speaker" />
                          <span className="ta-mapps-phone-cam" />
                        </div>
                        <div className="ta-mapps-phone-screen">
                          <ImageWithFallback
                            src={app.thumbnail_url || "/api/uploads/images/mobile-app-demo-screen.jpg"}
                            alt={app.title}
                            loading="lazy"
                          />
                        </div>
                        <div className="ta-mapps-phone-homebar" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="ta-mapps-caption">
                      <h3 className="ta-mapps-app-name">{app.title}</h3>
                      <p className="ta-mapps-app-desc">{shortDesc}</p>
                    </div>
                  </a>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="ta-mapps-nav-btn ta-mapps-nav-btn--next"
            aria-label="Scroll mobile apps right"
            onClick={() => step(1)}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
