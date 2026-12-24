import React from "react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CalendarCheck,
  ChevronRight,
  FileText,
  Globe,
  GraduationCap,
  HeartPulse,
  Home,
  ListOrdered,
  Megaphone,
  MessagesSquare,
  Package,
  Plane,
  Printer,
  Radio,
  Scissors,
  Settings,
  ShoppingCart,
  Smartphone,
  Store,
  Truck,
  Users,
  Utensils,
} from "lucide-react";

export interface SolutionEntry {
  title: string;
  desc: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
}

export const SOLUTIONS_CATALOG: SolutionEntry[] = [
  {
    title: "Corporate Website",
    desc: "Modern brand-first corporate websites built for speed, SEO, and conversions.",
    href: "/solutions/corporate-websites",
    icon: Building2,
    tone: "#2563EB",
  },
  {
    title: "Multi-level Marketing",
    desc: "Automated MLM tree tracking, payout ledgers, and partner dashboards.",
    href: "/solutions/multi-level-marketing",
    icon: Megaphone,
    tone: "#0284C7",
  },
  {
    title: "eCommerce Portals",
    desc: "Multi-vendor & D2C online stores with seamless cart, checkout, and inventory.",
    href: "/solutions/ecommerce-portals",
    icon: ShoppingCart,
    tone: "#F26A1B",
  },
  {
    title: "eCatalogue",
    desc: "Interactive digital product catalogues with inquiry cart and PDF export.",
    href: "/solutions/ecatalogue",
    icon: BookOpen,
    tone: "#D97706",
  },
  {
    title: "ERP",
    desc: "Customized enterprise resource planning across finance, HR, and supply chain.",
    href: "/solutions/erp",
    icon: Briefcase,
    tone: "#0F1B4D",
  },
  {
    title: "CRM",
    desc: "Custom customer relationship & sales pipeline management tailored to your team.",
    href: "/solutions/crm",
    icon: Users,
    tone: "#7C3AED",
  },
  {
    title: "Utility Mobile App",
    desc: "On-demand iOS & Android utility applications engineered for daily scale.",
    href: "/solutions/utility-mobile-apps",
    icon: Smartphone,
    tone: "#2563EB",
  },
  {
    title: "Restaurant Management",
    desc: "POS billing, table reservations, kitchen display, and online ordering.",
    href: "/solutions/restaurant-management",
    icon: Utensils,
    tone: "#EA580C",
  },
  {
    title: "Inventory Management",
    desc: "Real-time stock tracking, barcode scanning, and warehouse alerts.",
    href: "/solutions/inventory-management",
    icon: Package,
    tone: "#0D9488",
  },
  {
    title: "Education Online",
    desc: "Complete LMS portals with live classes, quizzes, and student analytics.",
    href: "/solutions/education-online",
    icon: GraduationCap,
    tone: "#4F46E5",
  },
  {
    title: "Appointment Management",
    desc: "Automated booking calendars, reminders, and staff slot scheduling.",
    href: "/solutions/appointment-management",
    icon: CalendarCheck,
    tone: "#0284C7",
  },
  {
    title: "Hospital Management",
    desc: "Patient records, OPD/IPD billing, pharmacy, and lab workflow automation.",
    href: "/solutions/hospital-management",
    icon: HeartPulse,
    tone: "#DC2626",
  },
  {
    title: "Tours & Travel Management",
    desc: "Itinerary builders, package bookings, and travel agency CRM portals.",
    href: "/solutions/tours-travel-management",
    icon: Plane,
    tone: "#0EA5E9",
  },
  {
    title: "Real Estate Management",
    desc: "Property listings, virtual tours, broker leads, and payment schedules.",
    href: "/solutions/real-estate-management",
    icon: Building2,
    tone: "#16A34A",
  },
  {
    title: "Salon Management",
    desc: "Stylist scheduling, memberships, billing, and customer loyalty tracking.",
    href: "/solutions/salon-management",
    icon: Scissors,
    tone: "#DB2777",
  },
  {
    title: "Queue Management",
    desc: "Smart token systems, live counter displays, and wait-time analytics.",
    href: "/solutions/queue-management",
    icon: ListOrdered,
    tone: "#2563EB",
  },
  {
    title: "Business Listing",
    desc: "Location-aware directory portals with verified profiles and reviews.",
    href: "/solutions/business-listing",
    icon: Store,
    tone: "#16A34A",
  },
  {
    title: "Community Portal",
    desc: "Member forums, events, feeds, and private group collaboration hubs.",
    href: "/solutions/community-portal",
    icon: MessagesSquare,
    tone: "#0D9488",
  },
  {
    title: "Document Management",
    desc: "Secure cloud archiving, role permissions, and fast full-text search.",
    href: "/solutions/document-management",
    icon: FileText,
    tone: "#4F46E5",
  },
  {
    title: "Online Printing Solution",
    desc: "Web-to-print customizer, live previews, and automated order routing.",
    href: "/solutions/online-printing-solution",
    icon: Printer,
    tone: "#0284C7",
  },
  {
    title: "Live Audio-Video Streaming",
    desc: "Low-latency broadcast portals, VOD libraries, and subscription access.",
    href: "/solutions/live-audio-video-streaming",
    icon: Radio,
    tone: "#7C3AED",
  },
  {
    title: "Hotel Booking Management",
    desc: "Room availability, channel manager sync, and direct guest check-in.",
    href: "/solutions/hotel-management",
    icon: Building2,
    tone: "#0F1B4D",
  },
  {
    title: "Delivery Management",
    desc: "Live fleet GPS tracking, route optimization, and proof of delivery.",
    href: "/solutions/delivery-management",
    icon: Truck,
    tone: "#F26A1B",
  },
  {
    title: "Custom Web Solution",
    desc: "Bespoke cloud applications engineered around your exact business logic.",
    href: "/solutions/custom-web-solution",
    icon: Globe,
    tone: "#2563EB",
  },
];

export const SOLUTIONS_LIST = SOLUTIONS_CATALOG;

export const SolutionsSection: React.FC = () => {
  return (
    <section id="ta-solutions-page" className="ta-solp-page">
      {/* Ambient dot matrices, 3D laptop, 3D globe, left building & right floating rail */}
      <div className="ta-solp-dots-tl" aria-hidden="true" />
      <div className="ta-solp-dots-tr" aria-hidden="true" />
      <div className="ta-solp-dots-bl" aria-hidden="true" />
      <div className="ta-solp-dots-br" aria-hidden="true" />

      <img
        data-solp-laptop
        src="/client/solutions/solutions-laptop-3d.png"
        alt=""
        className="ta-solp-laptop-3d ta-float-slow"
        aria-hidden="true"
        loading="lazy"
      />
      <img
        data-solp-globe
        src="/client/solutions/solutions-globe-3d.png"
        alt=""
        className="ta-solp-globe-3d ta-float-alt"
        aria-hidden="true"
        loading="lazy"
      />

      <div className="ta-srv-right-rail" aria-hidden="true">
        <span className="ta-srv-rail-pill ta-float-slow">
          <Building2 className="w-5 h-5 text-[#F26A1B]" />
        </span>
        <span className="ta-srv-rail-pill ta-float-alt">
          <Globe className="w-5 h-5 text-[#F26A1B]" />
        </span>
        <span className="ta-srv-rail-pill ta-float-slow">
          <ShoppingCart className="w-5 h-5 text-[#F26A1B]" />
        </span>
        <span className="ta-srv-rail-pill ta-float-alt">
          <Settings className="w-5 h-5 text-[#F26A1B]" />
        </span>
      </div>

      <div className="ta-solp-inner">
        {/* Header */}
        <div data-solp-header className="ta-solp-head">
          <div className="ta-work-breadcrumb">
            <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
            <span>Home &gt; <strong>Solutions</strong></span>
          </div>

          <h1 className="ta-solp-title">
            Industry <span className="ta-about-accent">Solutions</span>
          </h1>
          <p className="ta-solp-sub">
            Custom software for every vertical — same icons as the Solutions menu — browse with
            animated cards and quick links.
          </p>

          <div className="ta-reviews-divider" aria-hidden="true">
            <span />
            <div className="ta-reviews-div-badge">
              <Settings className="w-3.5 h-3.5 text-white" />
            </div>
            <span />
          </div>
        </div>

        {/* 3-Column Clean White Solutions Grid */}
        <div className="ta-solp-grid">
          {SOLUTIONS_CATALOG.map((sol) => {
            const IconComp = sol.icon;
            return (
              <a
                key={sol.title}
                href={sol.href}
                data-solp-card
                data-ta-tilt
                className="ta-solp-card"
              >
                <div data-ta-glare className="ta-glare-layer" />
                <ChevronRight className="ta-solp-card-chev w-4 h-4" />

                <div
                  className="ta-solp-card-ico"
                  style={{ background: `${sol.tone}14`, color: sol.tone }}
                >
                  <IconComp className="w-6 h-6" />
                </div>

                <div className="ta-solp-card-body">
                  <h3>{sol.title}</h3>
                  <p>{sol.desc}</p>
                  <span className="ta-solp-card-link">
                    Open next page
                    <span className="ta-solp-arrow-dot">
                      <ArrowRight className="w-3 h-3 text-white" />
                    </span>
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
};
