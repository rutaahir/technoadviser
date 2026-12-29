import React, { useMemo } from "react";
import {
  ArrowRight,
  Building2,
  Calendar,
  Globe,
  MapPin,
  ShieldCheck,
  Smile,
  Sparkles,
  Truck,
  UserCheck,
  Users,
} from "lucide-react";
import type { CompanySectionConfig } from "../types/home";

interface CompanySectionProps {
  config?: CompanySectionConfig;
}

const COMP_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  calendar: Calendar,
  "shield-check": ShieldCheck,
  "map-pin": MapPin,
  "building-2": Building2,
  users: Users,
  "user-check": UserCheck,
  truck: Truck,
  smile: Smile,
  globe: Globe,
};

const DEFAULT_COMPANY: CompanySectionConfig = {
  breadcrumb: "Home > About Us > Company",
  title: "Company",
  subtitleBefore: "TechnoAdviser - Your truly",
  subtitleAccent: "IT Solutions",
  subtitleAfter: "Partner",
  metaLine: "Started in 2014 || Registered as Private Limited in 2015 || Located at Ahmedabad - India",
  description:
    "We are committed to creating visually stunning web and mobile applications, utilizing advanced technologies to provide extraordinary business solutions. Along with development, we are known for post-launch support, business promotions, SEO, and digital marketing services.",
  ctaLabel: "Know More",
  ctaHref: "/about-us",
  buildingImage: "/client/company/technoadviser-headquarters.jpg",
  quickIntroTitleBefore: "Quick",
  quickIntroTitleAccent: "Introduction",
  quickIntroTitleAfter: "of us",
  quickFacts: [
    { icon: "calendar", value: "2014", label: "Company Started In" },
    { icon: "shield-check", value: "Nov - 2015", label: "Company Registered In" },
    { icon: "map-pin", value: "Ahmedabad, India", label: "Registered Office" },
    { icon: "building-2", value: "Private Limited (IND)", label: "Company Type" },
  ],
  achievementsLabel: "Our Achievements",
  trophyImage: "/client/company/company-trophy.png",
  achievements: [
    { icon: "users", value: "10+", label: "Years of Experience" },
    { icon: "user-check", value: "40+", label: "Skilled Professionals" },
    { icon: "truck", value: "600+", label: "Project Delivery" },
    { icon: "smile", value: "99%", label: "Client Satisfaction" },
    { icon: "globe", value: "30+", label: "Global Reach" },
  ],
  leadersTitleBefore: "Our Corporate",
  leadersTitleAccent: "Leadership",
  leaders: [
    {
      name: "Mr. Bhargav Mehta",
      role: "Founder, Managing Director & CEO – TechnoAdviser Technologies Private Limited",
      bio: "",
      image: "/client/company/technoadviser-bhargav-mehta.png",
    },
  ],
};

export const CompanySection: React.FC<CompanySectionProps> = ({ config }) => {
  const data = useMemo(() => config || DEFAULT_COMPANY, [config]);

  return (
    <section id="ta-company" className="ta-company">
      <div className="ta-company-dots-tr" aria-hidden="true" />
      <div className="ta-company-dots-ml" aria-hidden="true" />
      <div className="ta-company-dots-mr" aria-hidden="true" />
      <span className="ta-about-orb ta-comp-orb-1 ta-float-slow" aria-hidden="true" />
      <span className="ta-about-orb ta-comp-orb-2 ta-float-alt" aria-hidden="true" />
      <span className="ta-about-orb ta-comp-orb-3 ta-float-slow" aria-hidden="true" />
      <span className="ta-about-orb ta-comp-orb-4 ta-float-alt" aria-hidden="true" />

      <div className="ta-company-inner">
        {/* Top Hero: Building Left + Company Info Right */}
        <div className="ta-comp-hero-grid">
          <div data-comp-building data-ta-tilt className="ta-comp-building-wrap">
            <img
              src="/client/company/technoadviser-headquarters.jpg"
              alt="TechnoAdviser Corporate Headquarters"
              className="ta-comp-building-img"
              loading="lazy"
            />
          </div>

          <div data-comp-hero-right className="ta-comp-hero-right">
            <span className="ta-comp-breadcrumb">
              <span className="ta-comp-bc-dot" />
              {data.breadcrumb}
            </span>

            <h1 className="ta-comp-title">{data.title}</h1>
            <div className="ta-comp-subtitle">
              {data.subtitleBefore}{" "}
              <span className="ta-about-accent">{data.subtitleAccent}</span>{" "}
              {data.subtitleAfter}
            </div>
            <div className="ta-comp-meta">{data.metaLine}</div>
            <p className="ta-comp-desc">{data.description}</p>

            <a href={data.ctaHref} data-magnetic className="ta-comp-cta-btn ta-cta-glow">
              <span>{data.ctaLabel}</span>
              <span className="ta-comp-cta-circle">
                <ArrowRight className="w-3.5 h-3.5 text-white" />
              </span>
            </a>
          </div>
        </div>

        {/* Quick Introduction of us */}
        <div data-comp-intro className="ta-comp-intro-panel">
          <h2 className="ta-comp-panel-title">
            {data.quickIntroTitleBefore}{" "}
            <span className="ta-about-accent">{data.quickIntroTitleAccent}</span>{" "}
            {data.quickIntroTitleAfter}
          </h2>
          <div className="ta-comp-facts-grid">
            {data.quickFacts.map((fact) => {
              const IconComp = COMP_ICONS[fact.icon] || Building2;
              return (
                <div key={fact.label} data-comp-fact data-ta-tilt className="ta-comp-fact-card">
                  <div data-ta-glare className="ta-glare-layer" />
                  <div className="ta-comp-fact-icon">
                    <IconComp className="w-5 h-5 text-[#F26A1B]" />
                  </div>
                  <div className="ta-comp-fact-val">{fact.value}</div>
                  <div className="ta-comp-fact-lbl">{fact.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Our Achievements Strip */}
        <div data-comp-achievements className="ta-comp-ach-bar">
          <div className="ta-comp-ach-badge">
            <img src={data.trophyImage} alt="Our Achievements" className="ta-comp-trophy" loading="lazy" />
            <div className="ta-comp-ach-title">{data.achievementsLabel}</div>
          </div>

          <div className="ta-comp-ach-stats">
            {data.achievements.map((ach, idx) => {
              const IconComp = COMP_ICONS[ach.icon] || Globe;
              return (
                <React.Fragment key={ach.label}>
                  {idx > 0 && <span className="ta-comp-ach-div" aria-hidden="true" />}
                  <div data-comp-ach-item className="ta-comp-ach-item">
                    <IconComp className="w-5 h-5 text-[#F26A1B]" />
                    <div className="ta-comp-ach-val">{ach.value}</div>
                    <div className="ta-comp-ach-lbl">{ach.label}</div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Featured Leader Showcase: Mr. Bhargav Mehta */}
        <div className="ta-comp-leaders-wrap">
          <h2 className="ta-comp-panel-title">
            Our Corporate <span className="ta-about-accent">Leadership</span>
          </h2>

          <div data-comp-leader className="ta-comp-bhargav-card">
            {/* Left: Executive Circular Portrait + Exact Favicon Emblem */}
            <div className="ta-comp-bhargav-photo-col">
              <div className="ta-comp-bhargav-orbit">
                <div className="ta-comp-bhargav-ring">
                  <img
                    src="/client/company/technoadviser-bhargav-mehta.jpg"
                    alt="Mr. Bhargav Mehta"
                    loading="lazy"
                  />
                </div>

                <div className="ta-comp-bhargav-emblem" aria-hidden="true">
                  <img src="/favicon.webp" alt="" />
                </div>
              </div>

              <div className="ta-comp-bhargav-caption">
                <div className="ta-comp-bhargav-cap-name">Mr. Bhargav Mehta</div>
                <div className="ta-comp-bhargav-cap-role">Founder &amp; CEO</div>
              </div>
            </div>

            {/* Right: Full Introduction */}
            <div className="ta-comp-bhargav-bio-col">
              <h3>Mr. Bhargav Mehta</h3>
              <div className="ta-comp-bhargav-role">
                Founder, Managing Director &amp; CEO – TechnoAdviser Technologies Private Limited
              </div>

              <p>
                Mr. Bhargav Mehta is an entrepreneur and technology professional with a strong
                background in IT, business management, and digital transformation. He holds a{" "}
                <strong>Master of Computer Applications (MCA)</strong> qualification and has built
                his professional career through experience with reputed organizations including{" "}
                <strong>Radixweb, Rightway Solution, and Euthenics</strong>.
              </p>
              <p>
                His professional journey has provided him with valuable exposure to software
                development, technology solutions, business operations, and client management across
                diverse industries.
              </p>
              <p>
                Driven by his entrepreneurial vision and passion for innovation, he established{" "}
                <strong>TechnoAdviser in 2015</strong> with the objective of helping businesses
                leverage technology to simplify operations, improve efficiency, and accelerate
                growth.
              </p>
              <p>
                Today, he leads TechnoAdviser&apos;s strategic direction, business development, and
                technology initiatives, focusing on delivering innovative, scalable, and
                industry-specific digital solutions.
              </p>

              <div className="ta-comp-bhargav-vision">
                <Sparkles className="w-4 h-4 text-[#F26A1B] flex-shrink-0" />
                <span>
                  <strong>His vision:</strong> Empowering businesses through technology, innovation,
                  and sustainable digital growth.
                </span>
              </div>
            </div>
          </div>

          {/* Board of Directors (Names Only) */}
          <div className="ta-comp-board-grid">
            <div data-comp-leader className="ta-comp-board-pill">
              <span className="ta-comp-board-dot" />
              <div>
                <div className="ta-comp-board-name">Uma Mehta</div>
                <div className="ta-comp-board-role">Director</div>
              </div>
            </div>

            <div data-comp-leader className="ta-comp-board-pill">
              <span className="ta-comp-board-dot ta-comp-board-dot-navy" />
              <div>
                <div className="ta-comp-board-name">Late Mr. Dineshchandra Mehta</div>
                <div className="ta-comp-board-role">Ex Founder &amp; Director</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
