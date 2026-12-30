import React, { useEffect } from "react";
import { ArrowRight, Building2, CheckCircle2, Download, FileText, Globe, Home, ShieldCheck } from "lucide-react";

interface CompanyProfileSectionProps {
  onOpenInquiry?: (svc: string) => void;
}

export const CompanyProfileSection: React.FC<CompanyProfileSectionProps> = ({ onOpenInquiry }) => {
  useEffect(() => {
    document.title = "Download Company Profile | TechnoAdviser Technologies";
  }, []);

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <section id="ta-company-profile-page" className="ta-work-page">
      <div className="ta-work-dots-tl" aria-hidden="true" />
      <div className="ta-work-dots-tr" aria-hidden="true" />

      <div className="ta-work-inner" style={{ maxWidth: 980 }}>
        <div className="ta-work-head">
          <div className="ta-work-breadcrumb">
            <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
            <a href="/">Home</a>
            <span>&gt;</span>
            <a href="/about-us">About US</a>
            <span>&gt;</span>
            <strong>Download Company Profile</strong>
          </div>

          <h1 className="ta-work-title">
            Company{" "}
            <span className="ta-work-title-accent">
              Profile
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
          <p className="ta-work-intro" style={{ marginTop: 12 }}>
            Overview of TechnoAdviser Technologies Pvt. Ltd. — our engineering capabilities,
            industry solutions, and global delivery track record.
          </p>
        </div>

        <div
          style={{
            background: "#ffffff",
            border: "1px solid rgba(15, 27, 77, 0.08)",
            borderRadius: 22,
            padding: "28px 30px",
            boxShadow: "0 16px 38px -20px rgba(15, 27, 77, 0.18)",
            display: "grid",
            gap: 22,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 14,
                  background: "#fff4ec",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FileText className="w-6 h-6 text-[#F26A1B]" />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#0f1b4d" }}>
                  TechnoAdviser Corporate Overview
                </h2>
                <p style={{ margin: "3px 0 0", fontSize: 13.5, color: "#64748b" }}>
                  12+ Years of Experience · 600+ Projects Delivered · 30+ Countries Served
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="button" onClick={handlePrintPdf} className="ta-btn-primary ta-cta-glow">
                <Download className="w-4 h-4" />
                <span>Save / Print PDF</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenInquiry?.("Company Profile Request")}
                className="ta-btn-secondary"
              >
                <span>Request Custom Deck</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 14,
            }}
          >
            {[
              { icon: Building2, title: "Web & SaaS Engineering", desc: "React, Node.js, Laravel, Python, WordPress & Custom Portals." },
              { icon: Globe, title: "Mobile & Data Solutions", desc: "Android, iOS, Flutter, React Native, Web/App Scraping & Analytics." },
              { icon: ShieldCheck, title: "Digital Growth & Support", desc: "Technical SEO, Social Media, Google Ads & Annual Maintenance." },
            ].map((card) => {
              const IconComp = card.icon;
              return (
                <div
                  key={card.title}
                  style={{
                    padding: "16px 18px",
                    borderRadius: 14,
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <IconComp className="w-5 h-5 text-[#F26A1B]" />
                  <h3 style={{ margin: "10px 0 6px", fontSize: 15, fontWeight: 700, color: "#0f1b4d" }}>
                    {card.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: "#475569" }}>
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, paddingTop: 6 }}>
            {[
              "Founded in 2014 · Ahmedabad, India",
              "40+ Skilled Professionals",
              "99% Client Satisfaction",
            ].map((pt) => (
              <span
                key={pt}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#0f1b4d",
                }}
              >
                <CheckCircle2 className="w-4 h-4 text-[#F26A1B]" />
                <span>{pt}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
