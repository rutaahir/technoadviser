import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Home,
  Rocket,
} from "lucide-react";
import { fetchBlogPosts } from "../api/homeApi";
import type { BlogPostItem } from "../types/home";

function formatPostDate(raw?: string | null): string {
  if (!raw) return "Recent";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export const BlogSection: React.FC = () => {
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [pageIdx, setPageIdx] = useState(0);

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

  const perPage = 3;
  const totalPages = Math.max(1, Math.ceil(posts.length / perPage));
  const safePage = pageIdx % totalPages;
  const visiblePosts = posts.slice(safePage * perPage, safePage * perPage + perPage);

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

        {/* 3-Column Blog Carousel Grid */}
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
            {visiblePosts.map((post, idx) => (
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
                  <img
                    src={
                      post.featured_image_url ||
                      post.cover_image_url ||
                      `/client/blog/blog-post-${(idx % 3) + 1}.png`
                    }
                    alt={post.title}
                    loading="lazy"
                  />
                  <span className="ta-blog-date-pill">
                    <Calendar className="w-3 h-3 text-[#F26A1B]" />
                    {formatPostDate(post.published_at || post.created_at)}
                  </span>
                  <span className="ta-blog-cat-pill">
                    {post.category_name || "Technology"}
                  </span>
                </div>

                <div className="ta-blog-card-body">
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
            ))}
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
