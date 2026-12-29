import { useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { PhoneHoverActions } from "./PhoneHoverActions";
import { submitQuickEnquiry } from "../api/homeApi";

const SERVICE_OPTIONS = [
  "General Enquiry",
  "Web Development",
  "E-Commerce Solutions",
  "Mobile Application",
  "Data Scraping & Analytics",
  "Digital Marketing & SEO",
  "Custom Software / ERP / CRM",
  "UI / UX Design",
  "Dedicated Team / Hire Experts",
  "Annual Maintenance Contract",
];

export interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
  defaultService?: string;
}

export function InquiryModal({
  open,
  onClose,
  defaultService = "General Enquiry",
}: InquiryModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState(defaultService);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setService(defaultService);
    setError(null);
    setSuccessMsg(null);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, defaultService, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      service: service.trim() || "General Enquiry",
      message: message.trim(),
    };

    if (!trimmed.name || !trimmed.email || !trimmed.phone || !trimmed.message) {
      setError("Please fill in your name, email, phone number, and project details.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitQuickEnquiry(trimmed);
      setSuccessMsg(res.message || "Thank you! Your inquiry has been sent to our team.");
      setName("");
      setEmail("");
      setPhone("");
      setService(defaultService);
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="ta-inquiry-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ta-inquiry-modal-title"
      onClick={onClose}
    >
      <div className="ta-inquiry-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="ta-inquiry-close"
          onClick={onClose}
          aria-label="Close inquiry popup"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Branded Panel */}
        <aside className="ta-inquiry-aside">
          <div className="ta-inquiry-aside-glow" aria-hidden="true" />
          <div className="ta-inquiry-aside-badge">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Start Your Project</span>
          </div>

          <h3 className="ta-inquiry-aside-title">
            Let&apos;s Build Something <span>Extraordinary</span>
          </h3>
          <p className="ta-inquiry-aside-copy">
            Tell us what you&apos;re planning and our solution architects will get back with a
            tailored roadmap.
          </p>

          <div className="ta-inquiry-trust-list">
            <div className="ta-inquiry-trust-item">
              <Clock className="w-4 h-4 text-[#FB923C]" />
              <span>Response within 24 business hours</span>
            </div>
            <div className="ta-inquiry-trust-item">
              <ShieldCheck className="w-4 h-4 text-[#FB923C]" />
              <span>100% confidential &amp; NDA protected</span>
            </div>
          </div>

          <div className="ta-inquiry-direct">
            <div className="ta-inquiry-direct-label">Direct Connect</div>
            <div className="ta-inquiry-direct-link">
              <Phone className="w-3.5 h-3.5" />
              <PhoneHoverActions
                telHref="tel:+918490911181"
                whatsappHref="https://wa.me/918490911181"
                label="+91 84 9091 1181"
              >
                +91 84 9091 1181
              </PhoneHoverActions>
            </div>
            <a href="mailto:Enquiry@technoadviser.com" className="ta-inquiry-direct-link">
              <Mail className="w-3.5 h-3.5" />
              <span>Enquiry@technoadviser.com</span>
            </a>
          </div>
        </aside>

        {/* Right Form Panel */}
        <div className="ta-inquiry-body">
          <div className="ta-inquiry-header">
            <span className="ta-inquiry-eyebrow">Quick Inquiry</span>
            <h3 id="ta-inquiry-modal-title" className="ta-inquiry-title">
              Send Your <span>Inquiry</span>
            </h3>
            <p className="ta-inquiry-sub">
              Fill in your details below and we&apos;ll take it from there.
            </p>
          </div>

          {successMsg ? (
            <div className="ta-inquiry-success">
              <div className="ta-inquiry-success-ring">
                <CheckCircle2 className="w-11 h-11 text-[#16A34A]" />
              </div>
              <h4>Inquiry Sent!</h4>
              <p>{successMsg}</p>
              <button type="button" className="ta-cta-btn-orange ta-cta-glow" onClick={onClose}>
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="ta-inquiry-form" noValidate>
              <div className="ta-inquiry-grid">
                <label className="ta-inquiry-field">
                  <span>Full Name *</span>
                  <div className="ta-inquiry-input-wrap">
                    <User className="ta-inquiry-input-ico" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      autoFocus
                    />
                  </div>
                </label>

                <label className="ta-inquiry-field">
                  <span>Email Address *</span>
                  <div className="ta-inquiry-input-wrap">
                    <Mail className="ta-inquiry-input-ico" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </label>

                <label className="ta-inquiry-field">
                  <span>Phone / WhatsApp *</span>
                  <div className="ta-inquiry-input-wrap">
                    <Phone className="ta-inquiry-input-ico" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </label>

                <label className="ta-inquiry-field">
                  <span>Service Interested In *</span>
                  <div className="ta-inquiry-input-wrap">
                    <Layers className="ta-inquiry-input-ico" />
                    <select value={service} onChange={(e) => setService(e.target.value)} required>
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>
              </div>

              <label className="ta-inquiry-field">
                <span>Project Details / Message *</span>
                <div className="ta-inquiry-input-wrap ta-inquiry-input-wrap--textarea">
                  <MessageSquare className="ta-inquiry-input-ico ta-inquiry-input-ico--top" />
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </div>
              </label>

              {error && <div className="ta-inquiry-error">{error}</div>}

              <div className="ta-inquiry-actions">
                <button type="button" className="ta-inquiry-cancel" onClick={onClose}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ta-cta-btn-orange ta-cta-glow"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Inquiry</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
