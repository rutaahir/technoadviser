import React, { useMemo } from "react";
import { FolderKanban, Handshake, Trophy, Users } from "lucide-react";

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

          <div className="ta-clients-subhead-wrap">
            <span className="ta-clients-subhead-line" aria-hidden="true" />
            <h2>
              Our Valuable <span className="ta-about-accent">Clients</span>
            </h2>
            <span className="ta-clients-subhead-line" aria-hidden="true" />
          </div>
          <p className="ta-clients-sub2">
            Trusted by businesses across industries — from startups to established enterprises.
          </p>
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

        {/* Bottom Stats Pill */}
        <div data-clients-stats className="ta-clients-stats-pill">
          <div className="ta-clients-stat-item">
            <span className="ta-clients-stat-ico">
              <FolderKanban className="w-6 h-6 text-[#F26A1B]" />
            </span>
            <div>
              <div className="ta-clients-stat-val">600+</div>
              <div className="ta-clients-stat-lbl">Projects Delivered</div>
            </div>
          </div>

          <span className="ta-clients-stat-div" aria-hidden="true" />

          <div className="ta-clients-stat-item">
            <span className="ta-clients-stat-ico">
              <Trophy className="w-6 h-6 text-[#F26A1B]" />
            </span>
            <div>
              <div className="ta-clients-stat-val">10+</div>
              <div className="ta-clients-stat-lbl">Years Experience</div>
            </div>
          </div>

          <span className="ta-clients-stat-div" aria-hidden="true" />

          <div className="ta-clients-stat-item">
            <span className="ta-clients-stat-ico">
              <Users className="w-6 h-6 text-[#F26A1B]" />
            </span>
            <div>
              <div className="ta-clients-stat-val">15+</div>
              <div className="ta-clients-stat-lbl">Industries Served</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
