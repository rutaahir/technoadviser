import React from "react";
import {
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  ChevronsRight,
  CloudUpload,
  Code2,
  Cpu,
  Database,
  Gauge,
  Globe,
  Headphones,
  Home,
  Layers,
  Megaphone,
  Palette,
  Search,
  Settings,
  Share2,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Target,
  TrendingUp,
} from "lucide-react";

export interface ServiceItem {
  title: string;
  desc: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
}

export const SERVICES_LIST: ServiceItem[] = [
  {
    title: "Web Development",
    desc: "Custom, fast, and scalable web applications tailored to your business goals.",
    href: "/service/web-development",
    icon: Code2,
    tone: "#2563EB",
  },
  {
    title: "WordPress Development",
    desc: "Custom themes, plugins, and high-converting WordPress business websites.",
    href: "/service/wordpress-development",
    icon: Globe,
    tone: "#0284C7",
  },
  {
    title: "Core PHP",
    desc: "Lightweight, high-performance PHP backends and custom enterprise portals.",
    href: "/service/core-php",
    icon: Layers,
    tone: "#4F46E5",
  },
  {
    title: "CodeIgniter Development",
    desc: "Rapid MVC web application development with clean, secure architecture.",
    href: "/service/codeigniter-development",
    icon: Code2,
    tone: "#EA580C",
  },
  {
    title: "Laravel Development",
    desc: "Modern full-stack Laravel platforms, REST APIs, and SaaS dashboards.",
    href: "/service/laravel-development",
    icon: Layers,
    tone: "#DC2626",
  },
  {
    title: "Python Development",
    desc: "Django, FastAPI, automation scripts, and scalable data-driven backends.",
    href: "/service/python-development",
    icon: Cpu,
    tone: "#0D9488",
  },
  {
    title: "React JS Development",
    desc: "Single-page applications, reusable UI components, dashboards, and PWAs.",
    href: "/service/react-js-development",
    icon: Code2,
    tone: "#0284C7",
  },
  {
    title: "Node JS Development",
    desc: "Scalable REST and GraphQL APIs, real-time apps, and microservice backends.",
    href: "/service/node-js-development",
    icon: Cpu,
    tone: "#16A34A",
  },
  {
    title: "AI / ML Development",
    desc: "Intelligent automation, predictive analytics, and custom LLM integrations.",
    href: "/service/ai-ml-development",
    icon: Cpu,
    tone: "#7C3AED",
  },
  {
    title: "Shopify Development",
    desc: "High-converting Shopify storefronts, custom apps, and checkout flows.",
    href: "/service/shopify-development",
    icon: ShoppingBag,
    tone: "#16A34A",
  },
  {
    title: "WooCommerce Development",
    desc: "Flexible WordPress e-commerce stores with payment and shipping sync.",
    href: "/service/woocommerce-development",
    icon: ShoppingCart,
    tone: "#9333EA",
  },
  {
    title: "Magento Development",
    desc: "Enterprise multi-store Magento commerce engineered for high volume.",
    href: "/service/magento-development",
    icon: ShoppingBag,
    tone: "#F26A1B",
  },
  {
    title: "Mobile Application Development",
    desc: "End-to-end iOS and Android apps built for speed and usability.",
    href: "/service/mobile-application-development",
    icon: Smartphone,
    tone: "#2563EB",
  },
  {
    title: "Digital Marketing",
    desc: "Full-funnel performance campaigns to grow qualified leads and ROI.",
    href: "/service/seo-digital-marketing",
    icon: Megaphone,
    tone: "#F26A1B",
  },
  {
    title: "Android Development",
    desc: "Native Kotlin & Java Android applications tuned for every device.",
    href: "/service/android-development",
    icon: Smartphone,
    tone: "#16A34A",
  },
  {
    title: "iOS Development",
    desc: "Polished native Swift iOS apps crafted to Apple human interface standards.",
    href: "/service/ios-development",
    icon: Smartphone,
    tone: "#0F1B4D",
  },
  {
    title: "Flutter Development",
    desc: "Single-codebase cross-platform apps with 60fps native performance.",
    href: "/service/flutter-development",
    icon: Smartphone,
    tone: "#0284C7",
  },
  {
    title: "React Native Development",
    desc: "Cross-platform iOS & Android apps powered by modern React architecture.",
    href: "/service/react-native-development",
    icon: Smartphone,
    tone: "#0EA5E9",
  },
  {
    title: "Web Scraping",
    desc: "Automated, reliable web data extraction pipelines at scale.",
    href: "/service/web-scraping",
    icon: Globe,
    tone: "#2563EB",
  },
  {
    title: "App Scraping",
    desc: "Structured mobile app data extraction and competitive intelligence.",
    href: "/service/app-scraping",
    icon: Database,
    tone: "#7C3AED",
  },
  {
    title: "Data Mapping",
    desc: "Clean schema transformation, enrichment, and warehouse integration.",
    href: "/service/data-mapping",
    icon: Database,
    tone: "#0D9488",
  },
  {
    title: "Data Analytics",
    desc: "Interactive BI dashboards and actionable growth insights from raw data.",
    href: "/service/data-analytics",
    icon: BarChart3,
    tone: "#F26A1B",
  },
  {
    title: "SEO & Digital Marketing",
    desc: "Technical SEO, content strategy, and organic search ranking growth.",
    href: "/service/seo-digital-marketing",
    icon: Search,
    tone: "#2563EB",
  },
  {
    title: "SEO Packages",
    desc: "Transparent monthly SEO plans tailored for local and global reach.",
    href: "/service/seo-packages",
    icon: Settings,
    tone: "#0284C7",
  },
  {
    title: "SEO Service",
    desc: "On-page, off-page, and Core Web Vitals optimization for higher rankings.",
    href: "/service/seo-service",
    icon: TrendingUp,
    tone: "#16A34A",
  },
  {
    title: "Social Media Marketing",
    desc: "Engaging brand storytelling and paid social growth across platforms.",
    href: "/service/social-media-marketing",
    icon: Share2,
    tone: "#DB2777",
  },
  {
    title: "SMM Packages",
    desc: "Consistent social calendars, creatives, and audience growth plans.",
    href: "/service/smm-packages",
    icon: Target,
    tone: "#EA580C",
  },
  {
    title: "Google Ads",
    desc: "High-ROI Search, Display, and Shopping campaigns managed by experts.",
    href: "/service/google-ads",
    icon: BarChart3,
    tone: "#2563EB",
  },
  {
    title: "Web Optimization",
    desc: "Speed, Core Web Vitals, caching, and conversion rate optimization.",
    href: "/service/web-optimization",
    icon: Gauge,
    tone: "#0284C7",
  },
  {
    title: "Product Promotional",
    desc: "Launch campaigns, landing pages, and creative digital promotions.",
    href: "/service/product-promotional",
    icon: Megaphone,
    tone: "#F26A1B",
  },
  {
    title: "UI & UX Designing",
    desc: "Human-centered interfaces, wireframes, and interactive prototypes.",
    href: "/service/ui-ux-design",
    icon: Palette,
    tone: "#7C3AED",
  },
  {
    title: "Business Consulting",
    desc: "Technology roadmaps, architecture reviews, and digital transformation.",
    href: "/service/business-consulting",
    icon: Briefcase,
    tone: "#0F1B4D",
  },
  {
    title: "Custom Web Solution",
    desc: "Bespoke portals, SaaS platforms, and enterprise workflow automation.",
    href: "/service/custom-web-solution",
    icon: Headphones,
    tone: "#0284C7",
  },
  {
    title: "Hire an Experts",
    desc: "Dedicated, vetted engineers and designers integrated into your workflow.",
    href: "/service/hr-consulting",
    icon: Award,
    tone: "#F26A1B",
  },
  {
    title: "Annual Maintenance Contracts",
    desc: "Proactive monitoring, security patches, backups, and SLA-backed support.",
    href: "/service/annual-maintenance",
    icon: Settings,
    tone: "#0F1B4D",
  },
  {
    title: "Dedicated Development Team",
    desc: "Full-time agile product squads aligned with your roadmap and delivery goals.",
    href: "/service/dedicated-development-team",
    icon: CloudUpload,
    tone: "#2563EB",
  },
  {
    title: "Creative Logo Design",
    desc: "Memorable brand identities, vector logos, and cohesive visual guidelines.",
    href: "/service/creative-logo-design",
    icon: Palette,
    tone: "#DB2777",
  },
];

export const ServicesSection: React.FC = () => {
  return (
    <section id="ta-services-page" className="ta-srv-page">
      {/* Ambient dot grids, 3D laptop, left building & right floating icon pills */}
      <div className="ta-srv-dots-tl" aria-hidden="true" />
      <div className="ta-srv-dots-tr" aria-hidden="true" />
      <div className="ta-srv-dots-bl" aria-hidden="true" />
      <div className="ta-srv-dots-br" aria-hidden="true" />

      <img
        data-srv-laptop
        src="/client/services/service-laptop-3d.png"
        alt=""
        className="ta-srv-laptop-3d ta-float-slow"
        aria-hidden="true"
        loading="lazy"
      />

      <div className="ta-srv-right-rail" aria-hidden="true">
        <span className="ta-srv-rail-pill ta-float-slow">
          <Code2 className="w-5 h-5 text-[#F26A1B]" />
        </span>
        <span className="ta-srv-rail-pill ta-float-alt">
          <CloudUpload className="w-5 h-5 text-[#F26A1B]" />
        </span>
        <span className="ta-srv-rail-pill ta-float-slow">
          <BarChart3 className="w-5 h-5 text-[#F26A1B]" />
        </span>
        <span className="ta-srv-rail-pill ta-float-alt">
          <Settings className="w-5 h-5 text-[#F26A1B]" />
        </span>
      </div>

      <div className="ta-srv-inner">
        {/* Header */}
        <div data-srv-header className="ta-srv-head">
          <div className="ta-work-breadcrumb">
            <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
            <span>Home &gt; <strong>Services</strong></span>
          </div>

          <h1 className="ta-srv-title">
            Our <span className="ta-about-accent">Services</span>
          </h1>
          <p className="ta-srv-sub">
            Explore every offering — same brand value as the Services menu — with richer cards,
            motion on scroll, and quick links.
          </p>

          <div className="ta-reviews-divider" aria-hidden="true">
            <span />
            <div className="ta-reviews-div-badge">
              <Settings className="w-3.5 h-3.5 text-white" />
            </div>
            <span />
          </div>
        </div>

        {/* Main Frosted Container */}
        <div data-srv-shell className="ta-srv-shell">
          <div className="ta-srv-shell-top">
            <div className="ta-srv-shell-brand">
              <span className="ta-srv-shell-ico">
                <Code2 className="w-5 h-5 text-white" />
              </span>
              <div>
                <h2>
                  Full-Stack <span className="ta-about-accent">IT Services</span>
                </h2>
                <p>End-to-end web, mobile, cloud, data, and growth engineering under one roof.</p>
              </div>
            </div>

            <div className="ta-srv-shell-stats">
              <div className="ta-srv-stat-pill">
                <Award className="w-4 h-4 text-[#F26A1B]" />
                <div>
                  <strong>{SERVICES_LIST.length}+</strong>
                  <span>Core Services</span>
                </div>
              </div>
              <div className="ta-srv-stat-pill">
                <Globe className="w-4 h-4 text-[#F26A1B]" />
                <div>
                  <strong>15+</strong>
                  <span>Countries Served</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Column Clean White Service Cards Grid */}
          <div className="ta-srv-grid">
            {SERVICES_LIST.map((srv) => {
              const IconComp = srv.icon;
              return (
                <a
                  key={srv.title}
                  href={srv.href}
                  data-srv-card
                  data-ta-tilt
                  className="ta-srv-card"
                >
                  <div data-ta-glare className="ta-glare-layer" />
                  <ChevronsRight className="ta-srv-card-chev w-5 h-5" />

                  <div
                    className="ta-srv-card-ico"
                    style={{
                      background: `${srv.tone}14`,
                      color: srv.tone,
                    }}
                  >
                    <IconComp className="w-6 h-6" />
                  </div>

                  <div className="ta-srv-card-body">
                    <h3>{srv.title}</h3>
                    <p>{srv.desc}</p>
                    <span className="ta-srv-card-link">
                      Open next page <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
