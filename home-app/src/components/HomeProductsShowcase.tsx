import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { fetchSaasProducts, type SaasProductItem } from "../api/homeApi";
import { ImageWithFallback } from "./ImageWithFallback";

const FALLBACK_PRODUCTS: SaasProductItem[] = [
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
      "Festival Offers & Promo Engine",
    ],
  },
];

function slugifyProduct(item: SaasProductItem): string {
  const raw = String(item.id || item.name || "product")
    .trim()
    .toLowerCase();
  return raw.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export const HomeProductsShowcase: React.FC = () => {
  const [products, setProducts] = useState<SaasProductItem[]>(FALLBACK_PRODUCTS);
  const [activeIdx, setActiveIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number | null>(null);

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

  const total = products.length;

  useEffect(() => {
    if (total <= 1 || hovered) return;
    const id = window.setInterval(() => {
      const el = trackRef.current;
      if (el) {
        const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
        if (maxScroll > 4 && el.scrollLeft >= maxScroll - 8) {
          setActiveIdx(0);
          return;
        }
      }
      setActiveIdx((prev) => (prev + 1) % total);
    }, 3600);
    return () => window.clearInterval(id);
  }, [total, hovered]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.children[activeIdx] as HTMLElement | undefined;
    if (card) {
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const targetLeft = Math.min(maxScroll, Math.max(0, card.offsetLeft - 12));
      el.scrollTo({
        left: targetLeft,
        behavior: "smooth",
      });
    }
  }, [activeIdx]);

  const step = (dir: -1 | 1) => {
    if (!total) return;
    setActiveIdx((prev) => (prev + dir + total) % total);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(dx) > 42) {
      step(dx < 0 ? 1 : -1);
    }
  };

  if (!total) return null;

  return (
    <section
      id="ta-home-products"
      className="ta-hp-strip"
      aria-label="Our SaaS Products"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="ta-hp-inner">
        <div className="ta-hp-head">
          <div className="ta-hp-head-left">
            <span className="ta-hp-badge">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Our SaaS Products</span>
            </span>
            <h2 className="ta-hp-title">
              Ready-to-Scale <span>Digital Products</span>
            </h2>
          </div>

          <div className="ta-hp-head-controls">
            <div className="ta-hp-nav-btns">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous product"
                className="ta-hp-nav-btn"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next product"
                className="ta-hp-nav-btn"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <a href="/products" className="ta-hp-all-link">
              <span>All Products</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div
          ref={trackRef}
          className="ta-hp-track"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          {products.map((product, idx) => {
            const slug = slugifyProduct(product);
            const hasImg = product.image && product.image !== "/placeholder.svg";
            const accent = product.accent || "#F26A1B";
            return (
              <a
                key={product.id || product.name}
                href={`/products/${slug}`}
                className={`ta-hp-card ${idx === activeIdx ? "is-active" : ""}`}
                style={{ "--hp-accent": accent } as React.CSSProperties}
                onMouseEnter={() => setActiveIdx(idx)}
              >
                <div className="ta-hp-thumb">
                  <span className="ta-hp-cat">{product.category}</span>
                  {hasImg ? (
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="ta-hp-img"
                      loading="lazy"
                      showLoader
                    />
                  ) : (
                    <div className="ta-hp-thumb-fallback">
                      <span>{product.name}</span>
                    </div>
                  )}
                </div>

                <div className="ta-hp-body">
                  <div className="ta-hp-card-top">
                    <h3>{product.name}</h3>
                    <span className="ta-hp-arrow">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="ta-hp-tagline">{product.tagline}</p>
                  <ul className="ta-hp-highlights">
                    {(product.highlights || []).slice(0, 2).map((h) => (
                      <li key={h}>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#F26A1B] flex-shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </a>
            );
          })}
        </div>

        <div className="ta-hp-dots">
          {products.map((p, idx) => (
            <button
              key={p.id || idx}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Show ${p.name}`}
              className={`ta-hp-dot ${idx === activeIdx ? "is-active" : ""}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
