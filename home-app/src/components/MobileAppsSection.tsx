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
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  const items = useMemo(() => apps.filter(Boolean), [apps]);
  const count = items.length;

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [count, activeIndex]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (count <= 1 || isPaused || !inView) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [count, isPaused, inView]);

  if (count === 0) return null;

  const step = (dir: -1 | 1) => {
    setActiveIndex((prev) => (prev + dir + count) % count);
  };

  // Build 5 visible slots (-2, -1, 0, +1, +2) centered on activeIndex
  const slots: { slotOffset: number; app: PortfolioProject; realIndex: number }[] = [];
  const half = Math.min(2, Math.floor((count - 1) / 2));
  const offsets = count >= 5 ? [-2, -1, 0, 1, 2] : Array.from({ length: count }, (_, i) => i - half);

  for (const offset of offsets) {
    const realIndex = ((activeIndex + offset) % count + count) % count;
    slots.push({ slotOffset: offset, app: items[realIndex], realIndex });
  }

  return (
    <section
      id="ta-mobile-apps"
      ref={sectionRef}
      className="ta-mapps-section"
    >
      {/* Decorative dot grids & warm wave backdrop matching reference */}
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
          {/* Glowing orbital ring passing behind the 5 phones */}
          <div className="ta-mapps-orbit-ring" aria-hidden="true" />

          <button
            type="button"
            className="ta-mapps-nav-btn ta-mapps-nav-btn--prev"
            aria-label="Previous mobile app"
            onClick={() => step(-1)}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            className="ta-mapps-carousel"
            role="region"
            aria-label="Mobile applications showcase"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {slots.map(({ slotOffset, app, realIndex }) => {
              const absOffset = Math.abs(slotOffset);
              const isCenter = slotOffset === 0;
              const href = `/mobile-apps/${getAppSlug(app)}`;
              const shortDesc =
                app.description ||
                app.description_title ||
                "Custom mobile experience crafted by TechnoAdviser.";

              return (
                <div
                  key={count >= 5 ? app.id : `${app.id}-${slotOffset}`}
                  className={`ta-mapps-slot ta-mapps-slot--${slotOffset} ${isCenter ? "is-center" : ""}`}
                  style={{ zIndex: 10 - absOffset * 2 }}
                >
                  <a
                    href={href}
                    className="ta-mapps-card-link"
                    onClick={(e) => {
                      if (!isCenter && count > 1) {
                        // Clicking side phones smoothly brings them to center first; center phone opens detail page
                        e.preventDefault();
                        setActiveIndex(realIndex);
                      }
                    }}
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
            aria-label="Next mobile app"
            onClick={() => step(1)}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {count > 1 && (
          <div className="ta-mapps-dots-nav" role="tablist" aria-label="Mobile application slides">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Show ${item.title}`}
                className={`ta-mapps-pill ${idx === activeIndex ? "is-active" : ""}`}
                onClick={() => setActiveIndex(idx)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
