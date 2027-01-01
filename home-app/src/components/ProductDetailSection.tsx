import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Home,
  Layers,
  Maximize2,
  Play,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import {
  fetchSaasProducts,
  normalizeExternalUrl,
  type SaasProductItem,
  type SaasProductMediaVideo,
} from "../api/homeApi";
import { ShareButton } from "./ShareButton";

function extractYoutubeId(url: string): string | null {
  const m = String(url || "").match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
  );
  return m ? m[1] : null;
}

interface ProductDetailSectionProps {
  slug: string;
}

const DEFAULT_PRODUCTS: SaasProductItem[] = [
  {
    id: "quesols",
    name: "Quesols",
    category: "Queue & Token SaaS",
    tagline: "Smart Queue & Customer Flow Automation",
    description:
      "Eliminate waiting-room friction with real-time digital tokens, live counter displays, automated SMS/WhatsApp alerts, and multi-branch queue analytics.",
    accent: "#F26A1B",
    image: "/placeholder.svg",
    demoUrl: "/contact-us",
    highlights: [
      "Digital Token & Live TV Display",
      "WhatsApp & SMS Turn Alerts",
      "Multi-Branch Counter Routing",
      "Wait-Time & Staff Analytics",
    ],
  },
  {
    id: "bizpot",
    name: "Bizpot",
    category: "Business Platform",
    tagline: "One Platform. Endless Business Possibilities.",
    description:
      "A scalable business listing and discovery ecosystem connecting verified local enterprises, service providers, and customers with smart search and lead capture.",
    accent: "#2563EB",
    image: "/uploads/images/technoadviser-bizpot.png",
    demoUrl: "/contact-us",
    highlights: [
      "Verified Business Directory",
      "Geo & Category Smart Search",
      "Direct Lead & Enquiry Inbox",
      "Featured Brand Promotions",
    ],
  },
  {
    id: "coinsnnotes",
    name: "Coinsnnotes",
    category: "Specialty Marketplace",
    tagline: "Numismatics, Collectibles & Rare Currency Hub",
    description:
      "Purpose-built digital platform for collectors and dealers to catalog, authenticate, showcase, and trade rare coins, banknotes, and heritage collectibles.",
    accent: "#D97706",
    image: "/placeholder.svg",
    demoUrl: "/contact-us",
    highlights: [
      "Structured Coin & Note Catalog",
      "Rarity, Era & Grade Filters",
      "Secure Collector Marketplace",
      "High-Resolution Zoom Gallery",
    ],
  },
  {
    id: "gujju-ni-dukan",
    name: "Gujju Ni Dukan",
    category: "Commerce SaaS",
    tagline: "Modern Regional & D2C Online Storefront",
    description:
      "A fast, mobile-first commerce platform crafted for authentic regional brands, featuring effortless product discovery, GST billing, and seamless checkout.",
    accent: "#16A34A",
    image: "/placeholder.svg",
    demoUrl: "/contact-us",
    highlights: [
      "Mobile-First Shopping UX",
      "Instant Cart & COD / UPI Pay",
      "Order & Inventory Tracking",
      "Festival Offers & Promo Engine",
    ],
  },
];

const ARCHITECTURE_PILLARS = [
  {
    icon: Zap,
    title: "High-Speed Cloud Architecture",
    text: "Engineered for sub-second responses, smooth real-time updates, and zero-downtime scaling.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise-Grade Security",
    text: "Role-based access control, encrypted APIs, and automated database backups built in.",
  },
  {
    icon: Layers,
    title: "Tailored Branding & Workflows",
    text: "White-label ready and customizable around your exact operational rules and UI.",
  },
];

export const ProductDetailSection: React.FC<ProductDetailSectionProps> = ({ slug }) => {
  const [products, setProducts] = useState<SaasProductItem[]>(DEFAULT_PRODUCTS);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [sliderPaused, setSliderPaused] = useState(false);
  const [activeVideo, setActiveVideo] = useState<SaasProductMediaVideo | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchSaasProducts()
      .then((items) => {
        if (active && items.length > 0) setProducts(items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const normSlug = slug.trim().toLowerCase();
  const product =
    products.find(
      (p) =>
        p.id.toLowerCase() === normSlug ||
        p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === normSlug
    ) || products[0];

  const slideImages = useMemo(() => {
    const imgs = (product.images || [])
      .filter((im) => im && im.url && im.visible !== false)
      .map((im) => im.url);
    if (imgs.length > 0) return imgs;
    return [product.image || "/placeholder.svg"];
  }, [product]);

  const visibleVideos = useMemo(
    () => (product.videos || []).filter((v) => v && v.url && v.visible !== false),
    [product]
  );

  useEffect(() => {
    setSlideIdx(0);
  }, [product.id, slideImages.length]);

  useEffect(() => {
    if (slideImages.length <= 1 || sliderPaused || previewOpen) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slideImages.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [slideImages.length, sliderPaused, previewOpen]);

  useEffect(() => {
    if (!previewOpen && !activeVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewOpen(false);
        setActiveVideo(null);
      } else if (previewOpen && slideImages.length > 1) {
        if (e.key === "ArrowLeft") {
          setSlideIdx((prev) => (prev - 1 + slideImages.length) % slideImages.length);
        } else if (e.key === "ArrowRight") {
          setSlideIdx((prev) => (prev + 1) % slideImages.length);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewOpen, activeVideo, slideImages.length]);

  const currentSlide = slideImages[slideIdx % slideImages.length] || "/placeholder.svg";

  const others = products.filter((p) => p.id !== product.id);
  const accent = product.accent || "#F26A1B";
  const resolvedDemoUrl = normalizeExternalUrl(product.demoUrl) || "/contact-us";
  const isExternalDemo = /^https?:\/\//i.test(resolvedDemoUrl);

  return (
    <section id="ta-product-detail" className="ta-pdet-page">
      {/* Ambient Hero */}
      <div className="ta-pdet-hero">
        <div className="ta-work-dots-tl" aria-hidden="true" />
        <div className="ta-work-dots-tr" aria-hidden="true" />

        <div className="ta-pdet-inner">
          <div className="ta-pdet-crumb-row">
            <div className="ta-work-breadcrumb" style={{ marginBottom: 0 }}>
              <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
              <span>
                <a href="/" style={{ color: "inherit", textDecoration: "none" }}>
                  Home
                </a>{" "}
                &gt;{" "}
                <a href="/products" style={{ color: "inherit", textDecoration: "none" }}>
                  Products
                </a>{" "}
                &gt; <strong>{product.name}</strong>
              </span>
            </div>

            <a href="/products" className="ta-pdet-back-link">
              <ArrowLeft className="w-4 h-4" />
              <span>All Products</span>
            </a>
          </div>

          <div className="ta-pdet-hero-grid">
            <div data-pdet-hero className="ta-pdet-hero-copy">
              <div className="ta-pdet-badge" style={{ borderColor: `${accent}44` }}>
                <Sparkles className="w-3.5 h-3.5" style={{ color: accent }} />
                <span>{product.category}</span>
              </div>

              <h1 className="ta-pdet-title">{product.name}</h1>

              {product.tagline && (
                <div className="ta-pdet-tagline" style={{ color: accent }}>
                  {product.tagline}
                </div>
              )}

              <p className="ta-pdet-desc">{product.description}</p>

              <div className="ta-pdet-actions">
                <a
                  href={resolvedDemoUrl}
                  target={isExternalDemo ? "_blank" : undefined}
                  rel={isExternalDemo ? "noopener noreferrer" : undefined}
                  data-magnetic
                  className="ta-btn-primary ta-cta-glow"
                >
                  <span>{isExternalDemo ? "Open Live Product" : "Request Live Demo"}</span>
                  {isExternalDemo ? (
                    <ExternalLink className="w-4 h-4" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </a>

                <a href="/contact-us" className="ta-pdet-sec-btn">
                  <span>Get Custom Pricing</span>
                </a>

                <ShareButton title={product.name} description={product.tagline || product.description} />
              </div>

              <div className="ta-pdet-trust-strip">
                <span><Zap className="w-3.5 h-3.5" style={{ color: accent }} /> Fast Deployment</span>
                <span><ShieldCheck className="w-3.5 h-3.5" style={{ color: accent }} /> Enterprise Security</span>
                <span><Layers className="w-3.5 h-3.5" style={{ color: accent }} /> White-Label Ready</span>
              </div>
            </div>

            {/* Interactive Browser Mockup with Image Slider & Fullscreen Zoom */}
            <div
              data-pdet-visual
              className="ta-pdet-visual-wrap"
              onMouseEnter={() => setSliderPaused(true)}
              onMouseLeave={() => setSliderPaused(false)}
            >
              <div
                className="ta-pdet-visual-glow"
                style={{ background: `radial-gradient(circle, ${accent}26 0%, transparent 70%)` }}
                aria-hidden="true"
              />
              <div
                className="ta-pdet-browser"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (slideImages.length <= 1) return;
                  if (e.key === "ArrowLeft") {
                    setSlideIdx((prev) => (prev - 1 + slideImages.length) % slideImages.length);
                  } else if (e.key === "ArrowRight") {
                    setSlideIdx((prev) => (prev + 1) % slideImages.length);
                  }
                }}
              >
                <div className="ta-pdet-browser-bar">
                  <div className="ta-pdet-dots">
                    <span style={{ background: "#EF4444" }} />
                    <span style={{ background: "#F59E0B" }} />
                    <span style={{ background: "#22C55E" }} />
                  </div>
                  <div className="ta-pdet-url">{product.id}.technoadviser.com</div>
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(true)}
                    className="ta-pdet-zoom-btn"
                    title="Expand full preview"
                    aria-label="Expand full preview"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div
                  className="ta-pdet-browser-viewport ta-pdet-slider-viewport"
                  onClick={() => setPreviewOpen(true)}
                  onTouchStart={(e) => {
                    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
                  }}
                  onTouchEnd={(e) => {
                    if (touchStartX.current === null || slideImages.length <= 1) return;
                    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
                    touchStartX.current = null;
                    if (Math.abs(dx) > 40) {
                      setSlideIdx((prev) =>
                        dx < 0
                          ? (prev + 1) % slideImages.length
                          : (prev - 1 + slideImages.length) % slideImages.length
                      );
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === "Enter") setPreviewOpen(true); }}
                  title="Click to expand"
                >
                  {slideImages.map((src, i) => (
                    <img
                      key={`${src}-${i}`}
                      src={src}
                      alt={`${product.name} screenshot ${i + 1}`}
                      className={`ta-pdet-slide-img ${i === slideIdx % slideImages.length ? "is-active" : ""}`}
                    />
                  ))}
                  {slideImages.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="ta-pdet-slide-arrow is-prev"
                        aria-label="Previous image"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSlideIdx((prev) => (prev - 1 + slideImages.length) % slideImages.length);
                        }}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        className="ta-pdet-slide-arrow is-next"
                        aria-label="Next image"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSlideIdx((prev) => (prev + 1) % slideImages.length);
                        }}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <div className="ta-pdet-slide-dots" onClick={(e) => e.stopPropagation()}>
                        {slideImages.map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            aria-label={`Go to slide ${i + 1}`}
                            className={`ta-pdet-slide-dot ${i === slideIdx % slideImages.length ? "is-active" : ""}`}
                            onClick={() => setSlideIdx(i)}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Project Videos Marquee / Row (hidden when no videos) */}
      {visibleVideos.length > 0 && (
        <div className="ta-pdet-videos-band">
          <div className="ta-pdet-inner">
            <div className="ta-pdet-sec-head">
              <div className="ta-script" style={{ fontSize: 22, color: "#F26A1B" }}>
                Product Walkthroughs
              </div>
              <h2>
                <span className="ta-shimmer-text">{product.name}</span> Video Demos
              </h2>
            </div>
          </div>

          {visibleVideos.length <= 3 ? (
            <div className="ta-pdet-inner">
              <div className="ta-pdet-vid-row">
                {visibleVideos.map((vid, idx) => {
                  const ytId = vid.type === "youtube" ? extractYoutubeId(vid.url) : null;
                  return (
                    <button
                      key={`${vid.url}-${idx}`}
                      type="button"
                      className="ta-pdet-vid-card"
                      onClick={() => setActiveVideo(vid)}
                    >
                      <div className="ta-pdet-vid-thumb">
                        {ytId ? (
                          <img
                            src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                            alt={vid.title || product.name}
                            loading="lazy"
                          />
                        ) : (
                          <video src={vid.url} muted playsInline preload="metadata" />
                        )}
                        <span className="ta-pdet-vid-play">
                          <Play className="w-5 h-5" fill="#fff" />
                        </span>
                      </div>
                      <div className="ta-pdet-vid-title">{vid.title || `${product.name} Demo`}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="ta-pdet-vid-marquee">
              <div className="ta-pdet-vid-track">
                {[...visibleVideos, ...visibleVideos].map((vid, idx) => {
                  const ytId = vid.type === "youtube" ? extractYoutubeId(vid.url) : null;
                  return (
                    <button
                      key={`${vid.url}-${idx}`}
                      type="button"
                      className="ta-pdet-vid-card"
                      onClick={() => setActiveVideo(vid)}
                    >
                      <div className="ta-pdet-vid-thumb">
                        {ytId ? (
                          <img
                            src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                            alt={vid.title || product.name}
                            loading="lazy"
                          />
                        ) : (
                          <video src={vid.url} muted playsInline preload="metadata" />
                        )}
                        <span className="ta-pdet-vid-play">
                          <Play className="w-5 h-5" fill="#fff" />
                        </span>
                      </div>
                      <div className="ta-pdet-vid-title">{vid.title || `${product.name} Demo`}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Key Capabilities & Architecture */}
      <div className="ta-pdet-inner ta-pdet-body">
        {product.highlights && product.highlights.length > 0 && (
          <div className="ta-pdet-section">
            <div className="ta-pdet-sec-head">
              <div className="ta-script" style={{ fontSize: 22, color: "#F26A1B" }}>
                Core Capabilities
              </div>
              <h2>
                Built for <span className="ta-shimmer-text">{product.name}</span> Workflows
              </h2>
            </div>

            <div className="ta-pdet-feat-row">
              {product.highlights.map((feat, idx) => (
                <div key={feat} data-pdet-card className="ta-pdet-feat-card ta-pdet-feat-card--row">
                  <span className="ta-pdet-feat-num">{idx + 1 < 10 ? `0${idx + 1}` : idx + 1}</span>
                  <div className="ta-pdet-feat-ico">
                    <CheckCircle2 className="w-5 h-5" style={{ color: accent }} />
                  </div>
                  <h3>{feat}</h3>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="ta-pdet-section" style={{ marginTop: 34 }}>
          <div className="ta-pdet-pillars-grid">
            {ARCHITECTURE_PILLARS.map((pil) => {
              const PIcon = pil.icon;
              return (
                <div key={pil.title} data-pdet-card className="ta-pdet-pillar-card">
                  <div className="ta-pdet-pillar-ico">
                    <PIcon className="w-5 h-5 text-[#F26A1B]" />
                  </div>
                  <h3>{pil.title}</h3>
                  <p>{pil.text}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Other Products */}
        {others.length > 0 && (
          <div className="ta-pdet-section" style={{ marginTop: 42 }}>
            <div className="ta-pdet-sec-head">
              <div className="ta-script" style={{ fontSize: 22, color: "#F26A1B" }}>
                Explore More
              </div>
              <h2>
                Other Flagship <span className="ta-shimmer-text">Products</span>
              </h2>
            </div>

            <div className="ta-pdet-others-grid">
              {others.map((op) => (
                <a
                  key={op.id}
                  href={`/products/${op.id}`}
                  data-pdet-card
                  className="ta-pdet-other-card"
                >
                  <div className="ta-pdet-other-thumb">
                    <img src={op.image || "/placeholder.svg"} alt={op.name} loading="lazy" />
                  </div>
                  <div className="ta-pdet-other-info">
                    <span className="ta-pdet-other-cat">{op.category}</span>
                    <strong>{op.name}</strong>
                    <span className="ta-pdet-other-go">
                      View Details <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
        {/* Focused Closing CTA */}
        <div data-pdet-card className="ta-pdet-cta-band">
          <div>
            <span className="ta-pdet-cta-eyebrow">Ready to Get Started?</span>
            <h3>Launch {product.name} for your organization</h3>
            <p>Book a personalized walkthrough with our engineering team and explore custom deployment options.</p>
          </div>
          <a href="/contact-us" data-magnetic className="ta-btn-primary ta-cta-glow">
            <span>Schedule a Demo</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Fullscreen Screenshot Lightbox */}
      {previewOpen && (
        <div
          className="ta-pdet-lightbox"
          onClick={() => setPreviewOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} full preview`}
        >
          <button
            type="button"
            className="ta-pdet-lightbox-close"
            onClick={() => setPreviewOpen(false)}
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
          {slideImages.length > 1 && (
            <>
              <button
                type="button"
                className="ta-pdet-lightbox-nav is-prev"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIdx((prev) => (prev - 1 + slideImages.length) % slideImages.length);
                }}
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                className="ta-pdet-lightbox-nav is-next"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIdx((prev) => (prev + 1) % slideImages.length);
                }}
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
          <div className="ta-pdet-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <img src={currentSlide} alt={product.name} />
          </div>
        </div>
      )}

      {/* Video Player Popup */}
      {activeVideo && (
        <div
          className="ta-pdet-lightbox"
          onClick={() => setActiveVideo(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title || `${product.name} video`}
        >
          <button
            type="button"
            className="ta-pdet-lightbox-close"
            onClick={() => setActiveVideo(null)}
            aria-label="Close video"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="ta-pdet-vid-modal" onClick={(e) => e.stopPropagation()}>
            {activeVideo.type === "youtube" ? (
              <iframe
                src={`https://www.youtube.com/embed/${extractYoutubeId(activeVideo.url)}?autoplay=1&rel=0`}
                title={activeVideo.title || product.name}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video src={activeVideo.url} controls autoPlay playsInline />
            )}
          </div>
        </div>
      )}
    </section>
  );
};
