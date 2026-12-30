import React from "react";

interface PhoneHoverActionsProps {
  telHref: string;
  whatsappHref?: string;
  label: string;
  children: React.ReactNode;
  className?: string;
}

export const RealisticPhoneSvg: React.FC<{ className?: string }> = ({
  className = "w-5 h-5",
}) => (
  <svg viewBox="0 0 48 48" width="22" height="22" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="taCallBgShared" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="22" fill="url(#taCallBgShared)" />
    <path
      d="M17.2 13.5c-.6-.7-1.7-.7-2.4-.1l-2.3 2c-.9.8-1.2 2-.8 3.2 1.9 5.6 6.4 10.1 12 12 1.2.4 2.4.1 3.2-.8l2-2.3c.6-.7.6-1.8-.1-2.4l-3.1-2.6c-.6-.5-1.5-.5-2.1 0l-1.3 1.1c-.4.3-1 .3-1.4 0-1.6-1.2-3-2.6-4.2-4.2-.3-.4-.3-1 0-1.4l1.1-1.3c.5-.6.5-1.5 0-2.1l-2.6-3.1z"
      fill="#FFFFFF"
    />
  </svg>
);

export const WhatsAppSvg: React.FC<{ className?: string }> = ({
  className = "w-5 h-5",
}) => (
  <svg viewBox="0 0 48 48" width="22" height="22" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="taWaBgShared" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#4ADE80" />
        <stop offset="100%" stopColor="#16A34A" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="22" fill="url(#taWaBgShared)" />
    <path
      d="M24 12.2c-6.5 0-11.8 5.2-11.8 11.7 0 2.1.6 4.2 1.6 6L12 36l6.3-1.7c1.8 1 3.7 1.5 5.7 1.5 6.5 0 11.8-5.3 11.8-11.8S30.5 12.2 24 12.2zm6.8 16.5c-.3.8-1.7 1.5-2.4 1.6-.6.1-1.4.2-2.3-.1-.5-.2-1.2-.4-2.1-.8-3.7-1.6-6.1-5.4-6.3-5.6-.2-.3-1.5-2-1.5-3.8 0-1.8.9-2.7 1.3-3.1.3-.4.8-.5 1-.5h.8c.2 0 .6-.1.9.7.3.8 1.1 2.7 1.2 2.9.1.2.2.4 0 .7-.1.3-.2.4-.4.7-.2.2-.4.5-.6.7-.2.2-.4.4-.2.8.2.4 1 1.7 2.2 2.7 1.5 1.3 2.7 1.7 3.1 1.9.4.2.6.2.9-.1.2-.3 1-1.2 1.3-1.6.3-.4.6-.3 1-.2.4.2 2.4 1.1 2.8 1.3.4.2.7.3.8.5.1.2.1 1-.2 1.8z"
      fill="#FFFFFF"
    />
  </svg>
);

/**
 * Renders a phone number line that reveals Call and WhatsApp action icons on hover.
 */
export const PhoneHoverActions: React.FC<PhoneHoverActionsProps> = ({
  telHref,
  whatsappHref,
  label,
  children,
  className = "",
}) => {
  return (
    <span className={`ta-phone-hover-wrap ${className}`.trim()}>
      <a href={telHref} className="ta-phone-hover-link">
        {children}
      </a>
      <span className="ta-phone-hover-actions">
        <a
          href={telHref}
          className="ta-phone-hover-ico is-call"
          aria-label={`Call ${label}`}
          title={`Call ${label}`}
          onClick={(e) => e.stopPropagation()}
        >
          <RealisticPhoneSvg className="w-5 h-5" />
        </a>
        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="ta-phone-hover-ico is-wa"
            aria-label={`WhatsApp ${label}`}
            title={`WhatsApp ${label}`}
            onClick={(e) => e.stopPropagation()}
          >
            <WhatsAppSvg className="w-5 h-5" />
          </a>
        )}
      </span>
    </span>
  );
};
