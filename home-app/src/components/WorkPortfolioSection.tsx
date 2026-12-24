import React, { useMemo, useState } from "react";
import {
  Building2,
  Calendar,
  ExternalLink,
  Globe,
  Home,
  LayoutGrid,
  MapPin,
  Search,
  Trophy,
  X,
} from "lucide-react";
import type { PortfolioProject } from "../types/home";

interface WorkPortfolioSectionProps {
  projects: PortfolioProject[];
}

export const WorkPortfolioSection: React.FC<WorkPortfolioSectionProps> = ({ projects }) => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.category) {
        p.category.split(",").forEach((c) => {
          const trimmed = c.trim();
          if (trimmed) set.add(trimmed);
        });
      }
    });
    return ["All", ...Array.from(set)];
  }, [projects]);

  const countries = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.country) {
        const trimmed = p.country.trim();
        if (trimmed) set.add(trimmed);
      }
    });
    return ["All", ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      if (selectedCategory !== "All") {
        const cats = (p.category || "").toLowerCase();
        if (!cats.includes(selectedCategory.toLowerCase())) return false;
      }
      if (selectedCountry !== "All") {
        if ((p.country || "").trim().toLowerCase() !== selectedCountry.toLowerCase()) return false;
      }
      if (q) {
        const hay = `${p.title} ${p.description || ""} ${p.description_title || ""} ${p.category || ""} ${p.tags || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, selectedCategory, selectedCountry, searchQuery]);

  const handleClear = () => {
    setSelectedCategory("All");
    setSelectedCountry("All");
    setSearchQuery("");
  };

  return (
    <section id="ta-work-portfolio" className="ta-work-page">
      {/* Ambient dot grids & curved waves */}
      <div className="ta-work-dots-tl" aria-hidden="true" />
      <div className="ta-work-dots-tr" aria-hidden="true" />
      <div className="ta-work-dots-bl" aria-hidden="true" />

      {/* Left & Right Transparent 3D Visuals */}
      <div data-work-side="left" className="ta-work-side ta-work-side-left">
        <img
          src="/client/portfolio/work-laptop-3d.png"
          alt=""
          className="ta-float-slow"
          loading="lazy"
        />
      </div>
      <div data-work-side="right" className="ta-work-side ta-work-side-right">
        <img
          src="/client/portfolio/work-cloud-3d.png"
          alt=""
          className="ta-float-alt"
          loading="lazy"
        />
      </div>

      <div className="ta-work-inner">
        {/* Header */}
        <div data-work-header className="ta-work-head">
          <div className="ta-work-breadcrumb">
            <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
            <span>Home &gt; About Us &gt; <strong>Portfolio</strong></span>
          </div>

          <h1 className="ta-work-title">
            Work{" "}
            <span className="ta-work-title-accent">
              Portfolio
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
          <div className="ta-work-sub">Technoadviser - Client portfolio</div>

          {/* Info Pill */}
          <div className="ta-work-meta-pill">
            <span className="ta-work-meta-trophy">
              <Trophy className="w-4 h-4 text-[#F26A1B]" />
            </span>
            <span className="ta-work-meta-item">
              <Calendar className="w-3.5 h-3.5 text-[#F26A1B]" /> Started in 2014
            </span>
            <span className="ta-work-meta-sep">|</span>
            <span className="ta-work-meta-item">
              <Building2 className="w-3.5 h-3.5 text-[#F26A1B]" /> Registered as Pvt. Ltd. in 2015
            </span>
            <span className="ta-work-meta-sep">|</span>
            <span className="ta-work-meta-item">
              <MapPin className="w-3.5 h-3.5 text-[#F26A1B]" /> Ahmedabad, India
            </span>
          </div>

          <div className="ta-work-intro-row">
            <span className="ta-work-intro-line" aria-hidden="true" />
            <p className="ta-work-intro">
              We create visually stunning web and mobile applications that support real business growth
              with reliable deployment and long-term support.
            </p>
            <span className="ta-work-intro-line" aria-hidden="true" />
          </div>
        </div>

        {/* Interactive Filter Bar */}
        <div data-work-filters className="ta-work-filter-bar">
          <span className="ta-work-filter-badge">
            <LayoutGrid className="w-4 h-4" />
            FILTERS
          </span>

          <div className="ta-work-select-wrap">
            <Building2 className="w-4 h-4 text-[#F26A1B]" />
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="ta-work-select"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "Category" : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="ta-work-select-wrap">
            <Globe className="w-4 h-4 text-[#F26A1B]" />
            <select
              aria-label="Filter by country"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="ta-work-select"
            >
              {countries.map((cty) => (
                <option key={cty} value={cty}>
                  {cty === "All" ? "Country" : cty}
                </option>
              ))}
            </select>
          </div>

          <div className="ta-work-search-wrap">
            <Search className="w-4 h-4 text-[#64748B]" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="ta-work-search-input"
            />
          </div>

          <button type="button" onClick={handleClear} className="ta-work-clear-btn">
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>

        {/* 4-Column Dynamic Database Projects Grid */}
        <div className="ta-work-grid">
          {filtered.length > 0 ? (
            filtered.map((project) => {
              const firstCat = project.category?.split(",")[0]?.trim() || "Project";
              const href = `/portfolio-items/${project.id}`;
              return (
                <a
                  key={project.id}
                  href={href}
                  data-work-card
                  data-ta-tilt
                  className="ta-work-card"
                >
                  <div data-ta-glare className="ta-glare-layer" />
                  <span className="ta-work-card-wave" aria-hidden="true" />

                  <div className="ta-work-card-top">
                    <span className="ta-work-cat-pill">{firstCat}</span>
                    {project.country && (
                      <span className="ta-work-country-pill">{project.country}</span>
                    )}
                  </div>

                  <div className="ta-work-thumb">
                    <img
                      src={project.thumbnail_url || "/placeholder.svg"}
                      alt={project.title}
                      loading="lazy"
                    />
                  </div>

                  <div className="ta-work-card-foot">
                    <span className="ta-work-title-pill">
                      <LayoutGrid className="w-3.5 h-3.5 text-[#F26A1B]" />
                      {project.title}
                    </span>
                    <span className="ta-work-ext-btn">
                      <ExternalLink className="w-4 h-4 text-[#0F1B4D]" />
                    </span>
                  </div>
                </a>
              );
            })
          ) : (
            <div className="ta-work-empty">
              No projects matched your filter. Click <strong>Clear</strong> to view all projects.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
