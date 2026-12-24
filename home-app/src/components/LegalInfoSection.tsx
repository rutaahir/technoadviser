import React from "react";
import { ArrowLeft, Home, ShieldCheck } from "lucide-react";

interface LegalInfoSectionProps {
  page: "privacy-policy" | "terms" | "cookies";
}

const LEGAL_COPY: Record<
  LegalInfoSectionProps["page"],
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  "privacy-policy": {
    title: "Privacy Policy",
    subtitle: "How TechnoAdviser Technologies Private Limited collects, uses, and safeguards your data.",
    sections: [
      {
        heading: "1. Information We Collect",
        body: "When you submit an enquiry, job application, or contact form on our website, we collect the contact details and project information you voluntarily provide so our team can respond to your request.",
      },
      {
        heading: "2. How We Use Your Information",
        body: "Your information is used strictly to communicate regarding your project enquiry, evaluate career applications, improve website performance, and deliver requested services. We never sell or rent your personal data.",
      },
      {
        heading: "3. Data Protection & Contact",
        body: "We apply industry-standard security controls to protect stored data. For privacy questions or data removal requests, write to info@technoadviser.com.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    subtitle: "Terms governing the use of TechnoAdviser websites, portals, and digital services.",
    sections: [
      {
        heading: "1. Acceptance of Terms",
        body: "By accessing and using this website, you agree to comply with applicable laws and these terms of use.",
      },
      {
        heading: "2. Intellectual Property",
        body: "All branding, software architectures, designs, and published media on this website belong to TechnoAdviser Technologies Private Limited unless otherwise stated.",
      },
      {
        heading: "3. Project Engagements",
        body: "Commercial software, consulting, and maintenance engagements are governed by mutually executed statements of work and service agreements.",
      },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    subtitle: "How cookies and browser storage support your experience on TechnoAdviser.",
    sections: [
      {
        heading: "1. Essential & Preference Storage",
        body: "We use lightweight browser storage for essential session functionality, audio/presenter preferences, and smooth navigation across pages.",
      },
      {
        heading: "2. Analytics & Performance",
        body: "Aggregated analytics help us understand page performance and improve user experience without identifying individual visitors.",
      },
    ],
  },
};

export const LegalInfoSection: React.FC<LegalInfoSectionProps> = ({ page }) => {
  const doc = LEGAL_COPY[page];
  return (
    <section className="ta-detail-page">
      <div className="ta-detail-body" style={{ paddingTop: 36 }}>
        <div className="ta-work-breadcrumb" style={{ marginBottom: 18 }}>
          <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
          <a href="/home">Home</a>
          <span>&gt;</span>
          <strong>{doc.title}</strong>
        </div>

        <div className="ta-blog-detail-shell">
          <div className="ta-detail-badge" style={{ background: "#FFF4EC", color: "#0F1B4D", border: "1px solid rgba(242,106,27,0.25)" }}>
            <ShieldCheck className="w-4 h-4 text-[#F26A1B]" />
            <span>Legal &amp; Compliance</span>
          </div>
          <h1 className="ta-blog-detail-title" style={{ marginTop: 14 }}>{doc.title}</h1>
          <p className="ta-blog-detail-lead">{doc.subtitle}</p>

          <div style={{ display: "grid", gap: 18, marginTop: 24 }}>
            {doc.sections.map((sec) => (
              <div key={sec.heading} className="ta-detail-cap-card">
                <h3>{sec.heading}</h3>
                <p>{sec.body}</p>
              </div>
            ))}
          </div>

          <div className="ta-blog-detail-footer" style={{ marginTop: 28 }}>
            <a href="/home" className="ta-btn-secondary">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
