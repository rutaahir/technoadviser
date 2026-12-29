import React, { useState } from "react";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  CloudUpload,
  Code2,
  Home,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Settings,
  User,
} from "lucide-react";
import { submitQuickEnquiry } from "../api/homeApi";
import { PhoneHoverActions } from "./PhoneHoverActions";

const CONTACT_CHANNELS = [
  {
    label: "SALES",
    phone: "+91 84 9091 1181",
    email: "sales@technoadviser.com",
    href: "tel:+918490911181",
    icon: Phone,
    tone: "#F26A1B",
  },
  {
    label: "ADMIN",
    phone: "+91 79 4592 7828",
    email: "info@technoadviser.com",
    href: "tel:+917945927828",
    icon: User,
    tone: "#2563EB",
  },
  {
    label: "CAREER",
    phone: "+91 96 0129 6969",
    email: "career@technoadviser.com",
    href: "tel:+919601296969",
    icon: Briefcase,
    tone: "#7C3AED",
  },
];

const SERVICE_OPTIONS = [
  "Web Development",
  "Mobile App Development",
  "E-Commerce Solutions",
  "ERP / CRM Custom Software",
  "Data Scraping & Analytics",
  "SEO & Digital Marketing",
  "UI / UX Design",
  "Business Consulting",
];

export const ContactSection: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!name.trim() || !email.trim() || !message.trim()) {
      setFeedback({ type: "err", text: "Please fill in your name, email, and project message." });
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitQuickEnquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        service: service || "General Enquiry",
        message: message.trim(),
      });
      setFeedback({
        type: "ok",
        text: res.message || "Thank you! Our team will contact you within one business day.",
      });
      setName("");
      setEmail("");
      setPhone("");
      setService("");
      setMessage("");
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to send message. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="ta-contact-page" className="ta-cnt-page">
      {/* Ambient dot grids, top-left building, top-right support rep & left floating rail */}
      <div className="ta-cnt-dots-tl" aria-hidden="true" />
      <div className="ta-cnt-dots-tr" aria-hidden="true" />
      <div className="ta-cnt-dots-mr" aria-hidden="true" />

      <div className="ta-cnt-building-tl" aria-hidden="true">
        <img src="/client/contact/technoadviser-contact-building.jpg" alt="" loading="lazy" />
      </div>

      <div data-cnt-support className="ta-cnt-support-tr">
        <img
          src="/client/contact/technoadviser-contact-support.png"
          alt="TechnoAdviser Support"
          className="ta-cnt-support-img ta-float-slow"
          loading="lazy"
        />
      </div>

      <div className="ta-cnt-left-rail" aria-hidden="true">
        <span className="ta-srv-rail-pill ta-float-slow">
          <Code2 className="w-5 h-5 text-[#0F1B4D]" />
        </span>
        <span className="ta-srv-rail-pill ta-float-alt">
          <CloudUpload className="w-5 h-5 text-[#0F1B4D]" />
        </span>
        <span className="ta-srv-rail-pill ta-float-slow">
          <Settings className="w-5 h-5 text-[#0F1B4D]" />
        </span>
      </div>

      <div className="ta-cnt-inner">
        {/* Header */}
        <div data-cnt-header className="ta-cnt-head">
          <div className="ta-work-breadcrumb">
            <Home className="w-3.5 h-3.5 text-[#F26A1B]" />
            <span>Home &gt; <strong>Contact</strong></span>
          </div>

          <h1 className="ta-cnt-title">
            Let&apos;s <span className="ta-about-accent">Talk</span>
          </h1>
          <p className="ta-cnt-sub">
            Tell us about your project — we&apos;ll respond within one business day.
          </p>

          <div className="ta-reviews-divider" aria-hidden="true">
            <span />
            <div className="ta-reviews-div-badge">
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </div>
            <span />
          </div>
        </div>

        {/* 3 Contact Channels Row */}
        <div className="ta-cnt-channels-grid">
          {CONTACT_CHANNELS.map((ch) => {
            const IconComp = ch.icon;
            const waNum = ch.phone.replace(/\D/g, "");
            return (
              <div
                key={ch.label}
                data-cnt-channel
                data-ta-tilt
                className="ta-cnt-channel-card"
              >
                <div data-ta-glare className="ta-glare-layer" />
                <div
                  className="ta-cnt-channel-ico"
                  style={{ background: `${ch.tone}16`, color: ch.tone }}
                >
                  <IconComp className="w-6 h-6" />
                </div>
                <div className="ta-cnt-channel-body">
                  <div className="ta-cnt-channel-lbl">{ch.label}</div>
                  <div className="ta-cnt-channel-phone">
                    <PhoneHoverActions
                      telHref={ch.href}
                      whatsappHref={`https://wa.me/${waNum}`}
                      label={`${ch.label} ${ch.phone}`}
                    >
                      {ch.phone}
                    </PhoneHoverActions>
                  </div>
                  <a href={`mailto:${ch.email}`} className="ta-cnt-channel-email" style={{ textDecoration: "none" }}>
                    {ch.email}
                  </a>
                </div>
                <ChevronRight className="w-5 h-5 text-[#F26A1B] flex-shrink-0" />
              </div>
            );
          })}
        </div>

        {/* Main 2-Column Contact Form + Office & Map */}
        <div className="ta-cnt-main-grid">
          {/* Left: Send us a message */}
          <div data-cnt-form className="ta-cnt-form-card">
            <div className="ta-cnt-form-head">
              <span className="ta-cnt-form-ico">
                <Send className="w-5 h-5 text-white" />
              </span>
              <div>
                <h2>
                  Send us a <span className="ta-about-accent">message</span>
                </h2>
                <p>We&apos;d love to hear from you. Fill out the form below and we&apos;ll get back to you soon.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="ta-cnt-form">
              <div className="ta-cnt-form-row">
                <div className="ta-cnt-field">
                  <User className="w-4 h-4 text-[#0F1B4D]" />
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="ta-cnt-field">
                  <Mail className="w-4 h-4 text-[#0F1B4D]" />
                  <input
                    type="email"
                    required
                    placeholder="Email *"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="ta-cnt-form-row">
                <div className="ta-cnt-field">
                  <Phone className="w-4 h-4 text-[#0F1B4D]" />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="ta-cnt-field">
                  <Settings className="w-4 h-4 text-[#0F1B4D]" />
                  <select
                    aria-label="Service Interested"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                  >
                    <option value="">Service Interested</option>
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="ta-cnt-field ta-cnt-textarea">
                <MessageSquare className="w-4 h-4 text-[#0F1B4D] mt-1" />
                <textarea
                  required
                  rows={4}
                  placeholder="Tell us about your requirement... *"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              {feedback && (
                <div className={`ta-cnt-feedback ${feedback.type === "ok" ? "is-ok" : "is-err"}`}>
                  {feedback.type === "ok" && <CheckCircle2 className="w-4 h-4" />}
                  <span>{feedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                data-magnetic
                className="ta-cnt-submit-btn ta-cta-glow"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? "Sending..." : "Send Message"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Right: Our Office + Interactive Map */}
          <div data-cnt-office className="ta-cnt-office-col">
            <div className="ta-cnt-office-card">
              <div className="ta-cnt-office-head">
                <span className="ta-cnt-office-pin">
                  <MapPin className="w-5 h-5 text-[#F26A1B]" />
                </span>
                <h3>Our Office</h3>
              </div>
              <p>
                Titanium Business Park, B - 1003,
                <br />
                Railway Underpass/Crossing, off Sarkhej - Gandhinagar Highway,
                <br />
                near Makarba, Ahmedabad, Gujarat 380051
              </p>
            </div>

            <div className="ta-cnt-map-card">
              <iframe
                title="TechnoAdviser Office Location"
                src="https://www.google.com/maps?q=Titanium+Business+Park+Makarba+Ahmedabad+380051&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="ta-cnt-map-pin-badge">
                <MapPin className="w-4 h-4 text-[#F26A1B]" />
                <span>TechnoAdviser Technologies Pvt. Ltd.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
