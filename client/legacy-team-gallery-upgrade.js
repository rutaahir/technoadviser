(function () {
  var STYLE_ID = "ta-team-special-day-css";
  var MEET_CLASS = "ta-cm-marquee-wrap";
  var BENTO_CLASS = "ta-sd-bento-wrap";
  var OUTING_CLASS = "ta-to-showcase-wrap";
  var LIGHTBOX_ID = "ta-sd-lightbox";

  var SPECIAL_DAY_CONFIG = {
    rotateIntervalMs: 3500,
    swapDurationMs: 900,
    entranceDurationMs: 700,
    entranceStaggerMs: 90,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    maxTiltDeg: 4,
    hoverZoom: 1.07,
    defaultFocalPoint: "center 25%",
    // Non-adjacent slot swap orders for 7 (desktop), 5 (tablet), 3 (mobile)
    swapOrders: {
      7: [0, 6, 1, 4, 2, 5, 3], // a -> g -> b -> e -> c -> f -> d
      5: [0, 4, 1, 3, 2],       // a -> e -> b -> d -> c
      3: [0, 2, 1],             // a -> c -> b
    },
  };

  var AREA_NAMES = ["a", "b", "c", "d", "e", "f", "g"];

  var galleryState = {
    clientsMeetUp: [],
    specialDay: [],
    teamOuting: [],
  };

  var apiLoaded = false;
  var apiLoading = false;
  var activeSpecialCleanup = null;

  function prefersReducedMotion() {
    return (
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function isDesktopHover() {
    return (
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
    );
  }

  function getBreakpointVisibleMax() {
    var w = typeof window !== "undefined" ? window.innerWidth : 1440;
    if (w >= 1024) return 7;
    if (w >= 768) return 5;
    return 3;
  }

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "@keyframes taCmMarquee { 0% { transform: translate3d(0, 0, 0); } 100% { transform: translate3d(-50%, 0, 0); } }",
      "@keyframes taSdSheen { 0% { transform: translateX(-140%) skewX(-18deg); } 100% { transform: translateX(240%) skewX(-18deg); } }",
      "@keyframes taSdKenBurns { 0% { transform: scale(1); } 100% { transform: scale(1.06); } }",
      "@keyframes taLbFadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }",
      "@keyframes taSdShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }",

      "body.ta-team-gallery-page .container-pro { width: 95% !important; max-width: 1440px !important; margin-left: auto !important; margin-right: auto !important; padding-left: 0 !important; padding-right: 0 !important; }",

      /* About Us-style Ambient Background Effects (dot grids + soft glow orbs) */
      ".ta-tg-ambient-dots { position: absolute; width: 96px; height: 56px; background-image: radial-gradient(rgba(242, 106, 27, 0.28) 2px, transparent 2px); background-size: 14px 14px; pointer-events: none; z-index: 1; }",
      ".ta-tg-ambient-dots.is-tr { top: 28px; right: 3%; }",
      ".ta-tg-ambient-dots.is-bl { bottom: 28px; left: 3%; }",
      ".ta-tg-ambient-orb { position: absolute; border-radius: 999px; filter: blur(60px); pointer-events: none; z-index: 0; }",
      ".ta-tg-ambient-orb.is-orange { width: 320px; height: 320px; top: -60px; right: 6%; background: radial-gradient(circle, rgba(242, 106, 27, 0.14), transparent 70%); }",
      ".ta-tg-ambient-orb.is-blue { width: 300px; height: 300px; bottom: -60px; left: 5%; background: radial-gradient(circle, rgba(37, 99, 235, 0.1), transparent 70%); }",
      ".ta-tg-scroll-head { opacity: 0; transform: translateY(26px); transition: opacity 700ms cubic-bezier(0.22, 1, 0.36, 1), transform 700ms cubic-bezier(0.22, 1, 0.36, 1); }",
      ".ta-tg-scroll-head.is-visible { opacity: 1; transform: translateY(0); }",

      /* About-Us Style Hero Header for /team-gallery */
      ".ta-tg-hero-upgraded { position: relative; overflow: hidden; padding: 18px 2.5vw 22px !important; background: linear-gradient(180deg, #f3f6fd 0%, #f8fafe 55%, #fff9f4 100%) !important; text-align: center; }",
      ".ta-tg-hero-inner { position: relative; z-index: 2; width: 95%; max-width: 1100px; margin: 0 auto; display: flex; flex-direction: column; align-items: center; }",
      ".ta-tg-hero-crumb { display: inline-flex; align-items: center; gap: 8px; padding: 6px 16px; border-radius: 999px; background: rgba(255,255,255,0.94); border: 1px solid rgba(242,106,27,0.35); font-size: 12.5px; color: #475569; margin-bottom: 14px; box-shadow: 0 8px 20px -12px rgba(15,27,77,0.16); }",
      ".ta-tg-hero-crumb a { color: #475569; text-decoration: none; font-weight: 600; }",
      ".ta-tg-hero-crumb a:hover { color: #f26a1b; }",
      ".ta-tg-hero-crumb strong { color: #0f1b4d; font-weight: 700; }",
      ".ta-tg-hero-pill-wrap { display: inline-flex; align-items: center; gap: 12px; margin-bottom: 8px; }",
      ".ta-tg-hero-line { width: 42px; height: 1.5px; background: linear-gradient(90deg, transparent, #f26a1b); }",
      ".ta-tg-hero-line.is-right { background: linear-gradient(90deg, #f26a1b, transparent); }",
      ".ta-tg-hero-badge { display: inline-flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 700; color: #0f1b4d; letter-spacing: 0.03em; text-transform: uppercase; }",
      ".ta-tg-hero-title { margin: 4px 0 12px; font-family: 'Poppins', sans-serif; font-size: clamp(2.3rem, 4.2vw, 3.4rem); font-weight: 900; color: #0f1b4d; line-height: 1.1; letter-spacing: -0.025em; }",
      ".ta-tg-hero-accent { position: relative; display: inline-block; color: #f26a1b; }",
      ".ta-tg-hero-swoosh { position: absolute; left: 0; bottom: -8px; width: 100%; height: 12px; pointer-events: none; }",
      ".ta-tg-hero-sub-row { display: inline-flex; align-items: center; gap: 16px; max-width: 720px; margin-top: 6px; }",
      ".ta-tg-hero-sub-line { width: 38px; height: 1.5px; background: rgba(242,106,27,0.45); flex-shrink: 0; }",
      ".ta-tg-hero-sub { margin: 0; font-size: 15px; line-height: 1.6; color: #475569; font-weight: 500; }",

      /* Clients Meet Up — Marquee Showcase */
      ".ta-cm-section-upgraded { position: relative; overflow: hidden; padding-top: 26px !important; padding-bottom: 30px !important; background: linear-gradient(180deg, #fff9f4 0%, #f5f8fe 100%) !important; }",
      ".ta-cm-marquee-wrap { width: 100%; margin: 22px auto 0; position: relative; z-index: 2; }",
      ".ta-cm-viewport { overflow: hidden; padding: 10px 0 18px; -webkit-mask-image: linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent); mask-image: linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent); }",
      ".ta-cm-track { display: flex; gap: 20px; width: max-content; animation: taCmMarquee 38s linear infinite; will-change: transform; }",
      ".ta-cm-viewport:hover .ta-cm-track { animation-play-state: paused; }",
      ".ta-cm-card { position: relative; flex: 0 0 clamp(270px, 26vw, 390px); height: clamp(210px, 19vw, 275px); border-radius: 20px; overflow: hidden; cursor: pointer; background: #0f1b4d; border: 1px solid rgba(255,255,255,0.9); box-shadow: 0 18px 38px -18px rgba(15, 27, 77, 0.22); transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.4s ease, border-color 0.35s ease; }",
      ".ta-cm-card:hover { transform: translateY(-6px) scale(1.02); border-color: rgba(242, 106, 27, 0.55); box-shadow: 0 26px 52px -18px rgba(242, 106, 27, 0.3), 0 14px 28px -14px rgba(15, 27, 77, 0.22); }",
      ".ta-cm-card img { width: 100%; height: 100%; object-fit: cover; object-position: center 25%; display: block; transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), filter 0.4s ease; }",
      ".ta-cm-card:hover img { transform: scale(1.07); filter: saturate(1.08); }",

      /* Shared Overlay + Sheen */
      ".ta-sd-sheen { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 4; }",
      ".ta-sd-sheen::after { content: ''; position: absolute; top: 0; bottom: 0; left: 0; width: 45%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent); transform: translateX(-140%) skewX(-18deg); }",
      ".ta-cm-card:hover .ta-sd-sheen::after, .ta-to-card:hover .ta-sd-sheen::after { animation: taSdSheen 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards; }",

      /* =====================================================================
         Special Day — Gapless CSS Grid with grid-template-areas
         ===================================================================== */
      ".ta-sd-section-upgraded { position: relative; overflow: hidden; padding-top: 28px !important; padding-bottom: 32px !important; background: linear-gradient(180deg, #f5f8fe 0%, #fff9f4 100%) !important; }",
      ".ta-sd-bento-wrap { width: 100%; max-width: 1360px; margin: 22px auto 0; position: relative; z-index: 2; }",

      /* Mobile (< 768px): 2 columns, 10px gap, 3 images */
      ".ta-sd-bento-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: clamp(148px, 38vw, 220px); gap: 10px; grid-template-areas: 'a a' 'b c'; }",
      ".ta-sd-bento-grid[data-count='1'] { grid-template-columns: 1fr; grid-template-areas: 'a'; grid-auto-rows: clamp(220px, 52vw, 340px); }",
      ".ta-sd-bento-grid[data-count='2'] { grid-template-areas: 'a b'; }",

      /* Tablet (768px to 1023px): 4 columns, 2 rows, 5 images */
      "@media (min-width: 768px) and (max-width: 1023px) {",
      "  .ta-sd-bento-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: clamp(150px, 19vw, 210px); gap: 14px; grid-template-areas: 'a a b c' 'a a d e'; }",
      "  .ta-sd-bento-grid[data-count='1'] { grid-template-columns: 1fr; grid-template-areas: 'a'; grid-auto-rows: clamp(260px, 36vw, 380px); }",
      "  .ta-sd-bento-grid[data-count='2'] { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-areas: 'a b'; grid-auto-rows: clamp(240px, 30vw, 340px); }",
      "  .ta-sd-bento-grid[data-count='3'] { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-areas: 'a a b b' 'a a c c'; }",
      "  .ta-sd-bento-grid[data-count='4'] { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-areas: 'a a b c' 'a a d d'; }",
      "}",

      /* Desktop (1024px+): 4 columns, 3 rows, 7 images, 16px gap */
      "@media (min-width: 1024px) {",
      "  .ta-sd-bento-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: clamp(155px, 14.5vw, 225px); gap: 16px; grid-template-areas: 'b a a c' 'b a a d' 'e f g g'; }",
      "  .ta-sd-bento-grid[data-count='1'] { grid-template-columns: 1fr; grid-template-areas: 'a'; grid-auto-rows: clamp(280px, 36vw, 440px); }",
      "  .ta-sd-bento-grid[data-count='2'] { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-areas: 'a b'; grid-auto-rows: clamp(260px, 26vw, 380px); }",
      "  .ta-sd-bento-grid[data-count='3'] { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-areas: 'b a a c' 'b a a c'; }",
      "  .ta-sd-bento-grid[data-count='4'] { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-areas: 'b a a c' 'b a a d'; }",
      "  .ta-sd-bento-grid[data-count='5'] { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-areas: 'b a a c' 'b a a d' 'e e e e'; }",
      "  .ta-sd-bento-grid[data-count='6'] { grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-areas: 'b a a f' 'b a a f' 'd e c f'; }",
      "}",

      ".ta-sd-card { position: relative; overflow: hidden; border-radius: 18px; background: #f1f5f9; cursor: pointer; box-shadow: 0 16px 38px -20px rgba(15, 27, 77, 0.22); border: 1px solid rgba(255, 255, 255, 0.92); opacity: 0; transform: translateY(40px) scale(0.94); will-change: transform, opacity; transition: transform 700ms cubic-bezier(0.22, 1, 0.36, 1), opacity 700ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease, border-color 0.35s ease; padding: 0; text-align: left; }",
      ".ta-sd-card:focus-visible { outline: 3px solid #f26a1b; outline-offset: 3px; }",
      ".ta-sd-card.is-visible { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }",

      /* Assign grid areas */
      ".ta-sd-card[data-area='a'] { grid-area: a; }",
      ".ta-sd-card[data-area='b'] { grid-area: b; }",
      ".ta-sd-card[data-area='c'] { grid-area: c; }",
      ".ta-sd-card[data-area='d'] { grid-area: d; }",
      ".ta-sd-card[data-area='e'] { grid-area: e; }",
      ".ta-sd-card[data-area='f'] { grid-area: f; }",
      ".ta-sd-card[data-area='g'] { grid-area: g; }",

      /* Shimmer Skeleton */
      ".ta-sd-skeleton { position: absolute; inset: 0; z-index: 1; background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%); background-size: 200% 100%; animation: taSdShimmer 1.4s infinite linear; transition: opacity 0.35s ease; }",
      ".ta-sd-skeleton.is-loaded { opacity: 0; pointer-events: none; }",

      /* Stacked crossfade + clip-path wipe images */
      ".ta-sd-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; z-index: 2; opacity: 1; transform: scale(1); clip-path: inset(0 0 0 0); will-change: transform, opacity, clip-path; transition: opacity 900ms cubic-bezier(0.22, 1, 0.36, 1), transform 900ms cubic-bezier(0.22, 1, 0.36, 1), clip-path 900ms cubic-bezier(0.22, 1, 0.36, 1); }",
      ".ta-sd-img.is-entering { opacity: 0; transform: scale(1.08); clip-path: inset(10% 0 0 0); z-index: 3; }",
      ".ta-sd-img.is-entering.is-active { opacity: 1; transform: scale(1); clip-path: inset(0 0 0 0); }",

      /* Idle Ken Burns zoom (1 -> 1.06 over 8s) on large tile 'a' only */
      ".ta-sd-card[data-area='a'].is-visible .ta-sd-img:not(.is-entering) { animation: taSdKenBurns 8s ease-in-out infinite alternate; }",

      /* Orange gradient overlay + sliding caption */
      ".ta-sd-overlay { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(242,106,27,0) 35%, rgba(217,87,15,0.84) 100%); opacity: 0; transition: opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1); z-index: 5; display: flex; flex-direction: column; justify-content: flex-end; padding: 18px 20px; pointer-events: none; }",
      ".ta-sd-card:hover .ta-sd-overlay, .ta-sd-card:focus-visible .ta-sd-overlay, .ta-cm-card:hover .ta-sd-overlay { opacity: 1; }",
      ".ta-sd-tag { display: inline-flex; align-self: flex-start; padding: 4px 11px; border-radius: 999px; background: rgba(255, 255, 255, 0.94); color: #d9570f; font-size: 11px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; margin-bottom: 6px; transform: translateY(10px); transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1); }",
      ".ta-sd-card:hover .ta-sd-tag, .ta-sd-card:focus-visible .ta-sd-tag, .ta-cm-card:hover .ta-sd-tag { transform: translateY(0); }",
      ".ta-sd-cap { color: #ffffff; font-family: 'Poppins', sans-serif; font-size: 15px; font-weight: 700; margin: 0; transform: translateY(12px); transition: transform 0.42s cubic-bezier(0.22, 1, 0.36, 1); }",
      ".ta-sd-card:hover .ta-sd-cap, .ta-sd-card:focus-visible .ta-sd-cap, .ta-cm-card:hover .ta-sd-cap { transform: translateY(0); }",

      /* Desktop-only hover zoom (1.07) & shadow */
      "@media (hover: hover) and (pointer: fine) {",
      "  .ta-sd-card.is-visible:hover { box-shadow: 0 28px 56px -18px rgba(242, 106, 27, 0.3), 0 14px 30px -14px rgba(15, 27, 77, 0.22); border-color: rgba(242, 106, 27, 0.5); }",
      "  .ta-sd-card:hover .ta-sd-img { animation: none !important; transform: scale(1.07); }",
      "}",

      /* View All button */
      ".ta-sd-footer-row { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 12px; margin-top: 22px; }",
      ".ta-sd-view-all { display: inline-flex; align-items: center; gap: 8px; padding: 12px 28px; border-radius: 999px; background: #ffffff; border: 1.5px solid #f26a1b; color: #0f1b4d; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: 0 10px 24px -12px rgba(242, 106, 27, 0.28); transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), background 0.28s ease, color 0.28s ease, box-shadow 0.28s ease; }",
      ".ta-sd-view-all:hover, .ta-sd-view-all:focus-visible { background: #f26a1b; color: #ffffff; transform: translateY(-3px); box-shadow: 0 16px 32px -10px rgba(242, 106, 27, 0.5); outline: none; }",

      /* Reduced motion support: no auto motion, simple fades */
      "@media (prefers-reduced-motion: reduce) {",
      "  .ta-sd-card { transition: opacity 0.3s ease !important; transform: none !important; }",
      "  .ta-sd-card[data-area='a'].is-visible .ta-sd-img { animation: none !important; }",
      "  .ta-sd-img { transition: opacity 0.4s ease !important; clip-path: none !important; transform: none !important; }",
      "  .ta-sd-card:hover .ta-sd-img { transform: none !important; }",
      "}",

      /* Team Outing Showcase (untouched) */
      ".ta-to-section-upgraded { position: relative; overflow: hidden; padding-top: 28px !important; padding-bottom: 32px !important; background: linear-gradient(180deg, #fff9f4 0%, #f5f8fe 100%) !important; }",
      ".ta-to-showcase-wrap { width: 100%; margin: 22px auto 0; position: relative; z-index: 2; }",
      ".ta-to-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 18px; }",
      ".ta-to-card { position: relative; height: 310px; border-radius: 20px; overflow: hidden; cursor: pointer; background: #0f1b4d; border: 1px solid rgba(255, 255, 255, 0.9); box-shadow: 0 20px 44px -20px rgba(15, 27, 77, 0.24); opacity: 0; transform-style: preserve-3d; transition: transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.72s ease, box-shadow 0.35s ease, border-color 0.35s ease; }",
      ".ta-to-card.is-wide { grid-column: span 7; }",
      ".ta-to-card.is-narrow { grid-column: span 5; }",
      ".ta-to-card.from-left { transform: translateX(-34px) scale(0.96); }",
      ".ta-to-card.from-right { transform: translateX(34px) scale(0.96); }",
      ".ta-to-card.is-visible { opacity: 1 !important; transform: translate3d(0, 0, 0) scale(1); }",
      ".ta-to-card:hover { box-shadow: 0 30px 60px -18px rgba(242, 106, 27, 0.3), 0 14px 32px -14px rgba(15, 27, 77, 0.22); border-color: rgba(242, 106, 27, 0.5); }",
      ".ta-to-card img { width: 100%; height: 100%; object-fit: cover; object-position: center 25%; display: block; transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1), filter 0.45s ease; }",
      ".ta-to-card:hover img { transform: scale(1.07); filter: saturate(1.08); }",
      ".ta-to-spotlight { position: absolute; inset: 0; pointer-events: none; z-index: 2; opacity: 0; transition: opacity 0.35s ease; background: radial-gradient(circle 220px at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.22), transparent 70%); }",
      ".ta-to-card:hover .ta-to-spotlight { opacity: 1; }",
      ".ta-to-num { position: absolute; top: 14px; left: 14px; z-index: 4; padding: 5px 11px; border-radius: 999px; background: rgba(15, 27, 77, 0.72); backdrop-filter: blur(8px); color: #fff; font-family: 'Poppins', sans-serif; font-size: 11.5px; font-weight: 700; letter-spacing: 0.06em; border: 1px solid rgba(255,255,255,0.24); transition: background 0.3s ease, transform 0.3s ease; }",
      ".ta-to-card:hover .ta-to-num { background: #f26a1b; transform: translateY(-2px); }",
      ".ta-to-glass-bar { position: absolute; left: 14px; right: 14px; bottom: 14px; z-index: 4; padding: 11px 16px; border-radius: 14px; background: rgba(15, 27, 77, 0.72); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.18); display: flex; align-items: center; justify-content: flex-start; transform: translateY(10px); opacity: 0; transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease; }",
      ".ta-to-card:hover .ta-to-glass-bar { transform: translateY(0); opacity: 1; }",
      ".ta-to-title { margin: 0; color: #fff; font-family: 'Poppins', sans-serif; font-size: 14.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
      ".ta-to-extra-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); gap: 14px; margin-top: 16px; }",
      ".ta-to-extra-thumb { position: relative; height: clamp(115px, 11vw, 155px); border-radius: 14px; overflow: hidden; cursor: pointer; background: #0f1b4d; border: 1px solid rgba(255,255,255,0.9); box-shadow: 0 14px 30px -16px rgba(15,27,77,0.22); transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease, border-color 0.3s ease; padding: 0; }",
      ".ta-to-extra-thumb:hover { transform: translateY(-4px); border-color: rgba(242,106,27,0.55); box-shadow: 0 20px 40px -16px rgba(242,106,27,0.28); }",
      ".ta-to-extra-thumb img { width: 100%; height: 100%; object-fit: cover; object-position: center 25%; display: block; transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1); }",
      ".ta-to-extra-thumb:hover img { transform: scale(1.07); }",
      "@media (max-width: 640px) { .ta-to-extra-row { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } .ta-to-extra-thumb { height: 110px; } }",

      /* Containerless Lightbox with Visible Cursor, Prev/Next & Bottom Thumbnails */
      ".ta-sd-lightbox, .ta-sd-lightbox * { cursor: auto !important; }",
      ".ta-sd-lightbox button, .ta-sd-lightbox [role='button'] { cursor: pointer !important; }",
      ".ta-sd-lightbox { position: fixed; inset: 0; z-index: 99999; background: rgba(10, 14, 28, 0.82); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 18px 24px 20px; }",
      ".ta-sd-lb-box { position: relative; width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: space-between; animation: taLbFadeIn 0.28s cubic-bezier(0.22, 1, 0.36, 1); }",
      ".ta-sd-lb-head { width: 100%; max-width: 1200px; display: flex; align-items: center; justify-content: space-between; gap: 12px; color: #fff; flex-shrink: 0; }",
      ".ta-sd-lb-mode-btn { padding: 7px 15px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.28); background: rgba(255,255,255,0.12); color: #fff; font-size: 12.5px; font-weight: 700; transition: all 0.2s ease; }",
      ".ta-sd-lb-mode-btn:hover, .ta-sd-lb-mode-btn:focus-visible { background: #f26a1b; border-color: #f26a1b; outline: none; }",
      ".ta-sd-lb-stage { position: relative; flex: 1; width: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 12px 56px; touch-action: pan-y; min-height: 0; }",
      ".ta-sd-lb-img { position: relative; z-index: 2; max-width: 100%; max-height: 100%; width: auto; height: auto; border-radius: 16px; box-shadow: 0 28px 80px rgba(0,0,0,0.58); object-fit: contain; }",
      ".ta-sd-lb-nav { position: absolute; top: 50%; transform: translateY(-50%); z-index: 4; width: 46px; height: 46px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.32); background: rgba(255,255,255,0.14); backdrop-filter: blur(10px); color: #fff; font-size: 24px; display: inline-flex; align-items: center; justify-content: center; transition: all 0.22s ease; }",
      ".ta-sd-lb-nav:hover, .ta-sd-lb-nav:focus-visible { background: #f26a1b; border-color: #f26a1b; transform: translateY(-50%) scale(1.08); outline: none; }",
      ".ta-sd-lb-prev { left: 10px; }",
      ".ta-sd-lb-next { right: 10px; }",
      ".ta-sd-lb-close { width: 38px; height: 38px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.32); background: rgba(255,255,255,0.14); color: #fff; font-size: 20px; display: inline-flex; align-items: center; justify-content: center; transition: all 0.22s ease; }",
      ".ta-sd-lb-close:hover, .ta-sd-lb-close:focus-visible { background: #f26a1b; border-color: #f26a1b; transform: rotate(90deg); outline: none; }",
      ".ta-sd-lb-foot { width: 100%; max-width: 1080px; display: flex; flex-direction: column; align-items: center; gap: 10px; color: #fff; flex-shrink: 0; }",
      ".ta-sd-lb-title { font-family: 'Poppins', sans-serif; font-size: 14.5px; font-weight: 600; color: rgba(255,255,255,0.92); text-align: center; }",
      ".ta-sd-lb-count { font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 999px; background: rgba(242,106,27,0.94); color: #fff; }",
      ".ta-sd-lb-thumbs { display: flex; gap: 8px; overflow-x: auto; max-width: 100%; padding: 4px 2px; }",
      ".ta-sd-lb-thumb { flex: 0 0 60px; height: 44px; border-radius: 8px; overflow: hidden; border: 2px solid rgba(255,255,255,0.2); opacity: 0.55; transition: all 0.2s ease; padding: 0; background: transparent; }",
      ".ta-sd-lb-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }",
      ".ta-sd-lb-thumb.is-active { border-color: #f26a1b; opacity: 1; transform: translateY(-2px); }",
      ".ta-sd-lb-allgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); align-content: start; grid-auto-rows: max-content; gap: 14px; padding: 14px 4px; overflow-y: auto; width: 100%; max-width: 1200px; flex: 1; }",
      ".ta-sd-lb-allitem { position: relative; height: 165px; border-radius: 14px; overflow: hidden; border: 1px solid rgba(255,255,255,0.22); padding: 0; background: transparent; transition: transform 0.25s ease, border-color 0.25s ease; }",
      ".ta-sd-lb-allitem:hover, .ta-sd-lb-allitem:focus-visible { transform: translateY(-3px); border-color: #f26a1b; outline: 2px solid #f26a1b; }",
      ".ta-sd-lb-allitem img { width: 100%; height: 100%; object-fit: cover; object-position: center 25%; display: block; }",

      "@media (max-width: 900px) {",
      "  .ta-to-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }",
      "  .ta-to-card.is-wide, .ta-to-card.is-narrow { grid-column: span 1; height: 240px; }",
      "}",
      "@media (max-width: 560px) {",
      "  .ta-to-grid { grid-template-columns: 1fr; gap: 12px; }",
      "  .ta-to-card.is-wide, .ta-to-card.is-narrow { height: 220px; }",
      "  .ta-to-glass-bar { opacity: 1; transform: translateY(0); }",
      "  .ta-sd-lb-stage { height: 52vh; padding: 12px; }",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function openLightbox(startIndex, list, onCloseCallback, startInGrid) {
    var items = list && list.length ? list : galleryState.specialDay;
    if (!items.length) return;
    var existing = document.getElementById(LIGHTBOX_ID);
    if (existing) existing.remove();
    var idx = startIndex || 0;
    var gridMode = !!startInGrid;
    var prevFocus = document.activeElement;

    var prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    var lb = document.createElement("div");
    lb.id = LIGHTBOX_ID;
    lb.className = "ta-sd-lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Celebration moments gallery");
    lb.innerHTML = [
      '<div class="ta-sd-lb-box">',
      '  <div class="ta-sd-lb-head">',
      '    <span class="ta-sd-lb-count"></span>',
      '    <div style="display:flex;gap:8px;align-items:center;">',
      '      <button type="button" class="ta-sd-lb-mode-btn" data-lb-toggle></button>',
      '      <button type="button" class="ta-sd-lb-close" data-lb-close aria-label="Close lightbox">&times;</button>',
      '    </div>',
      '  </div>',
      '  <div class="ta-sd-lb-stage">',
      '    <img class="ta-sd-lb-img" alt="" />',
      '    <button type="button" class="ta-sd-lb-nav ta-sd-lb-prev" data-lb-prev aria-label="Previous image">&#8249;</button>',
      '    <button type="button" class="ta-sd-lb-nav ta-sd-lb-next" data-lb-next aria-label="Next image">&#8250;</button>',
      '  </div>',
      '  <div class="ta-sd-lb-allgrid" style="display:none;"></div>',
      '  <div class="ta-sd-lb-foot">',
      '    <span class="ta-sd-lb-title"></span>',
      '    <div class="ta-sd-lb-thumbs"></div>',
      '  </div>',
      '</div>'
    ].join("");

    var stageEl = lb.querySelector(".ta-sd-lb-stage");
    var allGridEl = lb.querySelector(".ta-sd-lb-allgrid");
    var footEl = lb.querySelector(".ta-sd-lb-foot");
    var thumbsEl = lb.querySelector(".ta-sd-lb-thumbs");
    var toggleBtn = lb.querySelector("[data-lb-toggle]");

    items.forEach(function (it, tIdx) {
      var tb = document.createElement("button");
      tb.type = "button";
      tb.className = "ta-sd-lb-thumb";
      tb.setAttribute("aria-label", "Preview image " + (tIdx + 1));
      var timg = document.createElement("img");
      timg.src = it.src || it.fallback;
      timg.alt = it.title || "";
      timg.onerror = function () { if (it.fallback) timg.src = it.fallback; };
      tb.appendChild(timg);
      tb.addEventListener("click", function () {
        idx = tIdx;
        gridMode = false;
        render();
      });
      thumbsEl.appendChild(tb);

      var card = document.createElement("button");
      card.type = "button";
      card.className = "ta-sd-lb-allitem";
      card.setAttribute("aria-label", (it.title || "Photo " + (tIdx + 1)));
      var tim = document.createElement("img");
      tim.src = it.src || it.fallback;
      tim.alt = it.title || "";
      tim.onerror = function () { if (it.fallback) tim.src = it.fallback; };
      card.appendChild(tim);
      card.addEventListener("click", function () {
        idx = tIdx;
        gridMode = false;
        render();
      });
      allGridEl.appendChild(card);
    });

    function render() {
      var norm = ((idx % items.length) + items.length) % items.length;
      var item = items[norm];
      if (gridMode) {
        stageEl.style.display = "none";
        footEl.style.display = "none";
        allGridEl.style.display = "grid";
        toggleBtn.textContent = "Single Photo";
        lb.querySelector(".ta-sd-lb-count").textContent = "All " + items.length + " Photos";
      } else {
        stageEl.style.display = "flex";
        footEl.style.display = "flex";
        allGridEl.style.display = "none";
        toggleBtn.textContent = "Grid View (" + items.length + ")";
        var src = item.src || item.fallback;
        var img = lb.querySelector(".ta-sd-lb-img");
        img.src = src;
        img.alt = item.title || "Gallery photo";
        img.onerror = function () {
          if (item.fallback) img.src = item.fallback;
        };
        lb.querySelector(".ta-sd-lb-title").textContent = item.title || "";
        lb.querySelector(".ta-sd-lb-count").textContent = (norm + 1) + " / " + items.length;
        var allThumbs = thumbsEl.querySelectorAll(".ta-sd-lb-thumb");
        for (var i = 0; i < allThumbs.length; i++) {
          if (i === norm) allThumbs[i].classList.add("is-active");
          else allThumbs[i].classList.remove("is-active");
        }
      }
    }

    function closeLb() {
      lb.remove();
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      if (prevFocus && typeof prevFocus.focus === "function") prevFocus.focus();
      if (typeof onCloseCallback === "function") onCloseCallback();
    }

    function onKey(e) {
      if (!document.getElementById(LIGHTBOX_ID)) {
        document.removeEventListener("keydown", onKey);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        closeLb();
      } else if (!gridMode && e.key === "ArrowLeft") {
        e.preventDefault();
        idx -= 1;
        render();
      } else if (!gridMode && e.key === "ArrowRight") {
        e.preventDefault();
        idx += 1;
        render();
      } else if (e.key === "Tab") {
        // Focus trap inside lightbox
        var focusable = lb.querySelectorAll("button:not([disabled])");
        var visibleFocusable = [];
        for (var f = 0; f < focusable.length; f++) {
          if (focusable[f].offsetParent !== null) visibleFocusable.push(focusable[f]);
        }
        if (!visibleFocusable.length) return;
        var first = visibleFocusable[0];
        var last = visibleFocusable[visibleFocusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);

    var touchStartX = 0;
    stageEl.addEventListener("touchstart", function (e) {
      if (e.changedTouches && e.changedTouches.length) touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    stageEl.addEventListener("touchend", function (e) {
      if (gridMode || !e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        idx += dx < 0 ? 1 : -1;
        render();
      }
    }, { passive: true });

    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.closest("[data-lb-close]")) closeLb();
      else if (e.target.closest("[data-lb-toggle]")) { gridMode = !gridMode; render(); }
      else if (e.target.closest("[data-lb-prev]")) { idx -= 1; render(); }
      else if (e.target.closest("[data-lb-next]")) { idx += 1; render(); }
    });

    document.body.appendChild(lb);
    var closeBtn = lb.querySelector(".ta-sd-lb-close");
    if (closeBtn) closeBtn.focus();
    render();
  }

  /* Clients Meet Up Marquee (untouched) */
  function buildClientsMarquee() {
    var photos = galleryState.clientsMeetUp || [];
    var wrap = document.createElement("div");
    wrap.className = MEET_CLASS;
    if (!photos.length) return wrap;

    var viewport = document.createElement("div");
    viewport.className = "ta-cm-viewport";
    var track = document.createElement("div");
    track.className = "ta-cm-track";

    var loopList = photos.concat(photos);
    if (photos.length < 4) loopList = loopList.concat(photos).concat(photos);

    loopList.forEach(function (photo, loopIdx) {
      var realIdx = loopIdx % photos.length;
      var card = document.createElement("div");
      card.className = "ta-cm-card";

      var img = document.createElement("img");
      img.src = photo.src || photo.fallback;
      img.alt = photo.title || "Client meetup";
      img.loading = "lazy";
      img.onerror = function () { if (photo.fallback) img.src = photo.fallback; };

      var sheen = document.createElement("div");
      sheen.className = "ta-sd-sheen";

      var overlay = document.createElement("div");
      overlay.className = "ta-sd-overlay";
      if (photo.title) {
        overlay.innerHTML = '<p class="ta-sd-cap">' + photo.title + '</p>';
      } else {
        overlay.style.display = "none";
      }

      card.appendChild(img);
      card.appendChild(sheen);
      card.appendChild(overlay);
      card.addEventListener("click", function () { openLightbox(realIdx, photos); });
      track.appendChild(card);
    });

    viewport.appendChild(track);
    wrap.appendChild(viewport);
    return wrap;
  }

  /* =====================================================================
     Upgraded "How We Celebrate A Special Day" (7 / 5 / 3 grid-template-areas)
     ===================================================================== */
  function buildSpecialDayGallery(sectionEl) {
    if (activeSpecialCleanup) {
      activeSpecialCleanup();
      activeSpecialCleanup = null;
    }

    var allPhotos = (galleryState.specialDay || []).slice();
    var total = allPhotos.length;

    if (total === 0) {
      sectionEl.style.setProperty("display", "none", "important");
      return null;
    }
    sectionEl.style.removeProperty("display");

    var wrap = document.createElement("div");
    wrap.className = BENTO_CLASS;

    var grid = document.createElement("div");
    grid.className = "ta-sd-bento-grid";

    var footerRow = document.createElement("div");
    footerRow.className = "ta-sd-footer-row";
    var viewAllBtn = document.createElement("button");
    viewAllBtn.type = "button";
    viewAllBtn.className = "ta-sd-view-all";
    viewAllBtn.textContent = "View All " + total + " Celebration Moments";
    footerRow.appendChild(viewAllBtn);

    wrap.appendChild(grid);
    wrap.appendChild(footerRow);

    var currentMax = getBreakpointVisibleMax();
    var visibleCount = Math.min(currentMax, total);
    var slotIndices = [];
    var queue = [];
    var tileButtons = [];
    var swapStep = 0;
    var isHovered = false;
    var isFocused = false;
    var isOffscreen = false;
    var isLightboxOpen = false;
    var rotateTimer = null;
    var entranceObserver = null;
    var visObserver = null;

    viewAllBtn.addEventListener("click", function () {
      isLightboxOpen = true;
      openLightbox(0, allPhotos, function () { isLightboxOpen = false; }, true);
    });

    function applyFocalPoint(img, photo) {
      img.style.objectPosition = (photo && photo.focalPoint) || SPECIAL_DAY_CONFIG.defaultFocalPoint;
    }

    function updateTileContent(slotIdx, photoIdx, animateSwap) {
      var btn = tileButtons[slotIdx];
      var photo = allPhotos[photoIdx];
      if (!btn || !photo) return;

      slotIndices[slotIdx] = photoIdx;
      var captionText = (photo.title || "").trim();
      btn.setAttribute("aria-label", (captionText || "Celebration Moment") + " — open preview");

      var overlay = btn.querySelector(".ta-sd-overlay");
      var capEl = btn.querySelector(".ta-sd-cap");
      if (captionText) {
        if (overlay) overlay.style.display = "flex";
        if (capEl) capEl.textContent = captionText;
      } else {
        if (overlay) overlay.style.display = "none";
      }

      var src = photo.src || photo.fallback;
      var skel = btn.querySelector(".ta-sd-skeleton");

      if (!animateSwap) {
        var img = btn.querySelector(".ta-sd-img");
        img.src = src;
        img.alt = captionText || "TechnoAdviser special day celebration";
        applyFocalPoint(img, photo);
        img.onload = function () { if (skel) skel.classList.add("is-loaded"); };
        img.onerror = function () {
          if (photo.fallback && img.src !== photo.fallback) img.src = photo.fallback;
          if (skel) skel.classList.add("is-loaded");
        };
        return;
      }

      // Preload & decode next image before 900ms crossfade + clip-path wipe
      var pre = new Image();
      pre.src = src;
      var commitSwap = function () {
        var oldImg = btn.querySelector(".ta-sd-img:not(.is-entering)");
        var newImg = document.createElement("img");
        newImg.className = "ta-sd-img is-entering";
        newImg.src = src;
        newImg.alt = captionText || "TechnoAdviser special day celebration";
        newImg.sizes = slotIdx === 0 || slotIdx === 6 ? "(min-width: 1024px) 48vw, 95vw" : "(min-width: 1024px) 24vw, 48vw";
        applyFocalPoint(newImg, photo);
        btn.insertBefore(newImg, btn.querySelector(".ta-sd-sheen"));
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            newImg.classList.add("is-active");
          });
        });
        setTimeout(function () {
          if (oldImg && oldImg.parentNode) oldImg.parentNode.removeChild(oldImg);
          newImg.classList.remove("is-entering", "is-active");
        }, SPECIAL_DAY_CONFIG.swapDurationMs + 60);
      };

      pre.onload = function () {
        if (typeof pre.decode === "function") {
          pre.decode().then(commitSwap, commitSwap);
        } else {
          commitSwap();
        }
      };
      pre.onerror = function () {
        if (photo.fallback && pre.src !== photo.fallback) pre.src = photo.fallback;
      };
    }

    function buildGridSlots() {
      if (rotateTimer) { window.clearInterval(rotateTimer); rotateTimer = null; }
      if (entranceObserver) { entranceObserver.disconnect(); entranceObserver = null; }

      currentMax = getBreakpointVisibleMax();
      visibleCount = Math.min(currentMax, total);
      grid.innerHTML = "";
      grid.setAttribute("data-count", String(visibleCount));

      slotIndices = [];
      for (var i = 0; i < visibleCount; i++) slotIndices.push(i);
      queue = [];
      for (var q = visibleCount; q < total; q++) queue.push(q);
      tileButtons = [];
      swapStep = 0;

      for (var s = 0; s < visibleCount; s++) {
        (function (slotIdx) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "ta-sd-card";
          btn.setAttribute("data-area", AREA_NAMES[slotIdx]);
          btn.style.transitionDelay = (slotIdx * SPECIAL_DAY_CONFIG.entranceStaggerMs) + "ms";

          var skel = document.createElement("div");
          skel.className = "ta-sd-skeleton";

          var img = document.createElement("img");
          img.className = "ta-sd-img";
          img.loading = "lazy";
          img.sizes = slotIdx === 0 || slotIdx === 6 ? "(min-width: 1024px) 48vw, 95vw" : "(min-width: 1024px) 24vw, 48vw";

          var sheen = document.createElement("div");
          sheen.className = "ta-sd-sheen";

          var overlay = document.createElement("div");
          overlay.className = "ta-sd-overlay";
          overlay.innerHTML = '<p class="ta-sd-cap"></p>';

          btn.appendChild(skel);
          btn.appendChild(img);
          btn.appendChild(sheen);
          btn.appendChild(overlay);

          btn.addEventListener("mousemove", function (e) {
            if (!isDesktopHover() || prefersReducedMotion() || !btn.classList.contains("is-visible")) return;
            var rect = btn.getBoundingClientRect();
            var rx = ((e.clientX - rect.left) / rect.width) - 0.5;
            var ry = ((e.clientY - rect.top) / rect.height) - 0.5;
            var tiltX = (-ry * SPECIAL_DAY_CONFIG.maxTiltDeg * 2).toFixed(2);
            var tiltY = (rx * SPECIAL_DAY_CONFIG.maxTiltDeg * 2).toFixed(2);
            btn.style.transitionDelay = "0ms";
            btn.style.transform =
              "perspective(900px) rotateX(" + tiltX + "deg) rotateY(" + tiltY + "deg)";
          });

          btn.addEventListener("mouseleave", function () {
            if (btn.classList.contains("is-visible")) {
              btn.style.transform = "translate3d(0, 0, 0) scale(1)";
            }
          });

          btn.addEventListener("click", function () {
            isLightboxOpen = true;
            openLightbox(slotIndices[slotIdx], allPhotos, function () {
              isLightboxOpen = false;
            }, false);
          });

          tileButtons.push(btn);
          grid.appendChild(btn);
          updateTileContent(slotIdx, slotIndices[slotIdx], false);
        })(s);
      }

      // Smart aspect-ratio placement: portrait photos in tall tile (b), landscape in wide tiles (a, g)
      if (total >= 3 && typeof Image !== "undefined") {
        var measured = 0;
        var dims = new Array(total);
        allPhotos.forEach(function (p, pIdx) {
          var probe = new Image();
          probe.onload = function () {
            dims[pIdx] = probe.naturalHeight > probe.naturalWidth ? "portrait" : "landscape";
            measured++;
            if (measured === total) {
              var portraits = [];
              var landscapes = [];
              for (var k = 0; k < total; k++) {
                if (dims[k] === "portrait") portraits.push(k);
                else landscapes.push(k);
              }
              var assigned = [];
              var used = {};
              function pick(pref) {
                var pool = pref === "portrait" ? portraits : landscapes;
                for (var m = 0; m < pool.length; m++) {
                  if (!used[pool[m]]) { used[pool[m]] = true; return pool[m]; }
                }
                for (var n = 0; n < total; n++) {
                  if (!used[n]) { used[n] = true; return n; }
                }
                return 0;
              }
              // Area preferences: a(wide), b(tall), c, d, e, f, g(wide)
              var prefs = ["landscape", "portrait", "landscape", "landscape", "landscape", "landscape", "landscape"];
              for (var t = 0; t < visibleCount; t++) assigned.push(pick(prefs[t]));
              var newQueue = [];
              for (var r = 0; r < total; r++) if (!used[r]) newQueue.push(r);
              queue = newQueue;
              for (var u = 0; u < visibleCount; u++) updateTileContent(u, assigned[u], false);
            }
          };
          probe.onerror = function () { measured++; };
          probe.src = p.src || p.fallback;
        });
      }

      if ("IntersectionObserver" in window) {
        entranceObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                entranceObserver.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12 }
        );
        tileButtons.forEach(function (b) { entranceObserver.observe(b); });
      } else {
        tileButtons.forEach(function (b) { b.classList.add("is-visible"); });
      }

      // Start non-adjacent rotation every 3.5s if total > visibleCount
      if (total > visibleCount && !prefersReducedMotion()) {
        var order = SPECIAL_DAY_CONFIG.swapOrders[visibleCount] || [0];
        rotateTimer = window.setInterval(function () {
          if (isHovered || isFocused || isOffscreen || isLightboxOpen || document.hidden) return;
          if (!queue.length) return;
          var targetSlot = order[swapStep % order.length];
          swapStep += 1;
          var outgoing = slotIndices[targetSlot];
          var incoming = queue.shift();
          queue.push(outgoing);
          updateTileContent(targetSlot, incoming, true);
        }, SPECIAL_DAY_CONFIG.rotateIntervalMs);
      }
    }

    buildGridSlots();

    function onResize() {
      var nextMax = getBreakpointVisibleMax();
      if (nextMax !== currentMax) buildGridSlots();
    }
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);

    function onMouseEnter() { isHovered = true; }
    function onMouseLeave() { isHovered = false; }
    function onFocusIn() { isFocused = true; }
    function onFocusOut(e) {
      if (!wrap.contains(e.relatedTarget)) isFocused = false;
    }
    wrap.addEventListener("mouseenter", onMouseEnter);
    wrap.addEventListener("mouseleave", onMouseLeave);
    wrap.addEventListener("focusin", onFocusIn);
    wrap.addEventListener("focusout", onFocusOut);

    if ("IntersectionObserver" in window) {
      visObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            isOffscreen = !entry.isIntersecting;
          });
        },
        { threshold: 0.05 }
      );
      visObserver.observe(sectionEl);
    }

    activeSpecialCleanup = function () {
      if (rotateTimer) window.clearInterval(rotateTimer);
      if (entranceObserver) entranceObserver.disconnect();
      if (visObserver) visObserver.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      wrap.removeEventListener("mouseenter", onMouseEnter);
      wrap.removeEventListener("mouseleave", onMouseLeave);
      wrap.removeEventListener("focusin", onFocusIn);
      wrap.removeEventListener("focusout", onFocusOut);
    };

    return wrap;
  }

  /* Team Outing Showcase: 4 main editorial cards + dynamic-size bottom thumbnail row for extras */
  function buildOutingShowcase() {
    var photos = galleryState.teamOuting || [];
    var wrap = document.createElement("div");
    wrap.className = OUTING_CLASS;
    if (!photos.length) return wrap;

    var grid = document.createElement("div");
    grid.className = "ta-to-grid";

    var mainCount = Math.min(4, photos.length);
    function appendOutingCard(index) {
      var photo = photos[index];
      var isWide = index % 3 === 0;
      var fromLeft = index % 2 === 0;
      var card = document.createElement("div");
      card.className = "ta-to-card " + (isWide ? "is-wide " : "is-narrow ") + (fromLeft ? "from-left" : "from-right");

      var img = document.createElement("img");
      img.src = photo.src || photo.fallback;
      img.alt = photo.title || "Team outing";
      img.loading = "lazy";
      img.onerror = function () { if (photo.fallback) img.src = photo.fallback; };

      var sheen = document.createElement("div");
      sheen.className = "ta-sd-sheen";

      var spotlight = document.createElement("div");
      spotlight.className = "ta-to-spotlight";

      var num = document.createElement("span");
      num.className = "ta-to-num";
      num.textContent = (index + 1 < 10 ? "0" : "") + (index + 1);

      card.appendChild(img);
      card.appendChild(sheen);
      card.appendChild(spotlight);
      card.appendChild(num);

      if (photo.title) {
        var bar = document.createElement("div");
        bar.className = "ta-to-glass-bar";
        bar.innerHTML = '<p class="ta-to-title">' + photo.title + '</p>';
        card.appendChild(bar);
      }

      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var rx = ((e.clientX - rect.left) / rect.width) - 0.5;
        var ry = ((e.clientY - rect.top) / rect.height) - 0.5;
        card.style.setProperty("--mx", ((e.clientX - rect.left) / rect.width * 100).toFixed(1) + "%");
        card.style.setProperty("--my", ((e.clientY - rect.top) / rect.height * 100).toFixed(1) + "%");
        if (card.classList.contains("is-visible")) {
          card.style.transform = "perspective(900px) rotateX(" + (-ry * 6).toFixed(2) + "deg) rotateY(" + (rx * 6).toFixed(2) + "deg) translateY(-4px)";
        }
      });

      card.addEventListener("mouseleave", function () {
        if (card.classList.contains("is-visible")) {
          card.style.transform = "translate3d(0, 0, 0) scale(1)";
        }
      });

      card.addEventListener("click", function () { openLightbox(index, photos); });
      grid.appendChild(card);
      return card;
    }

    for (var i = 0; i < mainCount; i++) {
      appendOutingCard(i);
    }

    wrap.appendChild(grid);

    // Extra photos (> 4): View More button that reveals remaining photos in the same card layout
    if (photos.length > 4) {
      var expanded = false;
      var extraCards = [];
      var footerWrap = document.createElement("div");
      footerWrap.className = "ta-sd-footer-row";
      footerWrap.style.marginTop = "24px";

      var viewMoreBtn = document.createElement("button");
      viewMoreBtn.type = "button";
      viewMoreBtn.className = "ta-sd-view-all";
      var remainingCount = photos.length - 4;
      viewMoreBtn.innerHTML = '<span>View More (' + remainingCount + ' More Photos)</span>';

      viewMoreBtn.addEventListener("click", function () {
        if (!expanded) {
          expanded = true;
          for (var j = 4; j < photos.length; j++) {
            var c = appendOutingCard(j);
            c.classList.add("is-visible");
            extraCards.push(c);
          }
          viewMoreBtn.innerHTML = '<span>Show Less</span>';
        } else {
          expanded = false;
          for (var k = 0; k < extraCards.length; k++) {
            if (extraCards[k].parentNode) extraCards[k].parentNode.removeChild(extraCards[k]);
          }
          extraCards = [];
          viewMoreBtn.innerHTML = '<span>View More (' + remainingCount + ' More Photos)</span>';
        }
      });

      footerWrap.appendChild(viewMoreBtn);
      wrap.appendChild(footerWrap);
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 }
      );
      var cards = wrap.querySelectorAll(".ta-to-card");
      for (var c = 0; c < cards.length; c++) io.observe(cards[c]);
    } else {
      var allCards = wrap.querySelectorAll(".ta-to-card");
      for (var k = 0; k < allCards.length; k++) allCards[k].classList.add("is-visible");
    }

    return wrap;
  }

  function addAmbientAndScroll(sec, h2) {
    if (!sec.querySelector(".ta-tg-ambient-dots")) {
      var d1 = document.createElement("div");
      d1.className = "ta-tg-ambient-dots is-tr";
      d1.setAttribute("aria-hidden", "true");
      var d2 = document.createElement("div");
      d2.className = "ta-tg-ambient-dots is-bl";
      d2.setAttribute("aria-hidden", "true");
      var o1 = document.createElement("div");
      o1.className = "ta-tg-ambient-orb is-orange";
      o1.setAttribute("aria-hidden", "true");
      var o2 = document.createElement("div");
      o2.className = "ta-tg-ambient-orb is-blue";
      o2.setAttribute("aria-hidden", "true");
      sec.appendChild(d1);
      sec.appendChild(d2);
      sec.appendChild(o1);
      sec.appendChild(o2);
    }
    if (h2 && !h2.classList.contains("ta-tg-scroll-head")) {
      h2.classList.add("ta-tg-scroll-head");
      if ("IntersectionObserver" in window) {
        var hIo = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                hIo.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.15 }
        );
        hIo.observe(h2);
      } else {
        h2.classList.add("is-visible");
      }
    }
  }

  function buildHeroHeader() {
    var inner = document.createElement("div");
    inner.className = "ta-tg-hero-inner";
    inner.innerHTML = [
      '<div class="ta-tg-hero-crumb">',
      '  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F26A1B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
      '  <a href="/">Home</a> <span>&gt;</span> <a href="/about-us">About US</a> <span>&gt;</span> <strong>Team Gallery</strong>',
      '</div>',
      '<div class="ta-tg-hero-pill-wrap">',
      '  <span class="ta-tg-hero-line" aria-hidden="true"></span>',
      '  <span class="ta-tg-hero-badge">Life at TechnoAdviser</span>',
      '  <span class="ta-tg-hero-line is-right" aria-hidden="true"></span>',
      '</div>',
      '<h1 class="ta-tg-hero-title">Team <span class="ta-tg-hero-accent">Gallery<svg class="ta-tg-hero-swoosh" viewBox="0 0 210 14" fill="none" aria-hidden="true"><path d="M3 10 Q 105 2, 207 8" stroke="#F26A1B" stroke-width="3.2" stroke-linecap="round" /></svg></span></h1>',
      '<div class="ta-tg-hero-sub-row">',
      '  <span class="ta-tg-hero-sub-line" aria-hidden="true"></span>',
      '  <p class="ta-tg-hero-sub">Clients meet-up, celebrations, and team outings at TechnoAdviser.</p>',
      '  <span class="ta-tg-hero-sub-line" aria-hidden="true"></span>',
      '</div>'
    ].join("");
    return inner;
  }

  function renderSections(forceRebuild) {
    if (!/\/team-gallery\/?$/i.test(window.location.pathname)) {
      document.body.classList.remove("ta-team-gallery-page");
      if (activeSpecialCleanup) { activeSpecialCleanup(); activeSpecialCleanup = null; }
      return;
    }
    document.body.classList.add("ta-team-gallery-page");

    var root = document.getElementById("root");
    if (!root) return;
    ensureStyles();

    var sections = root.querySelectorAll("section");
    for (var i = 0; i < sections.length; i++) {
      var sec = sections[i];
      var h1 = sec.querySelector("h1");
      if (h1 && (h1.textContent || "").indexOf("Team Gallery") !== -1) {
        sec.classList.add("ta-tg-hero-upgraded");
        addAmbientAndScroll(sec, null);
        for (var ch = 0; ch < sec.children.length; ch++) {
          var child = sec.children[ch];
          if (
            !child.classList.contains("ta-tg-hero-inner") &&
            !child.classList.contains("ta-tg-ambient-dots") &&
            !child.classList.contains("ta-tg-ambient-orb")
          ) {
            child.style.setProperty("display", "none", "important");
          }
        }
        if (!sec.querySelector(".ta-tg-hero-inner")) {
          sec.appendChild(buildHeroHeader());
        }
        continue;
      }

      var h2 = sec.querySelector("h2");
      if (!h2) continue;
      var headingText = h2.textContent || "";
      var container = sec.querySelector(".container-pro") || sec;
      var legacyGrid = container.querySelector(".grid");

      if (headingText.indexOf("Clients Meet Up") !== -1) {
        sec.classList.add("ta-cm-section-upgraded");
        addAmbientAndScroll(sec, h2);
        if (legacyGrid && legacyGrid.getAttribute("data-ta-cm-hidden") !== "1") {
          legacyGrid.style.setProperty("display", "none", "important");
          legacyGrid.setAttribute("data-ta-cm-hidden", "1");
        }
        var existingMeet = container.querySelector("." + MEET_CLASS);
        if (forceRebuild && existingMeet) { existingMeet.remove(); existingMeet = null; }
        if (!existingMeet && galleryState.clientsMeetUp.length) container.appendChild(buildClientsMarquee());
      } else if (headingText.indexOf("Celebrate A Special Day") !== -1) {
        sec.classList.add("ta-sd-section-upgraded");
        addAmbientAndScroll(sec, h2);
        if (legacyGrid && legacyGrid.getAttribute("data-ta-sd-hidden") !== "1") {
          legacyGrid.style.setProperty("display", "none", "important");
          legacyGrid.setAttribute("data-ta-sd-hidden", "1");
        }
        var existingBento = container.querySelector("." + BENTO_CLASS);
        if (forceRebuild && existingBento) { existingBento.remove(); existingBento = null; }
        if (!existingBento && apiLoaded) {
          var built = buildSpecialDayGallery(sec);
          if (built) container.appendChild(built);
        }
      } else if (headingText.indexOf("Team Outing") !== -1) {
        sec.classList.add("ta-to-section-upgraded");
        addAmbientAndScroll(sec, h2);
        if (legacyGrid && legacyGrid.getAttribute("data-ta-to-hidden") !== "1") {
          legacyGrid.style.setProperty("display", "none", "important");
          legacyGrid.setAttribute("data-ta-to-hidden", "1");
        }
        var existingOut = container.querySelector("." + OUTING_CLASS);
        if (forceRebuild && existingOut) { existingOut.remove(); existingOut = null; }
        if (!existingOut && galleryState.teamOuting.length) container.appendChild(buildOutingShowcase());
      }
    }
  }

  function fetchGalleryData() {
    if (apiLoaded || apiLoading) return;
    apiLoading = true;
    fetch("/api/settings/team-gallery")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        apiLoading = false;
        if (!data) return;
        apiLoaded = true;
        galleryState.clientsMeetUp = Array.isArray(data.clientsMeetUp) ? data.clientsMeetUp : [];
        galleryState.specialDay = Array.isArray(data.specialDay) ? data.specialDay : [];
        galleryState.teamOuting = Array.isArray(data.teamOuting) ? data.teamOuting : [];
        renderSections(true);
      })
      .catch(function () { apiLoading = false; });
  }

  function syncTeamGalleryNavbar() {
    if (!/\/team-gallery\/?$/i.test(window.location.pathname)) return;
    if (!document.getElementById("ta-legacy-nav-sync")) {
      var st = document.createElement("style");
      st.id = "ta-legacy-nav-sync";
      st.textContent = [
        "header nav a, header nav button { border-radius: 9999px !important; transition: color 0.22s ease, background-color 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1) !important; }",
        "header nav a:hover, header nav button:hover { color: hsl(24, 95%, 53%) !important; background-color: rgba(249, 115, 22, 0.06) !important; }",
        "#ta-legacy-products-nav { display: inline-flex; align-items: center; padding: 8px 16px; border-radius: 9999px; font-size: 18px; font-weight: 600; color: hsl(222, 47%, 11%); text-decoration: none; }",
        "header nav a[data-ta-active='1'], header nav button[data-ta-active='1'] { color: hsl(24, 95%, 53%) !important; background-color: rgba(249, 115, 22, 0.06) !important; }",
      ].join("\n");
      document.head.appendChild(st);
    }

    var hdr = document.querySelector("header");
    if (!hdr) return;
    var nav = hdr.querySelector("nav");
    if (!nav) return;

    var links = nav.querySelectorAll("a, button");
    var solNode = null;
    for (var i = 0; i < links.length; i++) {
      var txt = (links[i].textContent || "").trim().toLowerCase();
      if (txt.indexOf("about") !== -1) {
        links[i].setAttribute("data-ta-active", "1");
      }
      if (txt.indexOf("solution") !== -1) {
        solNode = links[i].parentElement && links[i].parentElement !== nav ? links[i].parentElement : links[i];
      }
    }

    if (solNode && !document.getElementById("ta-legacy-products-nav")) {
      var wrap = document.createElement(solNode.tagName === "DIV" ? "div" : "span");
      wrap.className = solNode.className || "";
      var a = document.createElement("a");
      a.id = "ta-legacy-products-nav";
      a.href = "/products";
      a.textContent = "Products";
      wrap.appendChild(a);
      if (solNode.nextSibling) {
        nav.insertBefore(wrap, solNode.nextSibling);
      } else {
        nav.appendChild(wrap);
      }
    }
  }

  function syncNoCustomCursor() {
    if (!document.getElementById("ta-legacy-no-cursor-css")) {
      var st = document.createElement("style");
      st.id = "ta-legacy-no-cursor-css";
      st.textContent = [
        "html.cursor-fx-active body, html.cursor-fx-active body * { cursor: auto !important; }",
        "html.cursor-fx-active body a, html.cursor-fx-active body button, html.cursor-fx-active [role='button'] { cursor: pointer !important; }",
        "body > div[style*='pointer-events: none'][style*='z-index: 999'] { display: none !important; }",
      ].join("\n");
      document.head.appendChild(st);
    }
    if (document.documentElement.classList.contains("cursor-fx-active")) {
      document.documentElement.classList.remove("cursor-fx-active");
    }
    var bodyKids = document.body ? document.body.children : [];
    for (var i = 0; i < bodyKids.length; i++) {
      var el = bodyKids[i];
      if (el.id === "root" || el.id === "ta-sd-lightbox" || el.id === "ta-legacy-rocket-top") continue;
      var html = el.innerHTML || "";
      if (
        html.indexOf("242, 101, 34") !== -1 ||
        html.indexOf("242,101,34") !== -1 ||
        html.indexOf("#f26522") !== -1 ||
        html.indexOf(">DRAG<") !== -1
      ) {
        el.style.setProperty("display", "none", "important");
        el.style.setProperty("visibility", "hidden", "important");
        el.style.setProperty("opacity", "0", "important");
      }
    }
  }

  function syncRocketBackToTop() {
    if (window.location.pathname.startsWith("/admin")) return;
    if (!document.getElementById("ta-legacy-rocket-css")) {
      var st = document.createElement("style");
      st.id = "ta-legacy-rocket-css";
      st.textContent = [
        "#ta-legacy-rocket-top { position: fixed; left: 24px; bottom: 24px; width: 44px; height: 44px; border-radius: 999px; background: #f26a1b; color: #ffffff; border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 80; box-shadow: 0 12px 28px -6px rgba(242, 106, 27, 0.55); transition: transform 0.25s ease; }",
        "#ta-legacy-rocket-top:hover svg { transform: translateY(-3px) rotate(-12deg); transition: transform 0.25s ease; }",
        "@media (max-width: 767px) { #ta-legacy-rocket-top { left: 14px; bottom: 14px; width: 40px; height: 40px; } }",
      ].join("\n");
      document.head.appendChild(st);
    }

    // Hide any old legacy back-to-top buttons
    var btns = document.querySelectorAll('button[aria-label*="top" i], button[title*="top" i], button.fixed.bottom-6.left-6, button.fixed.bottom-4.left-4');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.id !== "ta-legacy-rocket-top" && !b.hasAttribute("data-ta-back-top")) {
        b.style.display = "none";
      }
    }

    if (!document.getElementById("ta-legacy-rocket-top")) {
      var rbtn = document.createElement("button");
      rbtn.type = "button";
      rbtn.id = "ta-legacy-rocket-top";
      rbtn.setAttribute("data-ta-back-top", "1");
      rbtn.setAttribute("aria-label", "Back to top");
      rbtn.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>';
      rbtn.onclick = function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
      document.body.appendChild(rbtn);
    }
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      syncNoCustomCursor();
      syncRocketBackToTop();
      syncTeamGalleryNavbar();
      renderSections(false);
      if (/\/team-gallery\/?$/i.test(window.location.pathname)) fetchGalleryData();
    });
  }

  function init() {
    syncNoCustomCursor();
    syncRocketBackToTop();
    syncTeamGalleryNavbar();
    renderSections(false);
    if (/\/team-gallery\/?$/i.test(window.location.pathname)) fetchGalleryData();
    var root = document.getElementById("root") || document.body;
    if (!root || typeof MutationObserver === "undefined") return;
    var observer = new MutationObserver(schedule);
    observer.observe(root, { childList: true, subtree: true });
    if (document.body && root !== document.body) {
      observer.observe(document.body, { childList: true });
    }
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
