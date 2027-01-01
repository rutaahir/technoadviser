import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Home, Images, LayoutGrid, X } from "lucide-react";

interface GalleryPhoto {
  src: string;
  fallback?: string;
  title?: string;
  tag?: string;
}

interface TeamGalleryData {
  clientsMeetUp: GalleryPhoto[];
  specialDay: GalleryPhoto[];
  teamOuting: GalleryPhoto[];
}

const API_BASE =
  (import.meta as unknown as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || "";

export const TeamGallerySection: React.FC = () => {
  const [data, setData] = useState<TeamGalleryData>({
    clientsMeetUp: [],
    specialDay: [],
    teamOuting: [],
  });
  const [loading, setLoading] = useState(true);
  const [showAllOuting, setShowAllOuting] = useState(false);
  const [bentoOffset, setBentoOffset] = useState(0);
  const [bentoMax, setBentoMax] = useState(() => {
    if (typeof window === "undefined") return 7;
    if (window.innerWidth >= 1024) return 7;
    if (window.innerWidth >= 768) return 5;
    return 3;
  });
  const [lightbox, setLightbox] = useState<{
    items: GalleryPhoto[];
    idx: number;
    gridMode: boolean;
  } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () => {
      const next = window.innerWidth >= 1024 ? 7 : window.innerWidth >= 768 ? 5 : 3;
      setBentoMax(next);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (data.specialDay.length <= 1) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = window.setInterval(() => {
      setBentoOffset((o) => (o + 1) % data.specialDay.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, [data.specialDay.length]);

  useEffect(() => {
    document.title = "Team Gallery | TechnoAdviser Technologies";
    let active = true;
    fetch(`${API_BASE}/api/settings/team-gallery`, { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) {
          setData({
            clientsMeetUp: Array.isArray(d.clientsMeetUp) ? d.clientsMeetUp : [],
            specialDay: Array.isArray(d.specialDay) ? d.specialDay : [],
            teamOuting: Array.isArray(d.teamOuting) ? d.teamOuting : [],
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      else if (!lightbox.gridMode && lightbox.items.length > 1) {
        if (e.key === "ArrowLeft") {
          setLightbox((prev) =>
            prev ? { ...prev, idx: (prev.idx - 1 + prev.items.length) % prev.items.length } : null
          );
        } else if (e.key === "ArrowRight") {
          setLightbox((prev) =>
            prev ? { ...prev, idx: (prev.idx + 1) % prev.items.length } : null
          );
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  return (
    <section id="ta-team-gallery-page" className="ta-work-page">
      <div className="ta-work-dots-tl" aria-hidden="true" />
      <div className="ta-work-dots-tr" aria-hidden="true" />
      <div className="ta-work-dots-bl" aria-hidden="true" />

      <div className="ta-work-inner">
        <div className="ta-work-head">
          <div className="ta-work-breadcrumb">
            <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
            <a href="/">Home</a>
            <span>&gt;</span>
            <a href="/about-us">About US</a>
            <span>&gt;</span>
            <strong>Team Gallery</strong>
          </div>

          <h1 className="ta-work-title">
            Team{" "}
            <span className="ta-work-title-accent">
              Gallery
              <svg className="ta-work-swoosh" viewBox="0 0 210 14" fill="none" aria-hidden="true">
                <path
                  d="M3 10 Q 105 2, 207 8"
                  stroke="#F26A1B"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="ta-work-intro" style={{ marginTop: 12 }}>
            Clients meet-up, celebrations, and team outings at TechnoAdviser.
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 48, color: "#64748b" }}>
            Loading gallery...
          </div>
        ) : (
          <div className="ta-tg-sections">
            {/* 1. Clients Meet Up — Continuous Marquee */}
            {data.clientsMeetUp.length > 0 && (
              <div className="ta-tg-block">
                <div className="ta-tg-block-head">
                  <h2>Clients Meet Up</h2>
                  <button
                    type="button"
                    className="ta-tg-viewall-btn"
                    onClick={() => setLightbox({ items: data.clientsMeetUp, idx: 0, gridMode: true })}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>View All ({data.clientsMeetUp.length})</span>
                  </button>
                </div>

                <div className="ta-cm-marquee-wrap">
                  <div className="ta-cm-viewport">
                    <div className="ta-cm-track">
                      {[...data.clientsMeetUp, ...data.clientsMeetUp].map((item, idx) => {
                        const realIdx = idx % data.clientsMeetUp.length;
                        return (
                          <button
                            key={`cm-${realIdx}-${idx}`}
                            type="button"
                            className="ta-cm-card"
                            onClick={() =>
                              setLightbox({ items: data.clientsMeetUp, idx: realIdx, gridMode: false })
                            }
                          >
                            <img
                              src={item.src || item.fallback}
                              alt={item.title || "Clients Meet Up"}
                              loading="lazy"
                              onError={(e) => {
                                const img = e.currentTarget;
                                if (item.fallback && img.src !== item.fallback) img.src = item.fallback;
                              }}
                            />
                            <span className="ta-sd-sheen" aria-hidden="true" />
                            {(item.tag || item.title) && (
                              <span className="ta-sd-overlay">
                                {item.tag && <span className="ta-sd-tag">{item.tag}</span>}
                                {item.title && <p className="ta-sd-cap">{item.title}</p>}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Celebration — Responsive Bento Grid with Auto-Swap */}
            {data.specialDay.length > 0 && (() => {
              const AREA_NAMES = ["a", "b", "c", "d", "e", "f", "g"];
              const visibleCount = Math.min(bentoMax, data.specialDay.length);
              const bentoItems = Array.from({ length: visibleCount }, (_, slotIdx) => {
                const realIdx = (bentoOffset + slotIdx) % data.specialDay.length;
                return { item: data.specialDay[realIdx], realIdx, area: AREA_NAMES[slotIdx] };
              });
              return (
                <div className="ta-tg-block">
                  <div className="ta-tg-block-head">
                    <h2>Celebration</h2>
                    <button
                      type="button"
                      className="ta-tg-viewall-btn"
                      onClick={() => setLightbox({ items: data.specialDay, idx: 0, gridMode: true })}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>View All ({data.specialDay.length})</span>
                    </button>
                  </div>

                  <div className="ta-sd-bento-wrap">
                    <div className="ta-sd-bento-grid" data-count={visibleCount}>
                      {bentoItems.map(({ item, realIdx, area }) => (
                        <button
                          key={`sd-${area}-${realIdx}`}
                          type="button"
                          className="ta-sd-card"
                          data-area={area}
                          onClick={() =>
                            setLightbox({ items: data.specialDay, idx: realIdx, gridMode: false })
                          }
                        >
                          <img
                            className="ta-sd-img"
                            src={item.src || item.fallback}
                            alt={item.title || "Celebration"}
                            loading="lazy"
                            onError={(e) => {
                              const img = e.currentTarget;
                              if (item.fallback && img.src !== item.fallback) img.src = item.fallback;
                            }}
                          />
                          <span className="ta-sd-overlay">
                            {item.tag && <span className="ta-sd-tag">{item.tag}</span>}
                            <p className="ta-sd-cap">{item.title || "Celebration"}</p>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* 3. Team Outing — Asymmetric 12-Col Showcase */}
            {data.teamOuting.length > 0 && (() => {
              const mainItems = showAllOuting ? data.teamOuting : data.teamOuting.slice(0, 4);
              const hasMoreOuting = data.teamOuting.length > 4;
              return (
                <div className="ta-tg-block">
                  <div className="ta-tg-block-head">
                    <h2>Team Outing</h2>
                    <button
                      type="button"
                      className="ta-tg-viewall-btn"
                      onClick={() => setLightbox({ items: data.teamOuting, idx: 0, gridMode: true })}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>View All ({data.teamOuting.length})</span>
                    </button>
                  </div>

                  <div className="ta-to-grid">
                    {mainItems.map((item, idx) => {
                      const isWide = idx % 4 === 0 || idx % 4 === 3;
                      return (
                        <button
                          key={`to-${item.src}-${idx}`}
                          type="button"
                          className={`ta-to-card ${isWide ? "is-wide" : "is-narrow"}`}
                          onClick={() =>
                            setLightbox({ items: data.teamOuting, idx, gridMode: false })
                          }
                        >
                          <img
                            src={item.src || item.fallback}
                            alt={item.title || "Team Outing"}
                            loading="lazy"
                            onError={(e) => {
                              const img = e.currentTarget;
                              if (item.fallback && img.src !== item.fallback) img.src = item.fallback;
                            }}
                          />
                          <span className="ta-sd-sheen" aria-hidden="true" />
                          <span className="ta-to-num">{String(idx + 1).padStart(2, "0")}</span>
                          <span className="ta-to-glass-bar">
                            <p className="ta-to-title">{item.title || "Team Outing"}</p>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {hasMoreOuting && (
                    <div style={{ textAlign: "center", marginTop: 22 }}>
                      <button
                        type="button"
                        className="ta-btn-secondary"
                        onClick={() => setShowAllOuting((v) => !v)}
                      >
                        <Images className="w-4 h-4 text-[#F26A1B]" />
                        <span>
                          {showAllOuting ? "Show Less" : `View More (${data.teamOuting.length - 4})`}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {lightbox && (
        <div
          className="ta-pdet-lightbox"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Team Gallery Lightbox"
          style={{ flexDirection: "column", gap: 16, padding: "24px 20px" }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 1200,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              color: "#ffffff",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <span
              style={{
                background: "#f26a1b",
                padding: "5px 14px",
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              {lightbox.gridMode
                ? `All ${lightbox.items.length} Photos`
                : `${lightbox.idx + 1} / ${lightbox.items.length}`}
            </span>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                onClick={() =>
                  setLightbox((prev) => (prev ? { ...prev, gridMode: !prev.gridMode } : null))
                }
                style={{
                  background: "rgba(255,255,255,0.16)",
                  color: "#fff",
                  border: "1px solid rgba(255,255,255,0.3)",
                  borderRadius: 999,
                  padding: "6px 14px",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {lightbox.gridMode ? "Single Photo" : `Grid View (${lightbox.items.length})`}
              </button>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close gallery"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.16)",
                  color: "#fff",
                  border: "1px solid rgba(255,255,255,0.3)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {lightbox.gridMode ? (
            <div
              className="ta-tg-lb-allgrid"
              onClick={(e) => e.stopPropagation()}
            >
              {lightbox.items.map((it, i) => (
                <button
                  key={`${it.src}-grid-${i}`}
                  type="button"
                  className="ta-tg-lb-allitem"
                  onClick={() => setLightbox({ items: lightbox.items, idx: i, gridMode: false })}
                >
                  <img src={it.src || it.fallback} alt={it.title || "Gallery photo"} loading="lazy" />
                </button>
              ))}
            </div>
          ) : (
            <>
              {lightbox.items.length > 1 && (
                <>
                  <button
                    type="button"
                    className="ta-pdet-lightbox-nav is-prev"
                    aria-label="Previous photo"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightbox((prev) =>
                        prev
                          ? { ...prev, idx: (prev.idx - 1 + prev.items.length) % prev.items.length }
                          : null
                      );
                    }}
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    className="ta-pdet-lightbox-nav is-next"
                    aria-label="Next photo"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightbox((prev) =>
                        prev ? { ...prev, idx: (prev.idx + 1) % prev.items.length } : null
                      );
                    }}
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}

              <div className="ta-pdet-lightbox-inner" onClick={(e) => e.stopPropagation()}>
                <img
                  src={
                    lightbox.items[lightbox.idx]?.src || lightbox.items[lightbox.idx]?.fallback
                  }
                  alt={lightbox.items[lightbox.idx]?.title || "Gallery photo"}
                />
              </div>

              {lightbox.items.length > 1 && (
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    overflowX: "auto",
                    maxWidth: "92vw",
                    padding: "4px 0",
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {lightbox.items.map((it, i) => (
                    <button
                      key={`${it.src}-th-${i}`}
                      type="button"
                      onClick={() => setLightbox((prev) => (prev ? { ...prev, idx: i } : null))}
                      style={{
                        width: 64,
                        height: 46,
                        borderRadius: 8,
                        overflow: "hidden",
                        border: i === lightbox.idx ? "2px solid #f26a1b" : "2px solid transparent",
                        padding: 0,
                        opacity: i === lightbox.idx ? 1 : 0.65,
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    >
                      <img
                        src={it.src || it.fallback}
                        alt=""
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
};
