import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, Handshake, Star } from "lucide-react";

interface CustomerLogoItem {
  name: string;
  logo: string;
}

interface CustomerShowcaseProps {
  badge: string;
  badgeAccent: string;
  subtext: string;
  items: CustomerLogoItem[];
}

gsap.registerPlugin(ScrollTrigger);

export const CustomerShowcase: React.FC<CustomerShowcaseProps> = ({
  badge,
  badgeAccent,
  subtext: _subtext,
  items,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [batchIndex, setBatchIndex] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Deduplicate by normalized name while preserving order
  const uniqueItems = useMemo(() => {
    const seen = new Set<string>();
    return items.filter((item) => {
      const key = item.name.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [items]);

  // Split into balanced single-row batches of up to 5 logos per section (e.g. 10 -> 5 + 5)
  const batches = useMemo(() => {
    if (!uniqueItems.length) return [[]];
    const groupCount = Math.max(1, Math.ceil(uniqueItems.length / 5));
    const baseSize = Math.floor(uniqueItems.length / groupCount);
    const remainder = uniqueItems.length % groupCount;
    const chunks: CustomerLogoItem[][] = [];
    let offset = 0;
    for (let g = 0; g < groupCount; g++) {
      const size = baseSize + (g < remainder ? 1 : 0);
      if (size > 0) chunks.push(uniqueItems.slice(offset, offset + size));
      offset += size;
    }
    return chunks.length ? chunks : [[]];
  }, [uniqueItems]);

  const safeBatchIdx = batchIndex % batches.length;
  const activeBatch = batches[safeBatchIdx] || [];

  // Watch when the logo line actually arrives in the viewport
  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 78%",
      end: "bottom 12%",
      onEnter: () => setIsInView(true),
      onEnterBack: () => setIsInView(true),
      onLeave: () => setIsInView(false),
      onLeaveBack: () => setIsInView(false),
    });

    return () => st.kill();
  }, []);

  // Animate each batch in from alternating top/bottom, hold, slowly disappear, then advance
  useEffect(() => {
    const lineEl = lineRef.current;
    if (!lineEl || !isInView) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tiles = Array.from(lineEl.querySelectorAll<HTMLElement>("[data-customer-tile]"));
    if (!tiles.length) return;

    if (reducedMotion) {
      gsap.set(tiles, { y: 0, opacity: 1, scale: 1 });
      const timer = window.setTimeout(() => {
        if (batches.length > 1) setBatchIndex((b) => (b + 1) % batches.length);
      }, 4500);
      return () => window.clearTimeout(timer);
    }

    const ctx = gsap.context(() => {
      const topTiles = tiles.filter((_, i) => i % 2 === 0);
      const bottomTiles = tiles.filter((_, i) => i % 2 === 1);

      const tl = gsap.timeline({
        onComplete: () => {
          if (batches.length > 1) {
            setBatchIndex((b) => (b + 1) % batches.length);
          }
        },
      });
      tlRef.current = tl;

      if (topTiles.length) {
        gsap.set(topTiles, { y: -110, opacity: 0, scale: 0.82 });
      }
      if (bottomTiles.length) {
        gsap.set(bottomTiles, { y: 110, opacity: 0, scale: 0.82 });
      }

      // 1. Alternating top & bottom entrance at the exact same time
      if (topTiles.length) {
        tl.to(
          topTiles,
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.95,
            ease: "power3.out",
          },
          0
        );
      }
      if (bottomTiles.length) {
        tl.to(
          bottomTiles,
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.95,
            ease: "power3.out",
          },
          0
        );
      }

      // 2. Hold cleanly, then disappear simultaneously in alternating top/bottom directions
      if (batches.length > 1) {
        tl.addLabel("exit", "+=2.8");
        if (topTiles.length) {
          tl.to(
            topTiles,
            {
              y: -56,
              opacity: 0,
              scale: 0.88,
              duration: 0.85,
              ease: "power2.inOut",
            },
            "exit"
          );
        }
        if (bottomTiles.length) {
          tl.to(
            bottomTiles,
            {
              y: 56,
              opacity: 0,
              scale: 0.88,
              duration: 0.85,
              ease: "power2.inOut",
            },
            "exit"
          );
        }
      }
    }, lineEl);

    return () => {
      tlRef.current = null;
      ctx.revert();
    };
  }, [safeBatchIdx, isInView, batches.length]);

  // Pause cycle while hovering a logo
  useEffect(() => {
    if (!tlRef.current) return;
    if (isHovered) tlRef.current.pause();
    else tlRef.current.resume();
  }, [isHovered]);

  return (
    <section id="ta-customers" ref={sectionRef} className="ta-customers">
      {/* Atmospheric World Map Dots & Seamless Ambient Orbs */}
      <div className="ta-cust-world-map" aria-hidden="true" />
      <div className="ta-cust-bg-orb ta-cust-bg-orb-left" aria-hidden="true" />
      <div className="ta-cust-bg-orb ta-cust-bg-orb-right" aria-hidden="true" />

      {/* Left HD Skyline & Right HD Digital Network Globe */}
      <img
        src="/client/customers/technoadviser-customers-skyline.png"
        alt=""
        className="ta-cust-skyline-img"
        aria-hidden="true"
        loading="lazy"
      />
      <img
        src="/client/customers/technoadviser-customers-globe.png"
        alt=""
        className="ta-cust-globe-img"
        aria-hidden="true"
        loading="lazy"
      />

      <div className="ta-customers-inner">
        <div className="ta-customers-head">
          <div className="ta-customers-pill-row">
            <span className="ta-cust-badge-pill">
              <span className="ta-cust-badge-star">
                <Star className="w-3 h-3" fill="#FFFFFF" color="#FFFFFF" />
              </span>
              <span>{badge}</span>
              <strong style={{ color: "#F26A1B" }}>{badgeAccent}</strong>
            </span>
            <span className="ta-customers-count-pill">500+ Trusted Brands</span>
          </div>
          <h2 className="ta-customers-title">
            Trusted by <span className="ta-shimmer-text">Leading Brands</span>
          </h2>

          <div className="ta-cust-title-divider" aria-hidden="true">
            <span className="ta-cust-div-line" />
            <span className="ta-cust-div-icon">
              <Handshake className="w-4 h-4 text-white" />
            </span>
            <span className="ta-cust-div-line" />
          </div>
        </div>

        {/* Single-Line Alternating Showcase with 3D Glowing Pedestals */}
        <div
          className="ta-cust-stage-wrap"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {batches.length > 1 && (
            <button
              type="button"
              onClick={() => setBatchIndex((b) => (b - 1 + batches.length) % batches.length)}
              aria-label="Previous customer brands"
              className="ta-cust-nav-btn ta-cust-nav-prev"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <div
            ref={lineRef}
            className="ta-cust-single-line"
            style={{ ["--cust-cols" as string]: Math.max(1, activeBatch.length) }}
          >
            {activeBatch.map((c, idx) => {
              const fromTop = idx % 2 === 0;
              const isDarkLogo = c.logo.toLowerCase().includes("impressions");
              return (
                <div
                  key={`${safeBatchIdx}-${c.name}`}
                  data-customer-tile
                  data-enter-dir={fromTop ? "top" : "bottom"}
                  className={`ta-cust-tile ${fromTop ? "ta-cust-from-top" : "ta-cust-from-bottom"} ${
                    isDarkLogo ? "ta-cust-tile-dark" : ""
                  }`}
                  style={{ ["--cust-delay" as string]: `${idx * 0.24}s` }}
                >
                  <div className="ta-cust-logo-box">
                    <img src={c.logo} alt={c.name} loading="lazy" />
                  </div>
                </div>
              );
            })}
          </div>

          {batches.length > 1 && (
            <button
              type="button"
              onClick={() => setBatchIndex((b) => (b + 1) % batches.length)}
              aria-label="Next customer brands"
              className="ta-cust-nav-btn ta-cust-nav-next"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {batches.length > 1 && (
          <div className="ta-cust-batch-dots" aria-label="Customer showcase batch">
            {batches.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setBatchIndex(idx)}
                aria-label={`Show customer group ${idx + 1}`}
                className={`ta-cust-batch-dot ${idx === safeBatchIdx ? "is-active" : ""}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
