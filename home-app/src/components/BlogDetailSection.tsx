import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Calendar, Home, Tag } from "lucide-react";
import { fetchBlogPosts } from "../api/homeApi";
import type { BlogPostItem } from "../types/home";

interface BlogDetailSectionProps {
  slug: string;
}

function formatDate(raw?: string | null): string {
  if (!raw) return "Recent";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export const BlogDetailSection: React.FC<BlogDetailSectionProps> = ({ slug }) => {
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchBlogPosts()
      .then((list) => {
        if (active && Array.isArray(list)) setPosts(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const post = useMemo(() => {
    const clean = slug.replace(/^\/+|\/+$/g, "").toLowerCase();
    return (
      posts.find((p) => (p.slug || "").toLowerCase() === clean) ||
      posts.find((p) => String(p.id) === clean) ||
      posts[0]
    );
  }, [posts, slug]);

  const related = useMemo(() => {
    if (!post) return [];
    return posts.filter((p) => p.id !== post.id).slice(0, 3);
  }, [posts, post]);

  return (
    <section id="ta-blog-detail" className="ta-detail-page">
      <div className="ta-detail-body" style={{ paddingTop: 36 }}>
        <div className="ta-work-breadcrumb" style={{ marginBottom: 18 }}>
          <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
          <a href="/home">Home</a>
          <span>&gt;</span>
          <a href="/blog">Blog</a>
          <span>&gt;</span>
          <strong>{post?.title || "Article"}</strong>
        </div>

        {loading && !post ? (
          <div className="ta-blog-detail-shell" style={{ textAlign: "center", padding: 60 }}>
            Loading article...
          </div>
        ) : post ? (
          <article className="ta-blog-detail-shell">
            <div className="ta-blog-detail-meta">
              <span className="ta-blog-cat-pill">
                <Tag className="w-3 h-3" />
                {post.category_name || "Technology"}
              </span>
              <span className="ta-blog-detail-date">
                <Calendar className="w-3.5 h-3.5 text-[#F26A1B]" />
                {formatDate(post.published_at || post.created_at)}
              </span>
            </div>

            <h1 className="ta-blog-detail-title">{post.title}</h1>

            {(post.cover_image_url || post.featured_image_url) && (
              <div className="ta-blog-detail-cover">
                <img
                  src={post.cover_image_url || post.featured_image_url || ""}
                  alt={post.title}
                />
              </div>
            )}

            <div className="ta-blog-detail-content">
              {post.excerpt && <p className="ta-blog-detail-lead">{post.excerpt}</p>}
              {post.content ? (
                <div
                  className="ta-blog-detail-prose"
                  dangerouslySetInnerHTML={{ __html: post.content }}
                />
              ) : (
                <p>
                  TechnoAdviser builds scalable web, mobile, eCommerce, and enterprise software
                  solutions designed for measurable growth. Contact our team to explore how we can
                  support your upcoming digital roadmap.
                </p>
              )}
            </div>

            <div className="ta-blog-detail-footer">
              <a href="/blog" className="ta-btn-secondary">
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Blog</span>
              </a>
              <a href="/contact-us" className="ta-btn-primary">
                <span>Discuss Your Project</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </article>
        ) : (
          <div className="ta-blog-detail-shell" style={{ textAlign: "center", padding: 60 }}>
            <h2>Article not found</h2>
            <a href="/blog" className="ta-btn-primary" style={{ marginTop: 16 }}>
              Back to Blog
            </a>
          </div>
        )}

        {related.length > 0 && (
          <div className="ta-detail-related" style={{ marginTop: 42 }}>
            <div className="ta-detail-related-head">
              <h3>
                More <span className="ta-about-accent">Articles</span>
              </h3>
              <a href="/blog" className="ta-srv-viewall-link">
                All Articles <ArrowRight className="w-4 h-4" />
              </a>
            </div>
            <div className="ta-work-detail-rel-grid">
              {related.map((r) => {
                const imgSrc = r.cover_image_url || r.featured_image_url;
                return (
                  <a key={r.id} href={`/blog/${r.slug}`} className="ta-work-detail-rel-card">
                    {imgSrc && (
                      <div className="ta-work-detail-rel-img">
                        <img src={imgSrc} alt={r.title} loading="lazy" />
                      </div>
                    )}
                    <div className="ta-work-detail-rel-meta">
                      <span className="ta-work-detail-rel-cat">{r.category_name || "Insights"}</span>
                      <h4>{r.title}</h4>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
