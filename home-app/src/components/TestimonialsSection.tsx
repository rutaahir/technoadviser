import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Globe,
  Handshake,
  Maximize2,
  Pause,
  Play,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import type {
  TestimonialItem,
  TestimonialsSectionConfig,
  TestimonialVideoItem,
} from "../types/home";

interface TestimonialsSectionProps {
  config?: TestimonialsSectionConfig;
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

const STAT_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  handshake: Handshake,
  trophy: Trophy,
  globe: Globe,
};

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  config,
  testimonials,
  videos: videosProp,
}) => {
  const sectionConfig: TestimonialsSectionConfig = useMemo(
    () =>
      config || {
        badge: "Client Testimonials",
        headlineBefore: "What Our Valuable",
        headlineAccent: "Customers",
        headlineAfter: "Say",
        subtext:
          "Real experiences. Real success stories. Hear from our valued clients about their journey with TechnoAdviser.",
        stats: [
          { icon: "handshake", value: "600+", label: "Projects Delivered" },
          { icon: "trophy", value: "99%", label: "Client Satisfaction" },
          { icon: "globe", value: "30+", label: "Countries Served" },
        ],
        videos: [],
      },
    [config]
  );

  // 1. Independent Reviews List (from /api/testimonials)
  const reviewSlides = useMemo(() => {
    if (testimonials.length) {
      return testimonials.map((item) => ({
        id: item.id,
        name: item.name,
        company: item.company || "Verified Client",
        text: item.text,
        image: item.image_url || "/client/testimonials/client-rahul.jpg",
        rating: Math.min(5, Math.max(1, Number(item.rating) || 5)),
      }));
    }
    return sectionConfig.videos.map((v, i) => ({
      id: i + 1,
      name: v.clientName,
      company: v.role,
      text: v.quote,
      image: v.poster,
      rating: 5,
    }));
  }, [testimonials, sectionConfig.videos]);

  // 2. Independent Video Reviews List (from /api/settings/review-videos)
  const videoSlides = useMemo(() => {
    const src = videosProp && videosProp.length ? videosProp : sectionConfig.videos;
    return src.map((v, i) => ({
      id: v.id || `vid-${i}`,
      clientName: v.clientName,
      role: v.role || "Customer Review",
      poster: v.poster || "/client/testimonials/client-rahul.jpg",
      videoUrl: v.videoUrl || "",
      duration: v.duration || "01:24",
      quote: v.quote || "",
    }));
  }, [videosProp, sectionConfig.videos]);

  // Separate states for Review Slider & Video Slider
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewHovered, setReviewHovered] = useState(false);

  const [videoIndex, setVideoIndex] = useState(0);
  const [videoHovered, setVideoHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showCc, setShowCc] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const playerBoxRef = useRef<HTMLDivElement>(null);

  const totalReviews = reviewSlides.length;
  const safeReviewIdx = totalReviews > 0 ? ((reviewIndex % totalReviews) + totalReviews) % totalReviews : 0;
  const activeReview = reviewSlides[safeReviewIdx];
  const prevReview = totalReviews > 0 ? reviewSlides[(safeReviewIdx - 1 + totalReviews) % totalReviews] : undefined;
  const nextReview = totalReviews > 0 ? reviewSlides[(safeReviewIdx + 1) % totalReviews] : undefined;

  const totalVideos = videoSlides.length;
  const safeVideoIdx = totalVideos > 0 ? ((videoIndex % totalVideos) + totalVideos) % totalVideos : 0;
  const activeVideo = videoSlides[safeVideoIdx];
  const totalDurationSec = parseDurationSec(activeVideo?.duration || "01:24");

  // Auto-rotate Reviews Slider every 4.5s (paused on hover)
  useEffect(() => {
    if (totalReviews <= 1 || reviewHovered) return;
    const timer = window.setInterval(() => {
      setReviewIndex((i) => (i + 1) % totalReviews);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [totalReviews, reviewHovered]);

  // Auto-rotate Video Slider every 4.2s (paused on hover or while actively playing)
  useEffect(() => {
    if (totalVideos <= 1 || videoHovered || isPlaying) return;
    const timer = window.setInterval(() => {
      setVideoIndex((i) => (i + 1) % totalVideos);
    }, 4200);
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
          if (totalVideos > 1) {
            setVideoIndex((i) => (i + 1) % totalVideos);
          }
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeVideo?.videoUrl, totalDurationSec, totalVideos]);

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
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const goPrevReview = () => setReviewIndex((i) => (i - 1 + totalReviews) % Math.max(1, totalReviews));
  const goNextReview = () => setReviewIndex((i) => (i + 1) % Math.max(1, totalReviews));

  const goPrevVideo = () => setVideoIndex((i) => (i - 1 + totalVideos) % Math.max(1, totalVideos));
  const goNextVideo = () => setVideoIndex((i) => (i + 1) % Math.max(1, totalVideos));

  if (!totalReviews && !totalVideos) return null;

  const progressPct =
    totalDurationSec > 0 ? Math.min(100, (currentSec / totalDurationSec) * 100) : 0;

  return (
    <section id="ta-testimonials" className="ta-testi">
      <div className="ta-testi-wave-tl" aria-hidden="true" />
      <div className="ta-testi-wave-bl" aria-hidden="true" />
      <div className="ta-testi-wave-br" aria-hidden="true" />
      <div className="ta-testi-dots-tr" aria-hidden="true" />
      <svg className="ta-testi-arc" viewBox="0 0 600 180" fill="none" aria-hidden="true">
        <path
          d="M10 160 Q 280 95, 590 8"
          stroke="url(#taTestiArcGrad)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="taTestiArcGrad" x1="0" y1="160" x2="590" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F26A1B" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#F26A1B" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.15" />
          </linearGradient>
        </defs>
      </svg>

      <div className="ta-testi-inner">
        {/* Top Row: Heading Left + Floating Stats Pill Right */}
        <div className="ta-testi-top-row">
          <div data-testi-header className="ta-testi-head">
            <span className="ta-testi-badge">
              <Star className="w-3.5 h-3.5" fill="#F26A1B" color="#F26A1B" />
              {sectionConfig.badge}
            </span>

            <h2 className="ta-testi-title">
              <span>{sectionConfig.headlineBefore}</span>
              <br />
              <span className="ta-testi-title-accent">
                {sectionConfig.headlineAccent}
                <svg className="ta-testi-swoosh" viewBox="0 0 240 14" fill="none" aria-hidden="true">
                  <path
                    d="M3 10 Q 120 2, 237 8"
                    stroke="#F26A1B"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeOpacity="0.85"
                  />
                </svg>
              </span>{" "}
              <span>{sectionConfig.headlineAfter}</span>
            </h2>

            <p className="ta-testi-sub">{sectionConfig.subtext}</p>
          </div>

          <div data-testi-stats className="ta-testi-stats-pill">
            {sectionConfig.stats.map((st, idx) => {
              const IconComp = STAT_ICON_MAP[st.icon] || Star;
              return (
                <React.Fragment key={st.label}>
                  {idx > 0 && <span className="ta-testi-stat-div" aria-hidden="true" />}
                  <div className="ta-testi-stat-item">
                    <span className="ta-testi-stat-icon">
                      <IconComp className="w-6 h-6" />
                    </span>
                    <div>
                      <div className="ta-testi-stat-val">{st.value}</div>
                      <div className="ta-testi-stat-lbl">{st.label}</div>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Stage (Independent Review Slider + Independent Video Slider) */}
        <div className="ta-testi-stage">
          {/* Left: Independent 3D Stacked Reviews Slider */}
          {activeReview && (
            <div
              data-testi-cards
              className="ta-testi-carousel-wrap"
              onMouseEnter={() => setReviewHovered(true)}
              onMouseLeave={() => setReviewHovered(false)}
            >
              <button
                type="button"
                onClick={goPrevReview}
                aria-label="Previous testimonial"
                className="ta-testi-nav-btn ta-testi-nav-prev"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="ta-testi-deck">
                {prevReview && totalReviews > 1 && (
                  <button
                    type="button"
                    onClick={goPrevReview}
                    className="ta-testi-card ta-testi-card-left"
                    aria-label={`View review by ${prevReview.name}`}
                  >
                    <div className="ta-testi-quote-mark">“</div>
                    <p className="ta-testi-card-text">{prevReview.text}</p>
                    <div className="ta-testi-card-author">
                      <img src={prevReview.image} alt={prevReview.name} />
                      <div>
                        <div className="ta-testi-author-name">{prevReview.name}</div>
                        <div className="ta-testi-author-role">{prevReview.company}</div>
                      </div>
                    </div>
                    <div className="ta-testi-stars">
                      {Array.from({ length: prevReview.rating }).map((_, s) => (
                        <Star key={s} className="w-3.5 h-3.5" fill="#F26A1B" color="#F26A1B" />
                      ))}
                    </div>
                  </button>
                )}

                <div key={activeReview.id} data-ta-tilt className="ta-testi-card ta-testi-card-center">
                  <div data-ta-glare className="ta-glare-layer" />
                  <span className="ta-testi-verified">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified Client
                  </span>
                  <div className="ta-testi-quote-mark">“</div>
                  <p className="ta-testi-card-text">{activeReview.text}</p>
                  <div className="ta-testi-card-author">
                    <img src={activeReview.image} alt={activeReview.name} />
                    <div>
                      <div className="ta-testi-author-name">{activeReview.name}</div>
                      <div className="ta-testi-author-role">{activeReview.company}</div>
                    </div>
                  </div>
                  <div className="ta-testi-stars">
                    {Array.from({ length: activeReview.rating }).map((_, s) => (
                      <Star key={s} className="w-4 h-4" fill="#F26A1B" color="#F26A1B" />
                    ))}
                  </div>
                </div>

                {nextReview && totalReviews > 2 && (
                  <button
                    type="button"
                    onClick={goNextReview}
                    className="ta-testi-card ta-testi-card-right"
                    aria-label={`View review by ${nextReview.name}`}
                  >
                    <div className="ta-testi-quote-mark">“</div>
                    <p className="ta-testi-card-text">{nextReview.text}</p>
                    <div className="ta-testi-card-author">
                      <img src={nextReview.image} alt={nextReview.name} />
                      <div>
                        <div className="ta-testi-author-name">{nextReview.name}</div>
                        <div className="ta-testi-author-role">{nextReview.company}</div>
                      </div>
                    </div>
                    <div className="ta-testi-stars">
                      {Array.from({ length: nextReview.rating }).map((_, s) => (
                        <Star key={s} className="w-3.5 h-3.5" fill="#F26A1B" color="#F26A1B" />
                      ))}
                    </div>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={goNextReview}
                aria-label="Next testimonial"
                className="ta-testi-nav-btn ta-testi-nav-next"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Right: Independent Video Reviews Slider */}
          {activeVideo && (
            <div
              data-testi-video
              className="ta-testi-video-area"
              onMouseEnter={() => setVideoHovered(true)}
              onMouseLeave={() => setVideoHovered(false)}
            >
              <div ref={playerBoxRef} className="ta-testi-player-frame">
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
                    onEnded={() => {
                      setIsPlaying(false);
                      if (totalVideos > 1) {
                        setVideoIndex((i) => (i + 1) % totalVideos);
                      }
                    }}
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
                    “{activeVideo.quote || `${activeVideo.clientName} — ${activeVideo.role}`}”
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

              <div className="ta-testi-thumbs-col">
                <button
                  type="button"
                  onClick={goPrevVideo}
                  aria-label="Previous video"
                  className="ta-testi-thumb-arrow"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>

                <div className="ta-testi-thumbs-list">
                  {videoSlides.slice(0, 4).map((vid, idx) => (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => setVideoIndex(idx)}
                      aria-label={`Play review by ${vid.clientName}`}
                      className={`ta-testi-thumb-item ${idx === safeVideoIdx ? "is-active" : ""}`}
                    >
                      <img src={vid.poster} alt={vid.clientName} loading="lazy" />
                      <span className="ta-testi-thumb-play">
                        <Play className="w-3 h-3" fill="#FFFFFF" color="#FFFFFF" />
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={goNextVideo}
                  aria-label="Next video"
                  className="ta-testi-thumb-arrow"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Pagination Dots for Reviews Slider */}
        <div className="ta-testi-dots-bar">
          <span className="ta-testi-dots-line" aria-hidden="true" />
          <div className="ta-testi-dots">
            {reviewSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setReviewIndex(idx)}
                aria-label={`Go to review ${idx + 1}`}
                className={`ta-testi-dot ${idx === safeReviewIdx ? "is-active" : ""}`}
              />
            ))}
          </div>
          <span className="ta-testi-dots-line" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
};
