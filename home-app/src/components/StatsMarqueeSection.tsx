import React from "react";
import { Globe, Rocket, Smile, Trophy, Users } from "lucide-react";
import { IconGlyph } from "./IconGlyph";

interface StatsMarqueeSectionProps {
  serviceMarquee: { label: string; icon: string; tone: string }[];
  stats: { value: number; suffix: string; label: string }[];
  statsQuote: string;
}

function MarqueePillIcon({ label, fallbackIcon, active }: { label: string; fallbackIcon: string; active?: boolean }) {
  const key = label.trim().toLowerCase();
  const strokeColor = active ? "#FFFFFF" : "#F26A1B";

  if (key === "ai & ml") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 4.5a2.5 2.5 0 0 0-4.96-.46 2.5 2.5 0 0 0-1.98 3 2.5 2.5 0 0 0-1.32 4.24 3 3 0 0 0 .34 5.58 2.5 2.5 0 0 0 2.96 3.08A2.5 2.5 0 0 0 12 19.5a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 12 4.5" />
        <path d="M12 4.5v15" />
        <path d="M8.5 9h3" />
        <path d="M12.5 15h3" />
      </svg>
    );
  }

  if (key === "python") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8v2h4v.7H6.6S4 6.2 4 10.3s2.3 3.9 2.3 3.9h1.3v-1.9s-.1-2.3 2.2-2.3h3.9s2.2 0 2.2-2.1V4.1S16.2 2 11.9 2zm-2 1.2a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5z" fill={active ? "#FFFFFF" : "#3776AB"} />
        <path d="M12.1 22c4.1 0 3.8-1.8 3.8-1.8v-2h-4v-.7h5.5S20 17.8 20 13.7s-2.3-3.9-2.3-3.9h-1.3v1.9s.1 2.3-2.2 2.3h-3.9s-2.2 0-2.2 2.1v3.8S7.8 22 12.1 22zm2-1.2a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5z" fill={active ? "#FFFFFF" : "#F59E0B"} />
      </svg>
    );
  }

  if (key === "shopify") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M17.5 6.5 16 5.3a.6.6 0 0 0-.5-.1l-1.1.2a3.3 3.3 0 0 0-2.5-2.4c-.2 0-.4 0-.6.1A3.4 3.4 0 0 0 8.8 5.6L7.3 6a.6.6 0 0 0-.4.5L5.2 19.2a.6.6 0 0 0 .5.7l11.2 1.6a.6.6 0 0 0 .7-.5L18 7a.6.6 0 0 0-.5-.5z" fill={active ? "#FFFFFF" : "#7AB55C"} />
        <path d="M12.8 11.4c-.5-.3-.8-.5-.8-.9 0-.4.4-.7.9-.7.6 0 1 .2 1.3.4l.4-1.2a2.9 2.9 0 0 0-1.6-.4c-1.4 0-2.4.8-2.4 2 0 .9.6 1.5 1.5 1.9.6.3.9.5.9 1 0 .5-.4.8-1 .8-.7 0-1.3-.3-1.6-.5l-.4 1.3c.4.3 1.1.5 1.9.5 1.6 0 2.5-.8 2.5-2.1 0-1-.6-1.6-1.6-2.1z" fill={active ? "#F26A1B" : "#FFFFFF"} />
      </svg>
    );
  }

  if (key === "magento") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2 3.5 6.9v10.2l2.4 1.4V8.3L12 4.8l6.1 3.5v10.2l2.4-1.4V6.9L12 2zm0 6.2-2.4 1.4v10.6L12 21.6l2.4-1.4V9.6L12 8.2z" fill={active ? "#FFFFFF" : "#EE672F"} />
      </svg>
    );
  }

  if (key === "android") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M7.2 8.8h9.6c.7 0 1.2.5 1.2 1.2v6.5c0 .8-.7 1.5-1.5 1.5H15v2.2a1 1 0 1 1-2 0V18h-2v2.2a1 1 0 1 1-2 0V18H7.5c-.8 0-1.5-.7-1.5-1.5V10c0-.7.5-1.2 1.2-1.2zM17 7.6H7a5 5 0 0 1 2.2-3.4L8 2.7a.5.5 0 1 1 .8-.6l1.4 1.6a5.4 5.4 0 0 1 3.6 0l1.4-1.6a.5.5 0 1 1 .8.6l-1.2 1.5A5 5 0 0 1 17 7.6zm-6.8-2.2a.6.6 0 1 0 0 1.2.6.6 0 0 0 0-1.2zm3.6 0a.6.6 0 1 0 0 1.2.6.6 0 0 0 0-1.2z" fill={active ? "#FFFFFF" : "#F26A1B"} />
      </svg>
    );
  }

  if (key === "flutter") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M13.5 2 4 11.5l3 3L19.5 2h-6zm0 9.5L8.2 16.8l3.2 3.2H17l-3.8-3.8 4.8-4.7h-4.5z" fill={active ? "#FFFFFF" : "#F26A1B"} />
      </svg>
    );
  }

  if (key === "ios") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M16.4 12.6c0-2 1.6-3 1.7-3.1-.9-1.4-2.4-1.6-2.9-1.6-1.2-.1-2.4.7-3 .7-.6 0-1.6-.7-2.6-.7-1.3 0-2.6.8-3.3 2-1.4 2.4-.4 6 1 8 .7 1 1.5 2.1 2.5 2 .9 0 1.4-.6 2.6-.6 1.1 0 1.5.6 2.6.6 1.1 0 1.8-1 2.4-2 .8-1.1 1.1-2.2 1.1-2.3-.1 0-2.1-.8-2.1-3zm-2-5.9c.5-.7.9-1.6.8-2.6-.8 0-1.7.5-2.3 1.2-.5.6-.9 1.5-.8 2.5.9.1 1.8-.4 2.3-1.1z" fill={active ? "#FFFFFF" : "#F26A1B"} />
      </svg>
    );
  }

  if (key === "react native") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="2" fill={strokeColor} stroke="none" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
      </svg>
    );
  }

  return <IconGlyph name={fallbackIcon} color={strokeColor} className="w-4 h-4" />;
}

const STAT_META = [
  { icon: Users, tone: "orange" as const },
  { icon: Trophy, tone: "blue" as const },
  { icon: Rocket, tone: "orange" as const },
  { icon: Smile, tone: "blue" as const },
  { icon: Globe, tone: "orange" as const },
];

export const StatsMarqueeSection: React.FC<StatsMarqueeSectionProps> = ({
  serviceMarquee,
  stats,
  statsQuote,
}) => {
  return (
    <section id="ta-stats-band" className="ta-stats-band">
      {/* Ambient HD Vector Waves & Dot Grids (no raster bg) */}
      <svg className="ta-stats-wave-tl" viewBox="0 0 220 220" fill="none" aria-hidden="true">
        <path
          d="M0 0 H155 C 145 75, 90 125, 0 140 Z"
          fill="url(#taStatsWaveTl)"
        />
        <defs>
          <linearGradient id="taStatsWaveTl" x1="0" y1="0" x2="150" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE1C8" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#FFF4EC" stopOpacity="0.1" />
          </linearGradient>
        </defs>
      </svg>

      <svg className="ta-stats-wave-bl" viewBox="0 0 260 180" fill="none" aria-hidden="true">
        <path
          d="M0 180 V 45 C 85 55, 165 105, 220 180 Z"
          fill="url(#taStatsWaveBl)"
        />
        <defs>
          <linearGradient id="taStatsWaveBl" x1="0" y1="60" x2="200" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE7D4" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FFF8F2" stopOpacity="0.15" />
          </linearGradient>
        </defs>
      </svg>

      <svg className="ta-stats-wave-br" viewBox="0 0 420 260" fill="none" aria-hidden="true">
        <path
          d="M 85 260 C 165 190, 290 165, 365 85 C 392 56, 408 24, 420 0 V 260 Z"
          fill="url(#taStatsWaveBr1)"
        />
        <path
          d="M 180 260 C 245 215, 335 185, 420 115 V 260 Z"
          fill="url(#taStatsWaveBr2)"
        />
        <defs>
          <linearGradient id="taStatsWaveBr1" x1="120" y1="260" x2="420" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE3CC" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFB074" stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id="taStatsWaveBr2" x1="200" y1="260" x2="420" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF9642" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#F26A1B" stopOpacity="0.95" />
          </linearGradient>
        </defs>
      </svg>

      <div className="ta-stats-dots-tl" aria-hidden="true" />
      <div className="ta-stats-dots-tr" aria-hidden="true" />
      <div className="ta-stats-dots-bl" aria-hidden="true" />

      <div className="ta-container ta-stats-inner">
        {/* Service Marquee Pills */}
        <div className="ta-marquee-viewport">
          <div data-velocity-marquee className="ta-marquee-track-left">
            {[...serviceMarquee, ...serviceMarquee, ...serviceMarquee].map((s, idx) => {
              const isHighlighted = s.label.trim().toLowerCase() === "ai & ml";
              return (
                <div
                  key={`${s.label}-${idx}`}
                  className={`ta-service-pill ${isHighlighted ? "is-highlighted" : ""}`}
                >
                  <MarqueePillIcon
                    label={s.label}
                    fallbackIcon={s.icon}
                    active={isHighlighted}
                  />
                  <span>{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5 Stat Cards */}
        <div className="ta-stats-grid">
          {stats.map((st, idx) => {
            const meta = STAT_META[idx % STAT_META.length];
            const StatIcon = meta.icon;
            return (
              <div
                key={st.label}
                data-stat-card
                className={`ta-stat-card ${meta.tone === "blue" ? "is-blue" : "is-orange"}`}
              >
                <span className="ta-stat-corner" aria-hidden="true" />
                <div className="ta-stat-ico-circle">
                  <StatIcon className="w-6 h-6" />
                </div>
                <div
                  data-count-target={st.value}
                  data-count-suffix={st.suffix}
                  className="ta-stat-num"
                >
                  0{st.suffix}
                </div>
                <div className="ta-stat-label">{st.label}</div>
                <span className="ta-stat-underline" aria-hidden="true" />
              </div>
            );
          })}
        </div>

        <p
          data-anim="text-fill"
          data-fill-color="#0F1B4D"
          data-muted-color="#C8B6A8"
          className="ta-quote-fill"
        >
          {statsQuote}
        </p>
      </div>
    </section>
  );
};
