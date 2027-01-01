import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  Apple,
  Atom,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  Boxes,
  Braces,
  Briefcase,
  Building2,
  CalendarCheck,
  ChevronDown,
  Code2,
  Cpu,
  Database,
  Download,
  FileCode2,
  FileText,
  Flame,
  FolderKanban,
  Gauge,
  GitBranch,
  Globe,
  GraduationCap,
  Handshake,
  HeartPulse,
  Home,
  Hotel,
  Images,
  Layers,
  LayoutTemplate,
  Megaphone,
  MessageSquareQuote,
  Network,
  Newspaper,
  Package,
  Palette,
  PenTool,
  Phone,
  Plane,
  Printer,
  Radio,
  Scissors,
  Search,
  Server,
  Settings,
  Share2,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Store,
  Tablet,
  Target,
  Terminal,
  TrendingUp,
  Truck,
  Users,
  Utensils,
  Wrench,
  X,
  Zap,
} from "lucide-react";

interface ClassicNavbarProps {
  currentPath: string;
}

const TOP_LINKS = [
  { label: "Home", href: "/", menu: null as "about" | "services" | "solutions" | null },
  { label: "About US", href: "/about-us", menu: "about" as const },
  { label: "Products", href: "/products", menu: null },
  { label: "Services", href: "/service", menu: "services" as const },
  { label: "Solutions", href: "/solutions", menu: "solutions" as const },
  { label: "Career", href: "/career", menu: null },
  { label: "Blog", href: "/blog", menu: null },
];

const ABOUT_ITEMS = [
  { label: "Company", href: "/company", icon: Building2 },
  { label: "Team Gallery", href: "/team-gallery", icon: Images },
  { label: "Download Company Profile", href: "/download-company-profile", icon: Download },
  { label: "Our Clients", href: "/our-clients", icon: Handshake },
  { label: "Work", href: "/work", icon: FolderKanban },
  { label: "Client Reviews", href: "/client-reviews", icon: MessageSquareQuote },
];

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  // Solutions
  "corporate website": Building2,
  "multi-level marketing": Network,
  "ecommerce portals": ShoppingCart,
  ecatalogue: BookOpen,
  erp: Boxes,
  crm: Handshake,
  "utility mobile app": Smartphone,
  "restaurant management": Utensils,
  "inventory management": Package,
  "education online": GraduationCap,
  "appointment management": CalendarCheck,
  "hospital management": HeartPulse,
  "tours & travel management": Plane,
  "real estate management": Home,
  "saloon management": Scissors,
  "delivery management": Truck,
  "hotel management": Hotel,
  "apartment management": Building2,
  "document management": FileText,
  "online printing solution": Printer,
  "live audio-video streaming": Radio,
  // Services: Web Development
  wordpress: LayoutTemplate,
  laravel: Flame,
  "core php": FileCode2,
  "ai-ml": Bot,
  codeigniter: Braces,
  python: Terminal,
  "react js": Atom,
  "node js": Server,
  // Services: Ecommerce
  woocommerce: ShoppingCart,
  magento: Store,
  shopify: ShoppingBag,
  // Services: Mobile Application
  android: Smartphone,
  flutter: Sparkles,
  ios: Apple,
  "react native": Tablet,
  // Services: Data Scraping
  "web scraping": Globe,
  "app scraping": Cpu,
  "data mapping": GitBranch,
  "data analytics": BarChart3,
  // Services: Digital Marketing
  "seo service": Search,
  "seo packages": TrendingUp,
  "social media marketing": Share2,
  "smm packages": Megaphone,
  "google ads": Target,
  "web optimization": Gauge,
  "product promotional": Award,
  // Services: Specialize Services
  "expert it business consultation": Briefcase,
  "hire an experts": Users,
  "annual maintenance contracts": Wrench,
  "custom web solution": Code2,
  // Legacy / fallback keys
  "digital marketing": Megaphone,
  "ui-ux": PenTool,
  design: Palette,
  "data": Database,
  fast: Zap,
  settings: Settings,
  activity: Activity,
};

function getItemIcon(label: string) {
  return ICON_MAP[label.trim().toLowerCase()] || Layers;
}

const SERVICE_SVG_MAP: Record<string, string> = {
  wordpress: "/client/icons/services/wordpress.svg",
  laravel: "/client/icons/services/laravel.svg",
  "core php": "/client/icons/services/php.svg",
  "ai-ml": "/client/icons/services/ai-ml.svg",
  codeigniter: "/client/icons/services/codeigniter.svg",
  python: "/client/icons/services/python.svg",
  "react js": "/client/icons/services/react.svg",
  "node js": "/client/icons/services/nodejs.svg",
  woocommerce: "/client/icons/services/woocommerce.svg",
  magento: "/client/icons/services/magento.svg",
  shopify: "/client/icons/services/shopify.svg",
  android: "/client/icons/services/android.svg",
  flutter: "/client/icons/services/flutter.svg",
  ios: "/client/icons/services/apple.svg",
  "react native": "/client/icons/services/react.svg",
  "web scraping": "/client/icons/services/web-scraping.svg",
  "app scraping": "/client/icons/services/app-scraping.svg",
  "data mapping": "/client/icons/services/data-mapping.svg",
  "data analytics": "/client/icons/services/data-analytics.svg",
  "seo service": "/client/icons/services/seo-service.svg",
  "seo packages": "/client/icons/services/seo-packages.svg",
  "social media marketing": "/client/icons/services/social-media-marketing.svg",
  "smm packages": "/client/icons/services/smm-packages.svg",
  "google ads": "/client/icons/services/google-ads.svg",
  "web optimization": "/client/icons/services/web-optimization.svg",
  "product promotional": "/client/icons/services/product-promotional.svg",
  "expert it business consultation": "/client/icons/services/business-consultation.svg",
  "hire an experts": "/client/icons/services/hire-experts.svg",
  "annual maintenance contracts": "/client/icons/services/amc.svg",
  "custom web solution": "/client/icons/services/custom-web-solution.svg",
};

function getServiceSvg(label: string): string | null {
  return SERVICE_SVG_MAP[label.trim().toLowerCase()] || null;
}

const SERVICE_COLUMNS = [
  {
    groups: [
      {
        title: "Web Development",
        titleHref: "/service/web-development",
        twoCol: true,
        items: [
          { label: "Wordpress", href: "/service/wordpress-development" },
          { label: "LARAVEL", href: "/service/laravel-development" },
          { label: "CORE PHP", href: "/service/core-php" },
          { label: "AI-ML", href: "/service/aiml-development" },
          { label: "CodeIgniter", href: "/service/codeigniter-development" },
          { label: "python", href: "/service/python-development" },
          { label: "React JS", href: "/service/react-js-development" },
          { label: "Node JS", href: "/service/node-js-development" },
        ],
      },
      {
        title: "Ecommerce",
        twoCol: false,
        items: [
          { label: "Woocommerce", href: "/service/woocommerce-devlopment" },
          { label: "Magento", href: "/service/magneto-development" },
          { label: "Shopify", href: "/service/shopify-development" },
        ],
      },
    ],
  },
  {
    groups: [
      {
        title: "Mobile Application",
        titleHref: "/service/mobile-application-development",
        twoCol: true,
        items: [
          { label: "Android", href: "/service/mobile-applications-android" },
          { label: "Flutter", href: "/service/mobile-applications-flutter-devlopment" },
          { label: "IOS", href: "/service/mobile-applications-ios" },
          { label: "React Native", href: "/service/mobile-applications-react-native-development" },
        ],
      },
      {
        title: "Data Scraping",
        twoCol: false,
        items: [
          { label: "Web Scraping", href: "/service/web-scraping" },
          { label: "App Scraping", href: "/service/app-scraping" },
          { label: "Data Mapping", href: "/service/data-mapping" },
          { label: "Data Analytics", href: "/service/data-analytics" },
        ],
      },
    ],
  },
  {
    groups: [
      {
        title: "Digital Marketing",
        titleHref: "/service/digital-marketing",
        twoCol: false,
        items: [
          { label: "SEO Service", href: "/service/seo-service" },
          { label: "SEO Packages", href: "/service/seo-packages" },
          { label: "Social Media Marketing", href: "/service/social-media-marketing" },
          { label: "SMM Packages", href: "/service/smm-packages" },
          { label: "Google ADS", href: "/service/google-ads" },
          { label: "Web Optimization", href: "/service/web-optimization" },
          { label: "Product Promotional", href: "/service/product-promotional" },
        ],
      },
    ],
  },
  {
    groups: [
      {
        title: "Specialize Services",
        twoCol: false,
        items: [
          { label: "Expert It Business Consultation", href: "/service/business-consulting" },
          { label: "Hire an Experts", href: "/service/hr-consulting" },
          { label: "Annual Maintenance Contracts", href: "/service/annual-maintenance" },
          { label: "Custom Web Solution", href: "/service/custom-web-solution" },
        ],
      },
    ],
  },
];

const ABOUT_COLUMNS = [
  {
    groups: [
      {
        title: "Our Company",
        titleHref: "/company",
        items: [
          { label: "Company", href: "/company" },
          { label: "Team Gallery", href: "/team-gallery" },
        ],
      },
    ],
  },
  {
    groups: [
      {
        title: "Profile & Work",
        titleHref: "/work",
        items: [
          { label: "Download Company Profile", href: "/download-company-profile" },
          { label: "Work", href: "/work" },
        ],
      },
    ],
  },
  {
    groups: [
      {
        title: "Client Trust",
        titleHref: "/our-clients",
        items: [
          { label: "Our Clients", href: "/our-clients" },
          { label: "Client Reviews", href: "/client-reviews" },
        ],
      },
    ],
  },
];

const SOLUTION_COLUMNS = [
  {
    groups: [
      {
        title: "Web & Commerce",
        titleHref: "/solutions",
        items: [
          { label: "Corporate Website", href: "/solutions/corporate-websites" },
          { label: "eCommerce Portals", href: "/solutions/ecommerce-portals" },
          { label: "eCatalogue", href: "/solutions/ecatalogue" },
          { label: "Online Printing Solution", href: "/solutions/online-printing-solution" },
          { label: "Multi-level Marketing", href: "/solutions/multi-level-marketing" },
        ],
      },
    ],
  },
  {
    groups: [
      {
        title: "Enterprise Systems",
        titleHref: "/solutions/erp",
        items: [
          { label: "ERP", href: "/solutions/erp" },
          { label: "CRM", href: "/solutions/crm" },
          { label: "Inventory Management", href: "/solutions/inventory-management" },
          { label: "Document Management", href: "/solutions/document-management" },
          { label: "Delivery Management", href: "/solutions/delivery-management" },
        ],
      },
    ],
  },
  {
    groups: [
      {
        title: "Hospitality & Lifestyle",
        titleHref: "/solutions",
        items: [
          { label: "Restaurant Management", href: "/solutions/restaurant-management" },
          { label: "Hotel Management", href: "/solutions/hotel-management" },
          { label: "Saloon Management", href: "/solutions/saloon-management" },
          { label: "Tours & Travel Management", href: "/solutions/tours-and-travel-management" },
          { label: "Apartment Management", href: "/solutions/apartment-management" },
        ],
      },
    ],
  },
  {
    groups: [
      {
        title: "Healthcare, EdTech & Apps",
        titleHref: "/solutions",
        items: [
          { label: "Hospital Management", href: "/solutions/hospital-management" },
          { label: "Appointment Management", href: "/solutions/appointment-management" },
          { label: "Education Online", href: "/solutions/education-online" },
          { label: "Real Estate Management", href: "/solutions/real-estate-management" },
          { label: "Utility Mobile App", href: "/solutions/utility-mobile-apps" },
          { label: "Live Audio-Video Streaming", href: "/solutions/live-audio-video-streaming" },
        ],
      },
    ],
  },
];

const SOLUTION_ITEMS = SOLUTION_COLUMNS.flatMap((c) => c.groups).flatMap((g) => g.items);

export const ClassicNavbar: React.FC<ClassicNavbarProps> = ({ currentPath }) => {
  const [scrolled, setScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState<"about" | "services" | "solutions" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<"about" | "services" | "solutions" | null>(
    null
  );
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [glideStyle, setGlideStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });
  const navRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const scheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setActiveMenu(null), 120);
  };

  const cancelClose = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const isNavActive = (href: string): boolean => {
    const p = currentPath.toLowerCase();
    if (href === "/" || href === "/home") return p === "/" || p === "/home" || p === "/home/";
    if (href === "/about-us") {
      return /^\/(about-us|company|team-gallery|download-company-profile|our-clients|work|client-reviews)(\/|$)/i.test(
        p
      );
    }
    if (href === "/service") return /^\/services?(\/|$)/i.test(p);
    if (href === "/solutions") return /^\/solutions?(\/|$)/i.test(p);
    if (href === "/products") return /^\/products?(\/|$)/i.test(p);
    if (href === "/career") return /^\/career(\/|$)/i.test(p);
    if (href === "/blog") return /^\/blog(\/|$)/i.test(p);
    return false;
  };

  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;
    const activeLink = TOP_LINKS.find((l) => isNavActive(l.href));
    const targetHref = hoveredHref || activeLink?.href || null;
    if (!targetHref) {
      setGlideStyle((prev) => (prev.opacity === 0 ? prev : { ...prev, opacity: 0 }));
      return;
    }
    const target = navEl.querySelector<HTMLElement>(`a[data-nav-href="${targetHref}"]`);
    if (!target) {
      setGlideStyle((prev) => (prev.opacity === 0 ? prev : { ...prev, opacity: 0 }));
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const linkRect = target.getBoundingClientRect();
    setGlideStyle({
      left: linkRect.left - navRect.left + 12,
      width: Math.max(0, linkRect.width - 24),
      opacity: 1,
    });
  }, [hoveredHref, currentPath]);

  return (
    <div className="ta-old-nav-root">
      <header className={`ta-old-hdr ${scrolled ? "is-scrolled" : ""}`}>
        <div className="ta-old-hdr-bg" aria-hidden="true" />
        <div className="ta-old-hdr-inner">
          <a href="/" className="ta-old-hdr-logo">
            <picture>
              <source
                type="image/webp"
                srcSet="/technoadviser_media/images/techno-logo-220w.webp 220w, /technoadviser_media/images/techno-logo-440w.webp 440w"
                sizes="220px"
              />
              <img
                src="/technoadviser_media/images/techno-logo.png"
                alt="TechnoAdviser Technologies Pvt. Ltd."
                width={220}
                height={60}
                loading="eager"
                decoding="async"
              />
            </picture>
          </a>

          <nav
            ref={navRef}
            className="ta-old-hdr-nav"
            aria-label="Primary"
            onMouseLeave={() => {
              setHoveredHref(null);
              scheduleClose();
            }}
          >
            <span
              className="ta-nav-glide-line"
              style={{
                width: glideStyle.width,
                transform: `translate3d(${glideStyle.left}px, 0, 0)`,
                opacity: glideStyle.opacity,
              }}
              aria-hidden="true"
            />
            {TOP_LINKS.map((item) => {
              const isRouteActive = isNavActive(item.href);
              const isMenuOpen = Boolean(item.menu && activeMenu === item.menu);
              return (
                <div
                  key={item.label}
                  className="ta-old-hdr-item"
                  onMouseEnter={() => {
                    cancelClose();
                    setHoveredHref(item.href);
                    setActiveMenu(item.menu);
                  }}
                >
                  <a
                    href={item.href}
                    data-nav-href={item.href}
                    className={`ta-old-hdr-link ${isRouteActive ? "is-active" : ""} ${
                      isMenuOpen ? "is-open" : ""
                    }`}
                    aria-expanded={item.menu ? activeMenu === item.menu : undefined}
                  >
                    <span className="ta-old-hdr-link-inner">
                      <span className="ta-old-hdr-label" data-label={item.label}>
                        <span>{item.label}</span>
                      </span>
                      {item.menu && (
                        <ChevronDown
                          className={`ta-old-hdr-chev ${
                            activeMenu === item.menu ? "is-open" : ""
                          }`}
                        />
                      )}
                    </span>
                  </a>
                </div>
              );
            })}
          </nav>

          <div className="ta-old-hdr-right">
            <a href="/contact-us" className="ta-old-hdr-cta ta-old-btn-shimmer ta-old-cta-glow">
              Contact Us
            </a>

            <button
              type="button"
              className="ta-old-hdr-burger"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-panel"
            >
              <span className={`ta-old-hamburger ${mobileOpen ? "open" : ""}`}>
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Floating Mega-Menu */}
      {activeMenu && (
        <div
          className="ta-old-mega-wrap"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <div className="ta-old-mega-container">
            <div className="ta-old-mega-card">
              {activeMenu === "about" && (
                <div className="ta-old-srv-cols ta-old-about-cols">
                  {ABOUT_COLUMNS.map((col, cIdx) => (
                    <div key={cIdx} className="ta-old-srv-col">
                      {col.groups.map((grp) => {
                        const words = grp.title.split(" ");
                        const first = words.slice(0, -1).join(" ");
                        const last = words.slice(-1)[0];
                        return (
                          <div key={grp.title} className="ta-old-srv-group">
                            <a href={grp.titleHref} className="ta-old-srv-grp-title">
                              {first ? `${first} ` : ""}
                              <span>{last}</span>
                            </a>
                            <div className="ta-old-srv-grp-line" />
                            <ul className="ta-old-srv-list">
                              {grp.items.map((sub, sIdx) => {
                                const SubIcon =
                                  ABOUT_ITEMS.find((a) => a.href === sub.href)?.icon ||
                                  getItemIcon(sub.label);
                                return (
                                  <li
                                    key={sub.href}
                                    className="ta-old-srv-anim-li"
                                    style={{ animationDelay: `${0.045 * sIdx}s` }}
                                  >
                                    <a href={sub.href} className="ta-old-srv-sub">
                                      <span className="ta-old-ring-ico">
                                        <SubIcon className="w-3.5 h-3.5" />
                                      </span>
                                      <span>{sub.label}</span>
                                    </a>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}

              {activeMenu === "services" && (
                <div className="ta-old-srv-cols">
                  {SERVICE_COLUMNS.map((col, cIdx) => (
                    <div key={cIdx} className="ta-old-srv-col">
                      {col.groups.map((grp) => {
                        const words = grp.title.split(" ");
                        const first = words.slice(0, -1).join(" ");
                        const last = words.slice(-1)[0];
                        return (
                          <div key={grp.title} className="ta-old-srv-group">
                            {grp.titleHref ? (
                              <a href={grp.titleHref} className="ta-old-srv-grp-title">
                                {first ? `${first} ` : ""}
                                <span>{last}</span>
                              </a>
                            ) : (
                              <h4 className="ta-old-srv-grp-title">
                                {first ? `${first} ` : ""}
                                <span>{last}</span>
                              </h4>
                            )}
                            <div className="ta-old-srv-grp-line" />
                            <ul
                              className={
                                grp.twoCol ? "ta-old-srv-list is-two-col" : "ta-old-srv-list"
                              }
                            >
                              {grp.items.map((sub, sIdx) => {
                                const SubIcon = getItemIcon(sub.label);
                                const svgSrc = getServiceSvg(sub.label);
                                return (
                                  <li
                                    key={sub.href}
                                    className="ta-old-srv-anim-li"
                                    style={{ animationDelay: `${0.045 * sIdx}s` }}
                                  >
                                    <a href={sub.href} className="ta-old-srv-sub">
                                      <span className="ta-old-ring-ico">
                                        {svgSrc ? (
                                          <img
                                            src={svgSrc}
                                            alt=""
                                            className="ta-old-srv-svg-ico"
                                            width={18}
                                            height={18}
                                          />
                                        ) : (
                                          <SubIcon className="w-3.5 h-3.5" />
                                        )}
                                      </span>
                                      <span>{sub.label}</span>
                                    </a>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}

              {activeMenu === "solutions" && (
                <div className="ta-old-srv-cols">
                  {SOLUTION_COLUMNS.map((col, cIdx) => (
                    <div key={cIdx} className="ta-old-srv-col">
                      {col.groups.map((grp) => {
                        const words = grp.title.split(" ");
                        const first = words.slice(0, -1).join(" ");
                        const last = words.slice(-1)[0];
                        return (
                          <div key={grp.title} className="ta-old-srv-group">
                            <a href={grp.titleHref} className="ta-old-srv-grp-title">
                              {first ? `${first} ` : ""}
                              <span>{last}</span>
                            </a>
                            <div className="ta-old-srv-grp-line" />
                            <ul className="ta-old-srv-list">
                              {grp.items.map((sub, sIdx) => {
                                const SubIcon = getItemIcon(sub.label);
                                const svgSrc = getServiceSvg(sub.label);
                                return (
                                  <li
                                    key={sub.href}
                                    className="ta-old-srv-anim-li"
                                    style={{ animationDelay: `${0.045 * sIdx}s` }}
                                  >
                                    <a href={sub.href} className="ta-old-srv-sub">
                                      <span className="ta-old-ring-ico">
                                        {svgSrc ? (
                                          <img
                                            src={svgSrc}
                                            alt=""
                                            className="ta-old-srv-svg-ico"
                                            width={18}
                                            height={18}
                                          />
                                        ) : (
                                          <SubIcon className="w-3.5 h-3.5" />
                                        )}
                                      </span>
                                      <span>{sub.label}</span>
                                    </a>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Full-Screen Drawer (Exact match to legacy mobile-nav-panel) */}
      {mobileOpen && (
        <div className="ta-old-mob-overlay" aria-hidden={!mobileOpen}>
          <button
            type="button"
            aria-label="Close mobile menu"
            className="ta-old-mob-backdrop"
            onClick={() => setMobileOpen(false)}
          />
          <div id="mobile-nav-panel" className="ta-old-mob-panel">
            <div className="ta-old-mob-inner">
              <div className="ta-old-mob-head">
                <div>
                  <p className="ta-old-mob-eyebrow">Navigation</p>
                  <p className="ta-old-mob-title">Explore the site</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="ta-old-mob-close"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="ta-old-mob-divider" />

              <div className="ta-old-mob-list">
                {TOP_LINKS.map((item) => (
                  <div key={item.label} className="ta-old-mob-row">
                    {item.menu ? (
                      <>
                        <button
                          type="button"
                          className="ta-old-mob-btn"
                          aria-expanded={mobileExpanded === item.menu}
                          onClick={() =>
                            setMobileExpanded((prev) => (prev === item.menu ? null : item.menu))
                          }
                        >
                          <span className="ta-old-mob-btn-left">
                            <span className="ta-old-mob-ico">
                              {item.menu === "about" && <Globe className="w-4 h-4" />}
                              {item.menu === "services" && <Settings className="w-4 h-4" />}
                              {item.menu === "solutions" && <Layers className="w-4 h-4" />}
                            </span>
                            <span>{item.label}</span>
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              mobileExpanded === item.menu ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {mobileExpanded === item.menu && (
                          <div className="ta-old-mob-sub">
                            {item.menu === "about" && (
                              <div className="ta-old-mob-subgrid">
                                {ABOUT_ITEMS.map((sub) => (
                                  <a
                                    key={sub.href}
                                    href={sub.href}
                                    className="ta-old-mob-subcard"
                                    onClick={() => setMobileOpen(false)}
                                  >
                                    {sub.label}
                                  </a>
                                ))}
                              </div>
                            )}
                            {item.menu === "services" && (
                              <div className="ta-old-mob-srv-groups">
                                {SERVICE_COLUMNS.flatMap((c) => c.groups).map((group) => (
                                  <div key={group.title} className="ta-old-mob-srv-group">
                                    <a
                                      href={group.titleHref}
                                      className="ta-old-mob-srv-heading"
                                      onClick={() => setMobileOpen(false)}
                                    >
                                      {group.title}
                                    </a>
                                    <div className="ta-old-mob-subgrid">
                                      {group.items.map((sub) => {
                                        const svgSrc = getServiceSvg(sub.label);
                                        return (
                                          <a
                                            key={sub.href}
                                            href={sub.href}
                                            className="ta-old-mob-srv-link"
                                            onClick={() => setMobileOpen(false)}
                                          >
                                            {svgSrc && (
                                              <span className="ta-old-ring-ico ta-old-ring-ico-mob">
                                                <img
                                                  src={svgSrc}
                                                  alt=""
                                                  className="ta-old-srv-svg-ico"
                                                  width={16}
                                                  height={16}
                                                />
                                              </span>
                                            )}
                                            <span>{sub.label}</span>
                                          </a>
                                        );
                                      })}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                            {item.menu === "solutions" && (
                              <div className="ta-old-mob-subgrid">
                                {SOLUTION_ITEMS.map((sub) => (
                                  <a
                                    key={sub.href}
                                    href={sub.href}
                                    className="ta-old-mob-subcard"
                                    onClick={() => setMobileOpen(false)}
                                  >
                                    {sub.label}
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      <a
                        href={item.href}
                        className="ta-old-mob-link"
                        onClick={() => setMobileOpen(false)}
                      >
                        <span className="ta-old-mob-ico">
                          {item.href === "/" && <Home className="w-4 h-4" />}
                          {item.href === "/products" && <Package className="w-4 h-4" />}
                          {item.href === "/career" && <Briefcase className="w-4 h-4" />}
                          {item.href === "/blog" && <Newspaper className="w-4 h-4" />}
                        </span>
                        <span>{item.label}</span>
                      </a>
                    )}
                  </div>
                ))}
                <div className="ta-old-mob-row">
                  <a
                    href="/contact-us"
                    className="ta-old-mob-link"
                    onClick={() => setMobileOpen(false)}
                  >
                    <span className="ta-old-mob-ico">
                      <Phone className="w-4 h-4" />
                    </span>
                    <span>Contact Us</span>
                  </a>
                </div>
              </div>

              <a
                href="/contact-us"
                className="ta-old-hdr-cta ta-old-btn-shimmer ta-old-cta-glow ta-old-mob-cta"
                onClick={() => setMobileOpen(false)}
              >
                Contact Us
              </a>

              <div className="ta-old-mob-foot">
                <div className="ta-old-mob-foot-card">
                  <div className="ta-old-mob-foot-title">Fast response</div>
                  <div className="ta-old-mob-foot-sub">Reply within one business day.</div>
                </div>
                <div className="ta-old-mob-foot-card">
                  <div className="ta-old-mob-foot-title">21+ Services</div>
                  <div className="ta-old-mob-foot-sub">Development, marketing, and consulting.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
