import React, { useMemo } from "react";
import { Handshake } from "lucide-react";

interface ClientLogo {
  name: string;
  logo: string;
}

interface OurClientsSectionProps {
  items: ClientLogo[];
}

export const OurClientsSection: React.FC<OurClientsSectionProps> = ({ items }) => {
  const uniqueItems = useMemo(() => {
    const seen = new Set<string>();
    return items.filter((item) => {
      const key = item.name.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [items]);

  return (
    <section id="ta-our-clients" className="ta-clients-page">
      {/* Ambient dot grids */}
      <div className="ta-clients-dots-tl" aria-hidden="true" />
      <div className="ta-clients-dots-tr" aria-hidden="true" />
      <div className="ta-clients-dots-bl" aria-hidden="true" />
      <div className="ta-clients-dots-br" aria-hidden="true" />

      <div className="ta-clients-inner">
        {/* Header */}
        <div data-clients-header className="ta-clients-head">
          <div className="ta-clients-pill-wrap">
            <span className="ta-clients-pill-line" aria-hidden="true" />
            <span className="ta-clients-badge">
              <Handshake className="w-4 h-4 text-[#F26A1B]" />
              Our Trusted Partners
            </span>
            <span className="ta-clients-pill-line" aria-hidden="true" />
          </div>

          <h1 className="ta-clients-title">
            Our{" "}
            <span className="ta-clients-title-accent">
              Valuable Clients
              <svg className="ta-clients-swoosh" viewBox="0 0 260 14" fill="none" aria-hidden="true">
                <path
                  d="M3 10 Q 130 2, 257 8"
                  stroke="#F26A1B"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="ta-clients-sub">Our valuable clients from multiple industries.</p>
        </div>

        {/* Clean, Elegant White Client Logo Cards (Dynamic from DB) */}
        <div className="ta-clients-grid">
          {uniqueItems.map((client, idx) => (
            <div
              key={`${client.name}-${idx}`}
              data-client-card
              data-ta-tilt
              className="ta-client-card"
            >
              <div data-ta-glare className="ta-glare-layer" />
              <div className="ta-client-logo-wrap">
                <img src={client.logo} alt={client.name} loading="lazy" />
              </div>
              <div className="ta-client-card-name">{client.name}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
