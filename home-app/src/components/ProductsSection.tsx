import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Home,
  Layers,
  LayoutGrid,
  Search,
  X,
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

export const ProductsSection: React.FC = () => {
  const [products, setProducts] = useState<SaasProductItem[]>(FALLBACK_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [pageIdx, setPageIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 767px)").matches : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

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

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category.trim());
    });
    return ["All", ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== "All" && p.category.trim().toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.category} ${p.tagline} ${p.description} ${(p.highlights || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleClear = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    setPageIdx(0);
  };

  useEffect(() => {
    setPageIdx(0);
  }, [selectedCategory, searchQuery]);

  const visibleCount = isMobile ? Math.min(1, filtered.length) : Math.min(4, filtered.length);
  const canSwap = filtered.length > 1;
  const visibleProducts = useMemo(() => {
    if (filtered.length === 0) return [];
    const start = pageIdx % filtered.length;
    return Array.from(
      { length: visibleCount },
      (_, offset) => filtered[(start + offset) % filtered.length]
    );
  }, [filtered, pageIdx, visibleCount]);

  useEffect(() => {
    if (!canSwap || hovered) return;
    const id = window.setInterval(() => {
      setPageIdx((p) => (p + 1) % filtered.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, [canSwap, filtered.length, hovered]);

  return (
    <section id="ta-products-page" className="ta-work-page">
      <div className="ta-work-dots-tl" aria-hidden="true" />
      <div className="ta-work-dots-tr" aria-hidden="true" />
      <div className="ta-work-dots-bl" aria-hidden="true" />

      <div className="ta-work-inner">
        {/* Work-Style Header */}
        <div data-work-header className="ta-work-head">
          <div className="ta-work-breadcrumb">
            <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
            <span>
              Home &gt; <strong>Products</strong>
            </span>
          </div>

          <h1 className="ta-work-title">
            Our{" "}
            <span className="ta-work-title-accent">
              Products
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

          <div className="ta-work-intro-row" style={{ marginTop: 14 }}>
            <span className="ta-work-intro-line" aria-hidden="true" />
            <p className="ta-work-intro">
              Purpose-built SaaS platforms engineered by TechnoAdviser for real-world scale,
              speed, and measurable business growth.
            </p>
            <span className="ta-work-intro-line" aria-hidden="true" />
          </div>
        </div>

        {/* Work-Style Interactive Filter Bar */}
        <div data-work-filters className="ta-work-filter-bar">
          <span className="ta-work-filter-badge">
            <LayoutGrid className="w-4 h-4" />
            FILTERS
          </span>

          <div className="ta-work-select-wrap">
            <Layers className="w-4 h-4 text-[#F26A1B]" />
            <select
              aria-label="Filter by category"
              className="ta-work-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "Category" : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="ta-work-search-wrap">
            <Search className="w-4 h-4 text-[#64748B]" />
            <input
              type="text"
              className="ta-work-search-input"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <button type="button" onClick={handleClear} className="ta-work-clear-btn">
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>

        {/* 4-Column Dynamic Database Product Cards Carousel with Hover-Scroll Preview */}
        <div
          className="ta-blog-carousel"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {canSwap && (
            <button
              type="button"
              onClick={() => setPageIdx((p) => (p - 1 + filtered.length) % filtered.length)}
              aria-label="Previous products"
              className="ta-blog-nav-btn ta-blog-nav-prev"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <div className="ta-work-grid">
            {visibleProducts.length > 0 ? (
              visibleProducts.map((prod) => (
                <a
                  key={prod.id}
                  href={`/products/${prod.id}`}
                  data-prod-card
                  data-ta-tilt
                  className="ta-work-card ta-prod-work-card"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <div data-ta-glare className="ta-glare-layer" />
                  <span className="ta-work-card-wave" aria-hidden="true" />

                  <div className="ta-work-card-top">
                    <span className="ta-work-cat-pill">{prod.category}</span>
                  </div>

                  {/* Hover-Scroll Website Preview Viewport */}
                  <div className="ta-prod-scroll-thumb">
                    <ImageWithFallback
                      src={prod.image}
                      alt={prod.name}
                      loading="lazy"
                      showLoader
                    />
                  </div>

                  {/* Product Details */}
                  <div className="ta-prod-work-body">
                    <h2 className="ta-prod-work-name">{prod.name}</h2>
                    {prod.tagline && (
                      <div
                        className="ta-prod-work-tagline"
                        style={{ color: prod.accent || "#F26A1B" }}
                      >
                        {prod.tagline}
                      </div>
                    )}
                    <p className="ta-prod-work-desc ta-prod-desc-clamp">{prod.description}</p>
                    <span className="ta-prod-view-more-link">
                      <span>View More</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    {prod.highlights && prod.highlights.length > 0 && (
                      <ul className="ta-prod-work-list">
                        {prod.highlights.slice(0, 4).map((h) => (
                          <li key={h}>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#F26A1B] flex-shrink-0" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="ta-work-card-foot ta-prod-card-foot">
                    <span className="ta-prod-details-btn">
                      <span className="ta-prod-details-btn-left">
                        <LayoutGrid className="w-4 h-4" />
                        <span>View Details</span>
                      </span>
                      <span className="ta-prod-details-btn-arrow" aria-hidden="true">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </span>
                  </div>
                </a>
              ))
            ) : (
              <div className="ta-work-empty">
                No products matched your filter. Click <strong>Clear</strong> to view all products.
              </div>
            )}
          </div>

          {canSwap && (
            <button
              type="button"
              onClick={() => setPageIdx((p) => (p + 1) % filtered.length)}
              aria-label="Next products"
              className="ta-blog-nav-btn ta-blog-nav-next"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
