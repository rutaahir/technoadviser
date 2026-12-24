import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Home,
  Maximize2,
  Pause,
  Play,
  Quote,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { TestimonialItem, TestimonialVideoItem } from "../types/home";

interface ClientReviewsSectionProps {
  testimonials: TestimonialItem[];
  videos?: TestimonialVideoItem[];
}

function parseDurationSec(dur: string): number {
  const parts = dur.split(":").map(Number);
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 84;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export const ClientReviewsSection: React.FC<ClientReviewsSectionProps> = ({
  testimonials,
  videos,
}) => {
  const avgRating = useMemo(() => {
    if (!testimonials.length) return "5.0";
    const sum = testimonials.reduce((acc, t) => acc + (Number(t.rating) || 5), 0);
    return (sum / testimonials.length).toFixed(1);
  }, [testimonials]);

  // Single-row swapping reviews state
  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviewsHovered, setReviewsHovered] = useState(false);
  const [perView, setPerView] = useState<number>(() => {
    if (typeof window === "undefined") return 3;
    if (window.innerWidth < 680) return 1;
    if (window.innerWidth < 1120) return 2;
    return 3;
  });
  const dragStartX = useRef<number | null>(null);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 680) setPerView(1);
      else if (window.innerWidth < 1120) setPerView(2);
      else setPerView(3);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const totalReviews = testimonials.length;
  const effectivePerView = Math.min(perView, Math.max(1, totalReviews));

  useEffect(() => {
    if (totalReviews <= effectivePerView || reviewsHovered) return;
    const timer = window.setInterval(() => {
      setReviewIdx((i) => (i + 1) % totalReviews);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [totalReviews, effectivePerView, reviewsHovered]);

  const visibleReviews = useMemo(() => {
    if (!totalReviews) return [];
    const list: TestimonialItem[] = [];
    for (let offset = 0; offset < effectivePerView; offset++) {
      list.push(testimonials[(reviewIdx + offset) % totalReviews]);
    }
    return list;
  }, [testimonials, totalReviews, effectivePerView, reviewIdx]);

  const handleNextReview = () => {
    if (!totalReviews) return;
    setReviewIdx((i) => (i + 1) % totalReviews);
  };

  const handlePrevReview = () => {
    if (!totalReviews) return;
    setReviewIdx((i) => (i - 1 + totalReviews) % totalReviews);
  };

  // Video testimonials state
  const videoSlides = useMemo(() => {
    if (videos && videos.length) return videos;
    return testimonials.map((t, i) => ({
      id: `rev-${t.id || i}`,
      clientName: t.name,
      role: t.company || "Verified Client",
      poster: t.image_url || "/client/testimonials/client-rahul.jpg",
      videoUrl: "",
      duration: "01:20",
      quote: t.text,
    }));
  }, [videos, testimonials]);

  const [videoIndex, setVideoIndex] = useState(0);
  const [videoHovered, setVideoHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showCc, setShowCc] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerBoxRef = useRef<HTMLDivElement>(null);

  const totalVideos = videoSlides.length;
  const safeVideoIdx = totalVideos > 0 ? ((videoIndex % totalVideos) + totalVideos) % totalVideos : 0;
  const activeVideo = videoSlides[safeVideoIdx];
  const totalDurationSec = parseDurationSec(activeVideo?.duration || "01:20");

  // Dynamic column count (max 3 columns, max 3 rows = up to 9 cards filling available left space)
  const videoGridCols = totalVideos <= 1 ? 1 : totalVideos <= 4 ? 2 : 3;
  const visibleVideoSlides = videoSlides.slice(0, 9);

  useEffect(() => {
    if (totalVideos <= 1 || videoHovered || isPlaying) return;
    const timer = window.setInterval(() => {
      setVideoIndex((i) => (i + 1) % totalVideos);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [totalVideos, videoHovered, isPlaying]);

  useEffect(() => {
    setCurrentSec(0);
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [safeVideoIdx]);

  useEffect(() => {
    if (!isPlaying) return;
    if (activeVideo?.videoUrl && videoRef.current) {
      videoRef.current.play().catch(() => {});
      return;
    }
    const timer = window.setInterval(() => {
      setCurrentSec((prev) => {
        if (prev + 1 >= totalDurationSec) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeVideo?.videoUrl, totalDurationSec]);

  const handleTogglePlay = () => {
    if (activeVideo?.videoUrl && videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
      return;
    }
    setIsPlaying((p) => !p);
  };

  const handleFullscreen = () => {
    const el = playerBoxRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  };

  const progressPct =
    totalDurationSec > 0 ? Math.min(100, (currentSec / totalDurationSec) * 100) : 0;

  return (
    <section id="ta-client-reviews" className="ta-reviews-page">
      {/* Ambient dot matrices & floating 3D quote bubble */}
      <div className="ta-reviews-dots-tl" aria-hidden="true" />
      <div className="ta-reviews-dots-tr" aria-hidden="true" />
      <img
        data-reviews-quote
        src="/client/testimonials/reviews-quote-3d.png"
        alt=""
        className="ta-reviews-quote-3d ta-float-slow"
        aria-hidden="true"
        loading="lazy"
      />

      <div className="ta-reviews-inner">
        {/* Header */}
        <div data-reviews-header className="ta-reviews-head">
          <div className="ta-work-breadcrumb">
            <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
            <span>Home &gt; About Us &gt; <strong>Client Reviews</strong></span>
          </div>

          <h1 className="ta-reviews-title">
            Client <span className="ta-about-accent">Reviews</span>
          </h1>
          <p className="ta-reviews-sub">What our valuable clients say about our work.</p>

          <div className="ta-reviews-divider" aria-hidden="true">
            <span />
            <div className="ta-reviews-div-badge">
              <Quote className="w-3 h-3 text-white" />
            </div>
            <span />
          </div>
        </div>

        {/* Main Frosted Glass Reviews Showcase — Single-Row Swapping Carousel (No Decor Image) */}
        <div
          data-reviews-shell
          className="ta-reviews-shell"
          onMouseEnter={() => setReviewsHovered(true)}
          onMouseLeave={() => setReviewsHovered(false)}
        >
          <div className="ta-reviews-shell-top">
            <div className="ta-reviews-trust-head">
              <img
                src="/client/testimonials/reviews-shield-3d.png"
                alt=""
                className="ta-reviews-shield-img ta-float-slow"
                loading="lazy"
              />
              <div>
                <h2>
                  Trusted by <span className="ta-about-accent">Global Clients</span>
                </h2>
                <p>Real feedback from partners who built products and systems with TechnoAdviser.</p>
              </div>
            </div>

            <div className="ta-reviews-metrics">
              <div className="ta-reviews-laurel">
                <Award className="w-6 h-6 text-[#F26A1B]" />
                <div>
                  <div className="ta-reviews-metric-val">{avgRating}</div>
                  <div className="ta-reviews-metric-lbl">Average Rating</div>
                </div>
              </div>
              <span className="ta-reviews-metric-div" aria-hidden="true" />
              <div className="ta-reviews-laurel">
                <Award className="w-6 h-6 text-[#F26A1B]" />
                <div>
                  <div className="ta-reviews-metric-val">{testimonials.length}</div>
                  <div className="ta-reviews-metric-lbl">Published Reviews</div>
                </div>
              </div>
            </div>
          </div>

          <div
            className="ta-reviews-carousel-wrap"
            onPointerDown={(e) => {
              dragStartX.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (dragStartX.current === null) return;
              const dx = e.clientX - dragStartX.current;
              dragStartX.current = null;
              if (dx > 40) handlePrevReview();
              else if (dx < -40) handleNextReview();
            }}
          >
            {totalReviews > effectivePerView && (
              <button
                type="button"
                onClick={handlePrevReview}
                aria-label="Previous reviews"
                className="ta-reviews-swap-btn ta-reviews-swap-prev"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <div
              key={reviewIdx}
              className="ta-reviews-single-row"
              style={{
                gridTemplateColumns: `repeat(${effectivePerView}, minmax(0, 1fr))`,
              }}
            >
              {visibleReviews.map((t, idx) => {
                const stars = Math.min(5, Math.max(1, Number(t.rating) || 5));
                return (
                  <div
                    key={`${t.id}-${idx}`}
                    data-review-card
                    data-ta-tilt
                    className="ta-review-card ta-review-swap-card"
                  >
                    <div data-ta-glare className="ta-glare-layer" />
                    <span className="ta-review-corner-accent" aria-hidden="true" />
                    <span className="ta-review-quote-wm" aria-hidden="true">”</span>

                    <div className="ta-review-author">
                      <img
                        src={t.image_url || "/client/testimonials/client-rahul.jpg"}
                        alt={t.name}
                        loading="lazy"
                      />
                      <div>
                        <div className="ta-review-name">{t.name}</div>
                        <div className="ta-review-role">{t.company || "Verified Client"}</div>
                      </div>
                    </div>

                    <div className="ta-review-stars">
                      {Array.from({ length: stars }).map((_, sIdx) => (
                        <Star key={sIdx} className="w-4 h-4" fill="#F26A1B" color="#F26A1B" />
                      ))}
                    </div>

                    <p className="ta-review-text">“{t.text}”</p>
                  </div>
                );
              })}
            </div>

            {totalReviews > effectivePerView && (
              <button
                type="button"
                onClick={handleNextReview}
                aria-label="Next reviews"
                className="ta-reviews-swap-btn ta-reviews-swap-next"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {totalReviews > 1 && (
            <div className="ta-reviews-dots-nav" role="tablist" aria-label="Review slides">
              {testimonials.map((t, idx) => (
                <button
                  key={t.id || idx}
                  type="button"
                  onClick={() => setReviewIdx(idx)}
                  aria-label={`Show review ${idx + 1}`}
                  className={`ta-reviews-dot-pill ${idx === reviewIdx ? "is-active" : ""}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Dedicated Video Reviews Showcase: Left = Dynamic Fitted Videos Grid, Right = Active Preview */}
        {activeVideo && (
          <div
            data-reviews-video-block
            className="ta-reviews-video-shell"
            onMouseEnter={() => setVideoHovered(true)}
            onMouseLeave={() => setVideoHovered(false)}
          >
            <div className="ta-reviews-video-left">
              <div className="ta-reviews-video-info">
                <span className="ta-testi-badge">
                  <Star className="w-3.5 h-3.5" fill="#F26A1B" color="#F26A1B" />
                  Video Testimonials ({totalVideos})
                </span>
                <h3>
                  Watch Real <span className="ta-about-accent">Client Stories</span>
                </h3>
                <p>
                  Select any client story below to preview their journey with TechnoAdviser.
                </p>
              </div>

              <div
                className="ta-reviews-dyn-grid"
                style={{
                  gridTemplateColumns: `repeat(${videoGridCols}, minmax(0, 1fr))`,
                }}
              >
                {visibleVideoSlides.map((vid, idx) => {
                  const active = idx === safeVideoIdx;
                  return (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => {
                        setVideoIndex(idx);
                        setIsPlaying(true);
                      }}
                      className={`ta-reviews-dyn-card ${active ? "is-active" : ""}`}
                    >
                      <div className="ta-reviews-dyn-thumb">
                        <img src={vid.poster} alt={vid.clientName} loading="lazy" />
                        <div className="ta-reviews-dyn-scrim" aria-hidden="true" />
                        <span className="ta-reviews-dyn-play">
                          {active && isPlaying ? (
                            <Pause className="w-4 h-4" fill="#FFFFFF" color="#FFFFFF" />
                          ) : (
                            <Play className="w-4 h-4 ml-0.5" fill="#FFFFFF" color="#FFFFFF" />
                          )}
                        </span>
                        <span className="ta-reviews-dyn-dur">{vid.duration || "01:20"}</span>
                        <div className="ta-reviews-dyn-overlay">
                          <div className="ta-reviews-dyn-name">{vid.clientName}</div>
                          <div className="ta-reviews-dyn-role">{vid.role}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="ta-reviews-video-right">
              <div ref={playerBoxRef} className="ta-testi-player-frame ta-reviews-preview-frame">
                <span className="ta-testi-review-pill">
                  <Star className="w-3 h-3" fill="#F26A1B" color="#F26A1B" />
                  {activeVideo.clientName}
                </span>

                {activeVideo.videoUrl ? (
                  <video
                    ref={videoRef}
                    src={activeVideo.videoUrl}
                    poster={activeVideo.poster}
                    muted={isMuted}
                    playsInline
                    onTimeUpdate={() => {
                      if (videoRef.current) setCurrentSec(videoRef.current.currentTime);
                    }}
                    onEnded={() => setIsPlaying(false)}
                    className="ta-testi-video-media"
                  />
                ) : (
                  <img
                    src={activeVideo.poster}
                    alt={`${activeVideo.clientName} video review`}
                    className={`ta-testi-video-media ${isPlaying ? "ta-testi-kenburns" : ""}`}
                  />
                )}

                {showCc && (
                  <div className="ta-testi-cc-overlay">
                    “{activeVideo.quote || activeVideo.clientName}”
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? "Pause video review" : "Play video review"}
                  className={`ta-testi-center-play ${isPlaying ? "is-playing" : ""}`}
                >
                  {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                </button>

                <div className="ta-testi-controls">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    className="ta-testi-ctrl-btn"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>

                  <span className="ta-testi-time">
                    {formatTime(currentSec)} / {activeVideo.duration}
                  </span>

                  <div
                    className="ta-testi-progress-track"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                      const nextSec = ratio * totalDurationSec;
                      setCurrentSec(nextSec);
                      if (videoRef.current) videoRef.current.currentTime = nextSec;
                    }}
                  >
                    <div className="ta-testi-progress-fill" style={{ width: `${progressPct}%` }} />
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? "Unmute" : "Mute"}
                    className="ta-testi-ctrl-btn"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCc((c) => !c)}
                    aria-label="Toggle captions"
                    className={`ta-testi-cc-btn ${showCc ? "is-active" : ""}`}
                  >
                    CC
                  </button>

                  <button
                    type="button"
                    onClick={handleFullscreen}
                    aria-label="Fullscreen"
                    className="ta-testi-ctrl-btn"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="ta-reviews-video-quote-box">
                <div className="ta-reviews-vq-text">
                  “{activeVideo.quote || `${activeVideo.clientName} — ${activeVideo.role}`}”
                </div>
                <div className="ta-reviews-vq-author">
                  <strong>{activeVideo.clientName}</strong> · {activeVideo.role}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
