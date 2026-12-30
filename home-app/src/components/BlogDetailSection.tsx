import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  Home,
  Tag,
  X,
} from "lucide-react";
import { fetchBlogPosts } from "../api/homeApi";
import type { BlogPostItem } from "../types/home";
import { ShareButton } from "./ShareButton";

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
  const rootRef = useRef<HTMLElement | null>(null);
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [galleryPaused, setGalleryPaused] = useState(false);
  const [lightboxList, setLightboxList] = useState<string[] | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState(0);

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

  const bannerSrc = post?.banner_image_url || post?.featured_image_url || post?.cover_image_url || "";

  const galleryImages = useMemo(() => {
    if (!post) return [];
    const list: string[] = [];
    const primary = post.featured_image_url || post.cover_image_url;
    if (primary && primary !== post.banner_image_url) list.push(primary);
    if (Array.isArray(post.gallery_images)) {
      post.gallery_images.forEach((u) => {
        if (u && !list.includes(u)) list.push(u);
      });
    }
    return list;
  }, [post]);

  useEffect(() => {
    setActiveGalleryIdx(0);
  }, [post?.id]);

  useEffect(() => {
    if (!post || !rootRef.current) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-bdet-anim]",
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.09, ease: "power3.out", clearProps: "transform" }
      );
    }, rootRef);
    return () => ctx.revert();
  }, [post?.id]);

  useEffect(() => {
    if (galleryImages.length <= 1 || galleryPaused || lightboxList) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActiveGalleryIdx((prev) => (prev + 1) % galleryImages.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [galleryImages.length, galleryPaused, lightboxList]);

  useEffect(() => {
    if (!lightboxList) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxList(null);
      else if (lightboxList.length > 1 && e.key === "ArrowLeft") {
        setLightboxIdx((prev) => (prev - 1 + lightboxList.length) % lightboxList.length);
      } else if (lightboxList.length > 1 && e.key === "ArrowRight") {
        setLightboxIdx((prev) => (prev + 1) % lightboxList.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxList]);

  const openLightbox = (images: string[], idx = 0) => {
    if (!images.length) return;
    setLightboxList(images);
    setLightboxIdx(idx);
  };

  const related = useMemo(() => {
    if (!post) return [];
    return posts.filter((p) => p.id !== post.id).slice(0, 3);
  }, [posts, post]);

  return (
    <section ref={rootRef} id="ta-blog-detail" className="ta-detail-page ta-blog-detail-clean">
      <div className="ta-detail-body" style={{ paddingTop: 28 }}>
        <div data-bdet-anim className="ta-work-breadcrumb" style={{ marginBottom: 18 }}>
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
          <article className="ta-blog-detail-open">
            <div data-bdet-anim className="ta-blog-detail-meta">
              <span className="ta-blog-cat-pill">
                <Tag className="w-3 h-3" />
                {post.category_name || "Technology"}
              </span>
              <span className="ta-blog-detail-date">
                <Calendar className="w-3.5 h-3.5 text-[#F26A1B]" />
                {formatDate(post.published_at || post.created_at)}
              </span>
            </div>

            <h1 data-bdet-anim className="ta-blog-detail-title">{post.title}</h1>

            {(bannerSrc || galleryImages.length > 0) && (
              <div
                data-bdet-anim
                className={`ta-blog-media-showcase ${bannerSrc && galleryImages.length > 0 ? "is-two-col" : "is-single"}`}
              >
                {/* Left Side: Banner Image */}
                {bannerSrc && (
                  <div className="ta-blog-banner-card">
                    <div
                      className="ta-blog-banner-frame"
                      onClick={() => openLightbox([bannerSrc, ...galleryImages.filter((g) => g !== bannerSrc)], 0)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          openLightbox([bannerSrc, ...galleryImages.filter((g) => g !== bannerSrc)], 0);
                        }
                      }}
                    >
                      <img src={bannerSrc} alt={`${post.title} banner`} />
                      <button
                        type="button"
                        className="ta-blog-view-img-btn"
                        aria-label="View image"
                        title="View image"
                        onClick={(e) => {
                          e.stopPropagation();
                          openLightbox([bannerSrc, ...galleryImages.filter((g) => g !== bannerSrc)], 0);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Right Side: Auto-Swapping Multiple Images + Thumbnails */}
                {galleryImages.length > 0 && (
                  <div
                    className="ta-blog-gallery-card"
                    onMouseEnter={() => setGalleryPaused(true)}
                    onMouseLeave={() => setGalleryPaused(false)}
                  >
                    <div
                      className="ta-blog-gallery-stage"
                      onClick={() => openLightbox(galleryImages, activeGalleryIdx % galleryImages.length)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          openLightbox(galleryImages, activeGalleryIdx % galleryImages.length);
                        }
                      }}
                    >
                      {galleryImages.map((imgUrl, idx) => (
                        <img
                          key={`${imgUrl}-${idx}`}
                          src={imgUrl}
                          alt={`${post.title} image ${idx + 1}`}
                          className={`ta-blog-stage-img ${idx === activeGalleryIdx % galleryImages.length ? "is-active" : ""}`}
                        />
                      ))}

                      <button
                        type="button"
                        className="ta-blog-view-img-btn"
                        aria-label="View image"
                        title="View image"
                        onClick={(e) => {
                          e.stopPropagation();
                          openLightbox(galleryImages, activeGalleryIdx % galleryImages.length);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {galleryImages.length > 1 && (
                        <>
                          <button
                            type="button"
                            className="ta-blog-stage-arrow is-prev"
                            aria-label="Previous image"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveGalleryIdx(
                                (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                              );
                            }}
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            className="ta-blog-stage-arrow is-next"
                            aria-label="Next image"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveGalleryIdx((prev) => (prev + 1) % galleryImages.length);
                            }}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>

                    {galleryImages.length > 1 && (
                      <div className="ta-blog-thumbs-strip" role="list" aria-label="Article gallery thumbnails">
                        {galleryImages.map((imgUrl, idx) => (
                          <button
                            key={`${imgUrl}-thumb-${idx}`}
                            type="button"
                            onClick={() => setActiveGalleryIdx(idx)}
                            className={`ta-blog-strip-thumb ${idx === activeGalleryIdx % galleryImages.length ? "is-active" : ""}`}
                            aria-label={`View image ${idx + 1}`}
                          >
                            <img src={imgUrl} alt="" loading="lazy" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div data-bdet-anim className="ta-blog-detail-content">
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

            <div data-bdet-anim className="ta-blog-detail-footer">
              <a href="/blog" className="ta-btn-secondary">
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Blog</span>
              </a>
              <ShareButton title={post.title} description={post.excerpt || ""} />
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
            <div className="ta-blog-rel-grid">
              {related.map((r) => {
                const imgSrc = r.cover_image_url || r.featured_image_url;
                return (
                  <a key={r.id} href={`/blog/${r.slug}`} className="ta-blog-rel-card">
                    {imgSrc && (
                      <div className="ta-blog-rel-img">
                        <img src={imgSrc} alt={r.title} loading="lazy" />
                      </div>
                    )}
                    <div className="ta-blog-rel-meta">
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
      {lightboxList && (
        <div
          className="ta-pdet-lightbox"
          onClick={() => setLightboxList(null)}
          role="dialog"
          aria-modal="true"
          aria-label="View blog image"
        >
          <button
            type="button"
            className="ta-pdet-lightbox-close"
            onClick={() => setLightboxList(null)}
            aria-label="Close image preview"
          >
            <X className="w-5 h-5" />
          </button>
          {lightboxList.length > 1 && (
            <>
              <button
                type="button"
                className="ta-pdet-lightbox-nav is-prev"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((prev) => (prev - 1 + lightboxList.length) % lightboxList.length);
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
                  setLightboxIdx((prev) => (prev + 1) % lightboxList.length);
                }}
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
          <div className="ta-pdet-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxList[lightboxIdx % lightboxList.length]} alt={post?.title || "Article image"} />
          </div>
        </div>
      )}
    </section>
  );
};
