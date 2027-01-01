import React, { useMemo, useState } from "react";
import {
  Building2,
  ExternalLink,
  Globe,
  Home,
  LayoutGrid,
  Search,
  X,
} from "lucide-react";
import type { PortfolioProject } from "../types/home";
import { ImageWithFallback } from "./ImageWithFallback";

interface WorkPortfolioSectionProps {
  projects: PortfolioProject[];
}

const COUNTRY_ISO_FALLBACK: Record<string, string> = {
  india: "in", in: "in", bharat: "in",
  usa: "us", us: "us", "united states": "us", "united states of america": "us",
  uk: "gb", gb: "gb", "united kingdom": "gb", "great britain": "gb", england: "gb",
  uae: "ae", ae: "ae", "united arab emirates": "ae", dubai: "ae",
  australia: "au", au: "au",
  canada: "ca", ca: "ca",
  germany: "de", de: "de",
  france: "fr", fr: "fr",
  spain: "es", es: "es",
  italy: "it", it: "it",
  netherlands: "nl", nl: "nl",
  norway: "no", no: "no",
  sweden: "se", se: "se",
  switzerland: "ch", ch: "ch",
  brazil: "br", br: "br",
  oman: "om", om: "om",
  moldova: "md", md: "md",
  morocco: "ma", ma: "ma",
  singapore: "sg", sg: "sg",
  japan: "jp", jp: "jp",
  china: "cn", cn: "cn",
  "south korea": "kr", kr: "kr",
  "saudi arabia": "sa", sa: "sa",
  qatar: "qa", qa: "qa",
  "new zealand": "nz", nz: "nz",
  "south africa": "za", za: "za",
  congo: "cg", cg: "cg", "republic of the congo": "cg",
  "dr congo": "cd", drc: "cd", cd: "cd", "democratic republic of the congo": "cd",
};

const ISO_TO_FULL_COUNTRY: Record<string, string> = {
  in: "India",
  us: "United States",
  gb: "United Kingdom",
  ae: "United Arab Emirates",
  au: "Australia",
  ca: "Canada",
  de: "Germany",
  fr: "France",
  es: "Spain",
  it: "Italy",
  nl: "Netherlands",
  no: "Norway",
  se: "Sweden",
  ch: "Switzerland",
  br: "Brazil",
  om: "Oman",
  md: "Moldova",
  ma: "Morocco",
  sg: "Singapore",
  jp: "Japan",
  cn: "China",
  kr: "South Korea",
  sa: "Saudi Arabia",
  qa: "Qatar",
  nz: "New Zealand",
  za: "South Africa",
  cg: "Republic of the Congo",
  cd: "DR Congo",
};

function normalizeCountryName(country?: string | null): string {
  if (!country) return "";
  const trimmed = country.trim();
  if (!trimmed) return "";
  const iso = COUNTRY_ISO_FALLBACK[trimmed.toLowerCase()];
  if (iso && ISO_TO_FULL_COUNTRY[iso]) {
    return ISO_TO_FULL_COUNTRY[iso];
  }
  return trimmed;
}

function resolveCountryFlagUrl(country?: string | null, countryFlag?: string | null): string | null {
  if (countryFlag && countryFlag.trim()) return countryFlag.trim();
  if (!country) return null;
  const iso = COUNTRY_ISO_FALLBACK[country.trim().toLowerCase()];
  return iso ? `https://flagcdn.com/w160/${iso}.png` : null;
}

export const WorkPortfolioSection: React.FC<WorkPortfolioSectionProps> = ({ projects }) => {
  const [selectedType, setSelectedType] = useState("All");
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
      const full = normalizeCountryName(p.country);
      if (full) set.add(full);
    });
    return ["All", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const pType = (p.project_type || "website").toLowerCase() === "mobile_app" ? "mobile_app" : "website";
      if (selectedType !== "All" && pType !== selectedType) return false;
      if (selectedCategory !== "All") {
        const cats = (p.category || "").toLowerCase();
        if (!cats.includes(selectedCategory.toLowerCase())) return false;
      }
      if (selectedCountry !== "All") {
        const full = normalizeCountryName(p.country).toLowerCase();
        if (full !== selectedCountry.toLowerCase()) return false;
      }
      if (q) {
        const hay = `${p.title} ${p.description || ""} ${p.description_title || ""} ${p.category || ""} ${p.tags || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, selectedType, selectedCategory, selectedCountry, searchQuery]);

  const handleClear = () => {
    setSelectedType("All");
    setSelectedCategory("All");
    setSelectedCountry("All");
    setSearchQuery("");
  };

  return (
    <section id="ta-work-portfolio" className="ta-work-page">
      {/* Ambient dot grids */}
      <div className="ta-work-dots-tl" aria-hidden="true" />
      <div className="ta-work-dots-tr" aria-hidden="true" />
      <div className="ta-work-dots-bl" aria-hidden="true" />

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

          <div className="ta-work-intro-row" style={{ marginTop: 14 }}>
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
            <LayoutGrid className="w-4 h-4 text-[#F26A1B]" />
            <select
              aria-label="Filter by project type"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="ta-work-select"
            >
              <option value="All">All Types</option>
              <option value="website">Website</option>
              <option value="mobile_app">Mobile Application</option>
            </select>
          </div>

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
              const projSlug =
                (project as { slug?: string }).slug ||
                project.title
                  .toLowerCase()
                  .replace(/[0-9]+/g, " ")
                  .replace(/[^a-z]+/g, "-")
                  .replace(/^-+|-+$/g, "") ||
                String(project.id);
              const isMobileApp = (project.project_type || "website").toLowerCase() === "mobile_app";
              const mobileSlug = projSlug.startsWith("app-") ? projSlug : `app-${projSlug}`;
              const href = isMobileApp ? `/mobile-apps/${mobileSlug}` : `/portfolio-items/${projSlug}`;
              const flagUrl = resolveCountryFlagUrl(project.country, project.country_flag);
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
                    {(flagUrl || project.country) && (
                      <span
                        className="ta-work-flag-badge"
                        title={project.country || "Country"}
                        aria-label={project.country || "Country"}
                      >
                        {flagUrl ? (
                          <img src={flagUrl} alt={project.country || "Country flag"} loading="lazy" />
                        ) : (
                          <Globe className="w-4 h-4 text-[#F26A1B]" />
                        )}
                      </span>
                    )}
                  </div>

                  {isMobileApp ? (
                    <div className="ta-work-mobile-thumb">
                      <div className="ta-work-phone-frame">
                        <div className="ta-work-phone-notch" aria-hidden="true" />
                        <div className="ta-work-phone-screen">
                          <ImageWithFallback
                            src={project.thumbnail_url || "/api/uploads/images/mobile-app-demo-screen.jpg"}
                            alt={project.title}
                            loading="lazy"
                          />
                        </div>
                        <div className="ta-work-phone-homebar" aria-hidden="true" />
                      </div>
                    </div>
                  ) : (
                    <div className="ta-work-thumb">
                      <ImageWithFallback
                        src={project.thumbnail_url}
                        alt={project.title}
                        loading="lazy"
                      />
                    </div>
                  )}

                  <div className="ta-work-card-foot">
                    <div className="ta-work-title-wrap">
                      <span className="ta-work-card-accent" aria-hidden="true" />
                      <h3 className="ta-work-title-text" title={project.title}>
                        {project.title}
                      </h3>
                    </div>
                    <span className="ta-work-ext-btn" aria-hidden="true">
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
