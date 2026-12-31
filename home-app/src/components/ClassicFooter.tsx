import React from "react";
import {
  ArrowRight,
  Facebook,
  Youtube,
  Instagram,
  Linkedin,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { PhoneHoverActions } from "./PhoneHoverActions";

interface ClassicFooterProps {
  onManageLogos?: () => void;
}

const SERVICES_COL1: [string, string][] = [
  ["Dedicated Team", "/service/dedicated-development-team"],
  ["Annual Maintenance", "/service/annual-maintenance"],
  ["Web Development", "/service/web-development"],
  ["Mobile Applications", "/service/mobile-application-development"],
  ["SEO & Digital Marketing", "/service/seo-digital-marketing"],
];

const SERVICES_COL2: [string, string][] = [
  ["Business Consulting", "/service/business-consulting"],
  ["Product Promotion", "/service/product-promotional"],
  ["Creative Logo Design", "/service/creative-logo-design"],
  ["UI & UX Designing", "/service/ui-ux-design"],
];

const SOLUTIONS_COL1: [string, string][] = [
  ["Corporate Website", "/solutions/corporate-websites"],
  ["eCommerce Portal", "/solutions/ecommerce-portals"],
  ["ERP", "/solutions/erp"],
  ["CRM", "/solutions/crm"],
  ["Hotel Management", "/solutions/hotel-management"],
];

const SOLUTIONS_COL2: [string, string][] = [
  ["Restaurant Management", "/solutions/restaurant-management"],
  ["Hospital Management", "/solutions/hospital-management"],
  ["Tours & Travel Management", "/solutions/tours-and-travel-management"],
  ["Education Online", "/solutions/education-online"],
  ["Real Estate Management", "/solutions/real-estate-management"],
];

const WHATSAPP_URL = "https://wa.me/918490911181";

const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/technoadviser/",
    external: true,
    icon: "facebook" as const,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/channel/UCJ_FpWIHwkDPrSNcVtzouQQ",
    external: true,
    icon: "youtube" as const,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/technoadviser/",
    external: true,
    icon: "instagram" as const,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/technoadviser/",
    external: true,
    icon: "linkedin" as const,
  },
  {
    label: "WhatsApp",
    href: WHATSAPP_URL,
    external: true,
    icon: "whatsapp" as const,
  },
  {
    label: "Email",
    href: "mailto:info@technoadviser.com",
    external: false,
    icon: "email" as const,
  },
];

export const ClassicFooter: React.FC<ClassicFooterProps> = () => {
  return (
    <footer className="ta-classic-footer">
      <div className="ta-cf-glow-tr" aria-hidden="true" />
      <div className="ta-cf-glow-bl" aria-hidden="true" />
      <div className="ta-cf-top-bar" aria-hidden="true" />

      <div className="ta-cf-grid">
        {/* Column 1: Brand + About + Know More + Social */}
        <div>
          <picture>
            <source
              type="image/webp"
              srcSet="/technoadviser_media/images/techno-logo-220w.webp 220w, /technoadviser_media/images/techno-logo-440w.webp 440w"
              sizes="220px"
            />
            <img
              src="/technoadviser_media/images/techno-logo.png"
              alt="TechnoAdviser"
              className="ta-cf-logo"
              width={220}
              height={60}
              loading="lazy"
              decoding="async"
            />
          </picture>

          <p className="ta-cf-desc" style={{ marginTop: 16 }}>
            Dynamic and compelling software and web development Company. Our vision is to give our
            global clientele with an unparalleled service through our bespoke Web and Mobile
            Application Development.
          </p>
          <p className="ta-cf-desc" style={{ marginTop: 10 }}>
            We are committed to creating visually stunning web &amp; mobile applications utilizing
            all the most advanced technologies.
          </p>

          <a href="/about-us" className="ta-cf-know-btn">
            KNOW MORE
          </a>

          <div className="ta-cf-socials">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                aria-label={item.label}
                className="ta-cf-social-btn"
              >
                {item.icon === "facebook" && <Facebook size={14} />}
                {item.icon === "youtube" && <Youtube size={14} />}
                {item.icon === "instagram" && <Instagram size={14} />}
                {item.icon === "linkedin" && <Linkedin size={14} />}
                {item.icon === "whatsapp" && <Phone size={14} />}
                {item.icon === "email" && <Mail size={14} />}
              </a>
            ))}
          </div>
        </div>

        {/* Column 2: Services We Offer + Solutions We Serve */}
        <div>
          <h4 className="ta-cf-heading">
            <span className="ta-cf-bar" aria-hidden="true" />
            Services We Offer
          </h4>

          <div className="ta-cf-two-col">
            <ul>
              {SERVICES_COL1.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="ta-cf-link">
                    <ArrowRight size={11} style={{ color: "#ED6418", flexShrink: 0 }} />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
            <ul>
              {SERVICES_COL2.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="ta-cf-link">
                    <ArrowRight size={11} style={{ color: "#ED6418", flexShrink: 0 }} />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <a href="/service" className="ta-cf-outline-btn">
            View All Services
          </a>

          <div className="ta-cf-divider" />

          <h4 className="ta-cf-heading">
            <span className="ta-cf-bar" aria-hidden="true" />
            Solutions We Serve
          </h4>

          <div className="ta-cf-two-col">
            <ul>
              {SOLUTIONS_COL1.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="ta-cf-sol-link">
                    <span className="ta-cf-dot" aria-hidden="true" />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
            <ul>
              {SOLUTIONS_COL2.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="ta-cf-sol-link">
                    <span className="ta-cf-dot" aria-hidden="true" />
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <a href="/solutions" className="ta-cf-outline-btn">
            View More
          </a>
        </div>

        {/* Column 3: Our Offices */}
        <div>
          <h4 className="ta-cf-heading">
            <span className="ta-cf-bar" aria-hidden="true" />
            Our Offices
          </h4>

          <div className="ta-cf-offices">
            <div className="ta-cf-office-row">
              <div className="ta-cf-ico-circle">
                <MapPin size={14} style={{ color: "#ED6418" }} />
              </div>
              <div>
                <p className="ta-cf-office-title">Registered Address (Non-Premise)</p>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Request registered office address via WhatsApp (+91 84 9091 1181)"
                  className="ta-cf-req-link"
                >
                  <span>Request for access</span>
                  <ArrowRight size={11} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="ta-cf-office-row">
              <div className="ta-cf-ico-circle">
                <MapPin size={14} style={{ color: "#ED6418" }} />
              </div>
              <div>
                <p className="ta-cf-office-title">Office</p>
                <p className="ta-cf-office-text">
                  B - 1003, Titanium Business Park,
                  <br />
                  near Makarba Railway Underpass/Crossing, Off. S. G. Road,
                  <br />
                  Makarba, Ahmedabad - 380051, Gujarat - India
                </p>
              </div>
            </div>

            <div className="ta-cf-office-row">
              <div className="ta-cf-ico-circle">
                <Phone size={14} style={{ color: "#ED6418" }} />
              </div>
              <div>
                <p className="ta-cf-office-title" style={{ marginBottom: 6 }}>
                  Phone
                </p>
                <div className="ta-cf-phones">
                  <PhoneHoverActions
                    telHref="tel:+918490911181"
                    whatsappHref="https://wa.me/918490911181"
                    label="Sales +91 84 9091 1181"
                  >
                    Sales: +91 84 9091 1181
                  </PhoneHoverActions>
                  <PhoneHoverActions
                    telHref="tel:+917945927828"
                    label="Admin +91 79 4592 7828"
                  >
                    Admin: +91 79 4592 7828
                  </PhoneHoverActions>
                  <PhoneHoverActions
                    telHref="tel:+919601296969"
                    whatsappHref="https://wa.me/919601296969"
                    label="Career +91 96 0129 6969"
                  >
                    Career: +91 96 0129 6969
                  </PhoneHoverActions>
                </div>
              </div>
            </div>

            <div className="ta-cf-office-row">
              <div className="ta-cf-ico-circle" style={{ visibility: "hidden" }} aria-hidden="true" />
              <div>
                <p className="ta-cf-represent-title">We also represent at</p>
                <p className="ta-cf-office-text" style={{ lineHeight: 1.7 }}>
                  USA | UK | Australia | Moldova | Morocco | UAE | Oman | Spain | Norway | Brazil |
                  Germany | France
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Orange Copyright Bar */}
      <div className="ta-cf-bottom-bar">
        <p className="ta-cf-copyright">
          &copy; Copyright 2015 &ndash; 2026 | TECHNOADVISER TECHNOLOGIES PRIVATE LIMITED | All Rights
          Reserved
        </p>
      </div>
    </footer>
  );
};
