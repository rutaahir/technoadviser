import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
  Home,
  Rocket,
  RotateCcw,
  Search,
} from "lucide-react";
import { fetchBlogPosts } from "../api/homeApi";
import type { BlogPostItem } from "../types/home";
import { ImageWithFallback } from "./ImageWithFallback";

function formatPostDate(raw?: string | null): string {
  if (!raw) return "Recent";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function getPostTimestamp(post: BlogPostItem): number {
  const raw = post.published_at || post.created_at;
  if (!raw) return 0;
  const ms = new Date(raw).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

type DatePeriod = "all" | "7d" | "30d" | "6m" | "year";
type SortOrder = "newest" | "oldest" | "az";

export const BlogSection: React.FC = () => {
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [pageIdx, setPageIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [datePeriod, setDatePeriod] = useState<DatePeriod>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  useEffect(() => {
    let active = true;
    fetchBlogPosts()
      .then((rows) => {
        if (active) setPosts(rows);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      const cat = (p.category_name || "Technology").trim();
      if (cat) set.add(cat);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const now = Date.now();
    const currentYear = new Date().getFullYear();

    const list = posts.filter((post) => {
      const cat = (post.category_name || "Technology").trim();
      if (selectedCategory !== "all" && cat !== selectedCategory) return false;

      if (q) {
        const hay = `${post.title} ${post.excerpt || ""} ${cat}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (datePeriod !== "all") {
        const ts = getPostTimestamp(post);
        if (!ts) return false;
        if (datePeriod === "7d" && now - ts > 7 * 86400000) return false;
        if (datePeriod === "30d" && now - ts > 30 * 86400000) return false;
        if (datePeriod === "6m" && now - ts > 183 * 86400000) return false;
        if (datePeriod === "year" && new Date(ts).getFullYear() !== currentYear) return false;
      }

      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortOrder === "az") {
        return (a.title || "").localeCompare(b.title || "");
      }
      const ta = getPostTimestamp(a);
      const tb = getPostTimestamp(b);
      return sortOrder === "oldest" ? ta - tb : tb - ta;
    });
    return sorted;
  }, [posts, searchQuery, selectedCategory, datePeriod, sortOrder]);

  useEffect(() => {
    setPageIdx(0);
  }, [searchQuery, selectedCategory, datePeriod, sortOrder]);

  const hasActiveFilter =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    datePeriod !== "all" ||
    sortOrder !== "newest";

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setDatePeriod("all");
    setSortOrder("newest");
  };

  const perPage = 6;
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / perPage));
  const safePage = pageIdx % totalPages;
  const visiblePosts = filteredPosts.slice(safePage * perPage, safePage * perPage + perPage);

  return (
    <section id="ta-blog-page" className="ta-blog-page">
      {/* Ambient dot grids, left script & right laptop */}
      <div className="ta-blog-dots-tl" aria-hidden="true" />
      <div className="ta-blog-dots-mr" aria-hidden="true" />

      <div className="ta-blog-script-tl ta-float-alt" aria-hidden="true">
        <div className="ta-script">
          Stay Updated
          <br />
          with TechnoAdviser
        </div>
      </div>

      <div data-blog-laptop className="ta-blog-laptop-tr">
        <img src="/client/blog/blog-hero-laptop.png" alt="Tech Insights" loading="lazy" />
      </div>

      <div className="ta-blog-inner">
        {/* Header */}
        <div data-blog-header className="ta-blog-head">
          <div className="ta-work-breadcrumb">
            <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
            <span>Home &gt; <strong>Blog</strong></span>
          </div>

          <h1 className="ta-blog-title">
            <span className="ta-clients-title-accent">
              Blog
              <svg className="ta-clients-swoosh" viewBox="0 0 120 14" fill="none" aria-hidden="true">
                <path
                  d="M3 10 Q 60 2, 117 8"
                  stroke="#F26A1B"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="ta-blog-sub">
            Notes on delivery, performance, and product engineering—published from our CMS.
          </p>

          <div className="ta-reviews-divider" aria-hidden="true">
            <span />
            <div className="ta-reviews-div-badge">
              <Rocket className="w-3.5 h-3.5 text-white" />
            </div>
            <span />
          </div>
        </div>

        {/* Filter Bar matching Work & Products */}
        <div className="ta-blog-filter-bar">
          <div className="ta-work-search-wrap">
            <Search className="w-4 h-4 text-[#94A3B8]" />
            <input
              type="text"
              className="ta-work-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search blog articles"
            />
          </div>

          <div className="ta-blog-filter-controls">
            <div className="ta-blog-select-wrap">
              <Filter className="w-3.5 h-3.5 text-[#F26A1B]" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="ta-blog-select-wrap">
              <Calendar className="w-3.5 h-3.5 text-[#F26A1B]" />
              <select
                value={datePeriod}
                onChange={(e) => setDatePeriod(e.target.value as DatePeriod)}
                aria-label="Filter by date period"
              >
                <option value="all">All Time</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="6m">Last 6 Months</option>
                <option value="year">This Year</option>
              </select>
            </div>

            <div className="ta-blog-select-wrap">
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                aria-label="Sort articles"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="az">Title A–Z</option>
              </select>
            </div>

            {hasActiveFilter && (
              <button type="button" onClick={clearFilters} className="ta-blog-clear-btn">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Blog Grid */}
        <div className="ta-blog-carousel">
          {totalPages > 1 && (
            <button
              type="button"
              onClick={() => setPageIdx((p) => (p - 1 + totalPages) % totalPages)}
              aria-label="Previous posts"
              className="ta-blog-nav-btn ta-blog-nav-prev"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <div className="ta-blog-grid">
            {visiblePosts.length > 0 ? (
              visiblePosts.map((post, idx) => {
                const pubLabel = formatPostDate(post.published_at || post.created_at);
                const imgSrc =
                  post.banner_image_url ||
                  post.featured_image_url ||
                  post.cover_image_url ||
                  `/client/blog/blog-post-${(idx % 3) + 1}.png`;
                return (
                  <a
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    data-blog-card
                    data-ta-tilt
                    className="ta-blog-card"
                  >
                    <div data-ta-glare className="ta-glare-layer" />
                    <span className="ta-car-perk-corner" aria-hidden="true" />

                    <div className="ta-blog-thumb">
                      <ImageWithFallback src={imgSrc} alt={post.title} loading="lazy" />
                      <span className="ta-blog-date-pill">
                        <Calendar className="w-3 h-3 text-[#F26A1B]" />
                        {pubLabel}
                      </span>
                      <span className="ta-blog-cat-pill">
                        {post.category_name || "Technology"}
                      </span>
                    </div>

                    <div className="ta-blog-card-body">
                      <div className="ta-blog-pub-meta">
                        <Calendar className="w-3.5 h-3.5 text-[#F26A1B]" />
                        <span>Published: {pubLabel}</span>
                      </div>
                      <h3>{post.title}</h3>
                      <p>{post.excerpt || "Read full article from TechnoAdviser engineering."}</p>
                      <span className="ta-solp-card-link">
                        Read More
                        <span className="ta-solp-arrow-dot">
                          <ArrowRight className="w-3 h-3 text-white" />
                        </span>
                      </span>
                    </div>
                  </a>
                );
              })
            ) : (
              <div className="ta-work-empty" style={{ gridColumn: "1 / -1" }}>
                No articles matched your filter. Click <strong>Clear</strong> to view all posts.
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <button
              type="button"
              onClick={() => setPageIdx((p) => (p + 1) % totalPages)}
              aria-label="Next posts"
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
