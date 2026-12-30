(function () {
  var STYLE_ID = "ta-legacy-cta-upgrade-css";
  var BAND_ID = "ta-cta-band";

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "@keyframes taLegacyFloatSlow { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }",
      "@keyframes taLegacyFloatAlt { 0%, 100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-8px) rotate(-2deg); } }",
      "@keyframes taLegacyPhoneWiggle { 0%, 100% { transform: rotate(0deg); } 20% { transform: rotate(-10deg); } 40% { transform: rotate(10deg); } 60% { transform: rotate(-6deg); } 80% { transform: rotate(6deg); } }",
      ".ta-cta-band { position: relative; padding: 64px 2.5vw 38px; background: linear-gradient(135deg, #f3f5fc 0%, #f9faff 48%, #fff7f0 100%); overflow: hidden; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }",
      ".ta-cta-wave-tl { position: absolute; top: 0; left: 0; width: 360px; height: 360px; pointer-events: none; z-index: 0; }",
      ".ta-cta-wave-br { position: absolute; bottom: 0; right: 0; width: 480px; height: 240px; pointer-events: none; z-index: 0; }",
      ".ta-cta-dots-br { position: absolute; right: 48px; bottom: 92px; width: 82px; height: 46px; background-image: radial-gradient(rgba(242, 106, 27, 0.34) 2.2px, transparent 2.2px); background-size: 14px 14px; pointer-events: none; z-index: 0; }",
      ".ta-cta-flight-wrap { position: absolute; top: 24px; right: 36px; width: 260px; height: 210px; pointer-events: none; z-index: 3; }",
      ".ta-cta-flight-arc { position: absolute; inset: 0; width: 100%; height: 100%; }",
      ".ta-cta-plane-img { position: absolute; top: -8px; right: 6px; width: 120px; height: auto; filter: drop-shadow(0 16px 24px rgba(242, 106, 27, 0.32)); animation: taLegacyFloatAlt 4.4s ease-in-out infinite; }",
      ".ta-cta-grid-wrap { position: relative; z-index: 2; width: 95%; max-width: none; margin: 0 auto; display: grid; grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr); align-items: center; gap: 36px; }",
      ".ta-cta-visual-wrap { position: relative; display: flex; align-items: center; justify-content: center; transform-style: preserve-3d; }",
      ".ta-cta-pedestal-glow { position: absolute; bottom: 10px; width: 78%; height: 54px; border-radius: 50%; background: radial-gradient(ellipse at center, rgba(242, 106, 27, 0.36) 0%, rgba(255, 168, 76, 0.14) 55%, transparent 78%); filter: blur(14px); pointer-events: none; }",
      ".ta-cta-laptop-img { position: relative; width: 100%; max-width: 440px; height: auto; object-fit: contain; filter: drop-shadow(0 24px 36px rgba(15, 27, 77, 0.16)); animation: taLegacyFloatSlow 5.2s ease-in-out infinite; }",
      ".ta-cta-glass-card { position: relative; background: rgba(255, 255, 255, 0.78); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-radius: 24px; padding: 36px 38px 30px; border: 1px solid rgba(255, 255, 255, 0.95); box-shadow: 0 26px 64px -22px rgba(15, 27, 77, 0.14), 0 8px 24px -10px rgba(242, 106, 27, 0.08); }",
      ".ta-cta-top-pill { position: absolute; top: -19px; left: 36px; display: inline-flex; align-items: center; gap: 8px; padding: 8px 18px; border-radius: 999px; background: #ffffff; border: 1px solid rgba(242, 106, 27, 0.38); box-shadow: 0 10px 26px -10px rgba(242, 106, 27, 0.32); font-size: 13px; font-weight: 700; color: #0f1b4d; }",
      ".ta-cta-rocket-ico { font-size: 15px; line-height: 1; }",
      ".ta-cta-headline { margin: 4px 0 12px; font-family: 'Poppins', sans-serif; font-size: clamp(1.85rem, 3.2vw, 2.75rem); font-weight: 800; line-height: 1.1; color: #0f1b4d; letter-spacing: -0.025em; }",
      ".ta-cta-headline-accent { color: #f26a1b; }",
      ".ta-cta-desc { margin: 0 0 20px; padding-left: 16px; border-left: 3px solid #f26a1b; font-size: 16px; line-height: 1.55; color: #475569; max-width: 440px; }",
      ".ta-cta-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }",
      ".ta-cta-btn-orange { display: inline-flex; align-items: center; gap: 10px; padding: 14px 28px; border-radius: 999px; background: linear-gradient(135deg, #f26a1b 0%, #ff8a3d 100%); color: #ffffff !important; font-size: 15px; font-weight: 700; text-decoration: none !important; box-shadow: 0 14px 28px -8px rgba(242, 106, 27, 0.55); transition: transform 0.25s ease, box-shadow 0.25s ease; }",
      ".ta-cta-btn-orange:hover { transform: translateY(-2px); box-shadow: 0 18px 34px -8px rgba(242, 106, 27, 0.65); }",
      ".ta-cta-btn-phone { display: inline-flex; align-items: center; gap: 10px; padding: 13px 26px; border-radius: 999px; background: #ffffff; border: 1.5px solid rgba(242, 106, 27, 0.55); color: #0f1b4d !important; font-size: 15px; font-weight: 700; text-decoration: none !important; box-shadow: 0 10px 24px -12px rgba(15, 27, 77, 0.16); transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease; }",
      ".ta-cta-btn-phone:hover { transform: translateY(-2px); border-color: #f26a1b; box-shadow: 0 14px 28px -10px rgba(242, 106, 27, 0.25); }",
      ".ta-cta-btn-phone:hover .ta-phone-wiggle { animation: taLegacyPhoneWiggle 0.55s ease; }",
      "@media (max-width: 900px) {",
      "  .ta-cta-band { padding: 38px 14px 44px; }",
      "  .ta-cta-wave-tl, .ta-cta-flight-wrap, .ta-cta-dots-br { display: none; }",
      "  .ta-cta-grid-wrap { width: 100%; grid-template-columns: 1fr; gap: 28px; }",
      "  .ta-cta-laptop-img { max-width: 310px; }",
      "  .ta-cta-glass-card { padding: 36px 20px 26px; border-radius: 22px; }",
      "  .ta-cta-top-pill { left: 16px; font-size: 11.5px; padding: 6px 14px; }",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function createCtaBand() {
    var sec = document.createElement("section");
    sec.id = BAND_ID;
    sec.className = "ta-cta-band";
    sec.setAttribute("data-ta-legacy-injected", "1");
    sec.innerHTML = [
      '<svg class="ta-cta-wave-tl" viewBox="0 0 420 420" fill="none" aria-hidden="true">',
      '  <path d="M-40 0 C 120 40, 260 150, 220 360 L -40 360 Z" fill="url(#taLegacyCtaWaveTl)" />',
      '  <defs><linearGradient id="taLegacyCtaWaveTl" x1="0" y1="0" x2="220" y2="360" gradientUnits="userSpaceOnUse">',
      '    <stop offset="0%" stop-color="#DCE3FA" stop-opacity="0.72" />',
      '    <stop offset="100%" stop-color="#EEF2FC" stop-opacity="0" />',
      '  </linearGradient></defs>',
      '</svg>',
      '<svg class="ta-cta-wave-br" viewBox="0 0 520 260" fill="none" aria-hidden="true">',
      '  <path d="M 120 260 C 260 225, 390 150, 520 90 L 520 260 Z" fill="url(#taLegacyCtaWaveBr1)" />',
      '  <path d="M 250 260 C 350 235, 430 185, 520 125 L 520 260 Z" fill="url(#taLegacyCtaWaveBr2)" />',
      '  <defs>',
      '    <linearGradient id="taLegacyCtaWaveBr1" x1="120" y1="260" x2="520" y2="90" gradientUnits="userSpaceOnUse">',
      '      <stop offset="0%" stop-color="#FFD8BA" stop-opacity="0.55" />',
      '      <stop offset="100%" stop-color="#FF9642" stop-opacity="0.85" />',
      '    </linearGradient>',
      '    <linearGradient id="taLegacyCtaWaveBr2" x1="250" y1="260" x2="520" y2="125" gradientUnits="userSpaceOnUse">',
      '      <stop offset="0%" stop-color="#FF8A3D" stop-opacity="0.85" />',
      '      <stop offset="100%" stop-color="#F26A1B" stop-opacity="1" />',
      '    </linearGradient>',
      '  </defs>',
      '</svg>',
      '<div class="ta-cta-dots-br" aria-hidden="true"></div>',
      '<div class="ta-cta-flight-wrap" aria-hidden="true">',
      '  <svg class="ta-cta-flight-arc" viewBox="0 0 280 220" fill="none">',
      '    <path d="M 10 205 C 145 190, 250 110, 225 22" stroke="#F26A1B" stroke-opacity="0.48" stroke-width="2" stroke-dasharray="6 6" stroke-linecap="round" />',
      '  </svg>',
      '  <img src="/client/hero/technoadviser-cta-plane.png" alt="" class="ta-cta-plane-img" loading="lazy" />',
      '</div>',
      '<div class="ta-cta-grid-wrap">',
      '  <div class="ta-cta-visual-wrap">',
      '    <div class="ta-cta-pedestal-glow" aria-hidden="true"></div>',
      '    <img src="/client/hero/technoadviser-cta-laptop.png" alt="TechnoAdviser IT Solutions" class="ta-cta-laptop-img" loading="lazy" />',
      '  </div>',
      '  <div class="ta-cta-glass-card">',
      '    <div class="ta-cta-top-pill">',
      '      <span class="ta-cta-rocket-ico" aria-hidden="true">\uD83D\uDE80</span>',
      '      <span>Let\'s Build Something Great Together</span>',
      '      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0F1B4D" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
      '    </div>',
      '    <h2 class="ta-cta-headline">Start Your <span class="ta-cta-headline-accent">IT Journey</span><br />with Us</h2>',
      '    <p class="ta-cta-desc">Share your requirement and get a free quote from our team.</p>',
      '    <div class="ta-cta-actions">',
      '      <a href="/contact-us" class="ta-cta-btn-orange">',
      '        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>',
      '        <span>Get Free Quote</span>',
      '      </a>',
      '      <a href="https://wa.me/919601296969" target="_blank" rel="noopener noreferrer" class="ta-cta-btn-phone">',
      '        <span class="ta-phone-wiggle" style="display:inline-flex;align-items:center;">',
      '          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/></svg>',
      '        </span>',
      '        <span>+91 96 0129 6969</span>',
      '      </a>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");
    return sec;
  }

  function upgradeLegacyCta() {
    var root = document.getElementById("root");
    if (!root) return;
    ensureStyles();

    var sections = root.querySelectorAll("section");
    for (var i = 0; i < sections.length; i++) {
      var sec = sections[i];
      if (sec.id === BAND_ID || sec.getAttribute("data-ta-legacy-injected") === "1") continue;

      var txt = sec.textContent || "";

      // Hide the legacy "Get in Touch" band above the old CTA if present
      if (txt.indexOf("Get in Touch") !== -1 && txt.indexOf("Ready to elevate your IT business") !== -1) {
        if (sec.getAttribute("data-ta-legacy-cta-hidden") !== "1") {
          sec.style.setProperty("display", "none", "important");
          sec.setAttribute("data-ta-legacy-cta-hidden", "1");
        }
        continue;
      }

      // Replace the legacy plain "Start Your IT Journey with Us" CTABanner
      if (
        txt.indexOf("Start Your IT Journey with Us") !== -1 &&
        txt.indexOf("Share your requirement and get a free quote from our team") !== -1
      ) {
        if (sec.getAttribute("data-ta-legacy-cta-hidden") !== "1") {
          sec.style.setProperty("display", "none", "important");
          sec.setAttribute("data-ta-legacy-cta-hidden", "1");
        }
        var next = sec.nextElementSibling;
        if (!next || next.id !== BAND_ID) {
          sec.parentNode.insertBefore(createCtaBand(), sec.nextSibling);
        }
      }
    }

    // Replace legacy footer with exact ClassicFooter on public legacy pages
    var footer = document.querySelector("footer");
    if (footer && !footer.classList.contains("ta-classic-footer") && !/^\/admin(\/|$)/i.test(window.location.pathname)) {
      if (!document.getElementById("ta-legacy-classic-footer-css")) {
        var fCss = document.createElement("style");
        fCss.id = "ta-legacy-classic-footer-css";
        fCss.textContent =
          ".ta-classic-footer{position:relative;overflow:hidden;border-top:1px solid #f0e8e0;background:#ffffff;color:#0f1b4d;font-family:var(--font-sans,'Inter',sans-serif);}" +
          ".ta-cf-top-bar{height:2px;width:100%;background:linear-gradient(90deg,transparent 0%,#ed6418 50%,transparent 100%);}" +
          ".ta-cf-grid{position:relative;z-index:1;max-width:1280px;margin:0 auto;padding:clamp(28px,6vw,48px) clamp(16px,5vw,32px) clamp(24px,5vw,36px);display:grid;grid-template-columns:1.05fr 1.2fr 1.05fr;gap:clamp(24px,4vw,36px);align-items:start;}" +
          "@media (max-width:980px){.ta-cf-grid{grid-template-columns:1fr;}}" +
          ".ta-cf-logo{height:52px;width:auto;display:block;object-fit:contain;}" +
          ".ta-cf-desc{font-size:13px;line-height:1.7;color:#555555;margin:0;}" +
          ".ta-cf-know-btn{display:inline-flex;align-items:center;justify-content:center;margin-top:16px;padding:9px 18px;border-radius:6px;background:linear-gradient(90deg,#ed6418 0%,#f59340 100%);color:#ffffff !important;font-size:11.5px;font-weight:700;letter-spacing:.05em;text-decoration:none;box-shadow:0 6px 16px rgba(237,100,24,0.28);}" +
          ".ta-cf-socials{display:flex;align-items:center;gap:8px;margin-top:16px;flex-wrap:wrap;}" +
          ".ta-cf-social-btn{width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:#fff7f2;border:1px solid #f0dfd1;color:#777777;text-decoration:none;transition:all .2s ease;}" +
          ".ta-cf-social-btn:hover{background:#ed6418;border-color:#ed6418;color:#ffffff;transform:translateY(-2px);}" +
          ".ta-cf-heading{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;color:#0f1b4d;text-transform:uppercase;letter-spacing:.06em;margin:0 0 14px;}" +
          ".ta-cf-bar{width:3px;height:14px;border-radius:2px;background:#ed6418;}" +
          ".ta-cf-two-col{display:grid;grid-template-columns:1fr 1fr;gap:8px 18px;}" +
          "@media (max-width:520px){.ta-cf-two-col{gap:6px 12px;}.ta-cf-link,.ta-cf-sol-link{font-size:12px;}}" +
          ".ta-cf-two-col ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;}" +
          ".ta-cf-link,.ta-cf-sol-link{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;line-height:1.5;color:#555555;text-decoration:none;transition:color .2s ease;}" +
          ".ta-cf-link:hover,.ta-cf-sol-link:hover{color:#ed6418;}" +
          ".ta-cf-dot{width:4px;height:4px;border-radius:50%;background:#ed6418;flex-shrink:0;}" +
          ".ta-cf-outline-btn{display:inline-flex;align-items:center;justify-content:center;margin-top:14px;padding:7px 14px;border-radius:6px;border:1px solid #d5c7bc;color:#555555;background:#ffffff;font-size:12px;font-weight:600;text-decoration:none;}" +
          ".ta-cf-outline-btn:hover{border-color:#ed6418;color:#ed6418;}" +
          ".ta-cf-divider{height:1px;background:#f0e8e0;margin:20px 0 16px;}" +
          ".ta-cf-offices{display:flex;flex-direction:column;gap:14px;}" +
          ".ta-cf-office-row{display:flex;align-items:flex-start;gap:10px;}" +
          ".ta-cf-ico-circle{width:30px;height:30px;border-radius:50%;background:#fff3ea;border:1px solid #f7d9c4;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px;}" +
          ".ta-cf-office-title{font-size:13px;font-weight:700;color:#0f1b4d;margin:0 0 2px;}" +
          ".ta-cf-office-text{font-size:12px;line-height:1.6;color:#555555;margin:0;}" +
          ".ta-cf-req-link{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;color:#ed6418;text-decoration:none;}" +
          ".ta-cf-phones{display:flex;flex-direction:column;gap:3px;}" +
          ".ta-cf-represent-title{font-size:12px;font-weight:700;color:#ed6418;margin:0 0 3px;}" +
          ".ta-cf-bottom-bar{border-top:1px solid #f0e8e0;background:linear-gradient(90deg,#ed6418 0%,#f59340 50%,#ed6418 100%);padding:13px 24px;display:flex;align-items:center;justify-content:center;}" +
          ".ta-cf-copyright{font-size:12px;font-weight:500;color:#ffffff;margin:0;text-align:center;}" +
          ".ta-phone-hover-wrap{display:inline-flex;align-items:center;gap:7px;flex-wrap:wrap;}" +
          ".ta-phone-hover-link{font-size:12.5px;line-height:1.5;color:#555555;text-decoration:none;transition:color .2s ease;}" +
          ".ta-phone-hover-wrap:hover .ta-phone-hover-link{color:#ed6418;}" +
          ".ta-phone-hover-actions{display:inline-flex;align-items:center;gap:5px;opacity:0;transform:translateX(-4px) scale(0.92);pointer-events:none;transition:opacity .22s ease,transform .22s ease;}" +
          ".ta-phone-hover-wrap:hover .ta-phone-hover-actions,.ta-phone-hover-wrap:focus-within .ta-phone-hover-actions{opacity:1;transform:translateX(0) scale(1);pointer-events:auto;}" +
          "@media (hover:none){.ta-phone-hover-actions{opacity:1;transform:none;pointer-events:auto;}}";
        document.head.appendChild(fCss);
      }

      var callSvg =
        '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">' +
        '<circle cx="24" cy="24" r="22" fill="#2563EB"/>' +
        '<path d="M17.2 13.5c-.6-.7-1.7-.7-2.4-.1l-2.3 2c-.9.8-1.2 2-.8 3.2 1.9 5.6 6.4 10.1 12 12 1.2.4 2.4.1 3.2-.8l2-2.3c.6-.7.6-1.8-.1-2.4l-3.1-2.6c-.6-.5-1.5-.5-2.1 0l-1.3 1.1c-.4.3-1 .3-1.4 0-1.6-1.2-3-2.6-4.2-4.2-.3-.4-.3-1 0-1.4l1.1-1.3c.5-.6.5-1.5 0-2.1l-2.6-3.1z" fill="#fff"/>' +
        "</svg>";
      var waSvg =
        '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">' +
        '<circle cx="24" cy="24" r="22" fill="#16A34A"/>' +
        '<path d="M24 12.2c-6.5 0-11.8 5.2-11.8 11.7 0 2.1.6 4.2 1.6 6L12 36l6.3-1.7c1.8 1 3.7 1.5 5.7 1.5 6.5 0 11.8-5.3 11.8-11.8S30.5 12.2 24 12.2zm6.8 16.5c-.3.8-1.7 1.5-2.4 1.6-.6.1-1.4.2-2.3-.1-.5-.2-1.2-.4-2.1-.8-3.7-1.6-6.1-5.4-6.3-5.6-.2-.3-1.5-2-1.5-3.8 0-1.8.9-2.7 1.3-3.1.3-.4.8-.5 1-.5h.8c.2 0 .6-.1.9.7.3.8 1.1 2.7 1.2 2.9.1.2.2.4 0 .7-.1.3-.2.4-.4.7-.2.2-.4.5-.6.7-.2.2-.4.4-.2.8.2.4 1 1.7 2.2 2.7 1.5 1.3 2.7 1.7 3.1 1.9.4.2.6.2.9-.1.2-.3 1-1.2 1.3-1.6.3-.4.6-.3 1-.2.4.2 2.4 1.1 2.8 1.3.4.2.7.3.8.5.1.2.1 1-.2 1.8z" fill="#fff"/>' +
        "</svg>";
      function phoneRow(lbl, num, raw) {
        return (
          '<span class="ta-phone-hover-wrap">' +
          '<a href="tel:' + raw + '" class="ta-phone-hover-link">' + lbl + ": " + num + "</a>" +
          '<span class="ta-phone-hover-actions">' +
          '<a href="tel:' + raw + '" aria-label="Call ' + lbl + '" title="Call ' + lbl + '">' + callSvg + "</a>" +
          '<a href="https://wa.me/' + raw.replace(/\+/g, "") + '" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ' + lbl + '" title="WhatsApp ' + lbl + '">' + waSvg + "</a>" +
          "</span></span>"
        );
      }
      function liArrow(label, href) {
        return '<li><a href="' + href + '" class="ta-cf-link"><span style="color:#ED6418;font-weight:700;">→</span><span>' + label + "</span></a></li>";
      }
      function liDot(label, href) {
        return '<li><a href="' + href + '" class="ta-cf-sol-link"><span class="ta-cf-dot"></span><span>' + label + "</span></a></li>";
      }

      var newFooter = document.createElement("footer");
      newFooter.className = "ta-classic-footer";
      newFooter.innerHTML =
        '<div class="ta-cf-top-bar" aria-hidden="true"></div>' +
        '<div class="ta-cf-grid">' +
          '<div>' +
            '<img src="/technoadviser_media/images/techno-logo.png" alt="TechnoAdviser" class="ta-cf-logo" width="220" height="52" loading="lazy" />' +
            '<p class="ta-cf-desc" style="margin-top:16px;">Dynamic and compelling software and web development Company. Our vision is to give our global clientele with an unparalleled service through our bespoke Web and Mobile Application Development.</p>' +
            '<p class="ta-cf-desc" style="margin-top:10px;">We are committed to creating visually stunning web &amp; mobile applications utilizing all the most advanced technologies.</p>' +
            '<a href="/about-us" class="ta-cf-know-btn">KNOW MORE</a>' +
          '</div>' +
          '<div>' +
            '<h4 class="ta-cf-heading"><span class="ta-cf-bar"></span>Services We Offer</h4>' +
            '<div class="ta-cf-two-col">' +
              '<ul>' +
                liArrow("Dedicated Team", "/service/dedicated-development-team") +
                liArrow("Annual Maintenance", "/service/annual-maintenance") +
                liArrow("Web Development", "/service/web-development") +
                liArrow("Mobile Applications", "/service/mobile-application-development") +
                liArrow("SEO &amp; Digital Marketing", "/service/seo-digital-marketing") +
              '</ul>' +
              '<ul>' +
                liArrow("Business Consulting", "/service/business-consulting") +
                liArrow("Product Promotion", "/service/product-promotional") +
                liArrow("Creative Logo Design", "/service/creative-logo-design") +
                liArrow("UI &amp; UX Designing", "/service/ui-ux-design") +
              '</ul>' +
            '</div>' +
            '<a href="/service" class="ta-cf-outline-btn">View All Services</a>' +
            '<div class="ta-cf-divider"></div>' +
            '<h4 class="ta-cf-heading"><span class="ta-cf-bar"></span>Solutions We Serve</h4>' +
            '<div class="ta-cf-two-col">' +
              '<ul>' +
                liDot("Corporate Website", "/solutions/corporate-websites") +
                liDot("eCommerce Portal", "/solutions/ecommerce-portals") +
                liDot("ERP", "/solutions/erp") +
                liDot("CRM", "/solutions/crm") +
                liDot("Hotel Management", "/solutions/hotel-management") +
              '</ul>' +
              '<ul>' +
                liDot("Restaurant Management", "/solutions/restaurant-management") +
                liDot("Hospital Management", "/solutions/hospital-management") +
                liDot("Tours &amp; Travel Management", "/solutions/tours-and-travel-management") +
                liDot("Education Online", "/solutions/education-online") +
                liDot("Real Estate Management", "/solutions/real-estate-management") +
              '</ul>' +
            '</div>' +
            '<a href="/solutions" class="ta-cf-outline-btn">View More</a>' +
          '</div>' +
          '<div>' +
            '<h4 class="ta-cf-heading"><span class="ta-cf-bar"></span>Our Offices</h4>' +
            '<div class="ta-cf-offices">' +
              '<div class="ta-cf-office-row"><div class="ta-cf-ico-circle">📍</div><div><p class="ta-cf-office-title">Registered Address (Non-Premise)</p><a href="https://wa.me/918490911181" target="_blank" rel="noopener noreferrer" class="ta-cf-req-link">Request for access →</a></div></div>' +
              '<div class="ta-cf-office-row"><div class="ta-cf-ico-circle">📍</div><div><p class="ta-cf-office-title">Office</p><p class="ta-cf-office-text">B - 1003, Titanium Business Park,<br/>near Makarba Railway Underpass/Crossing, Off. S. G. Road,<br/>Makarba, Ahmedabad - 380051, Gujarat - India</p></div></div>' +
              '<div class="ta-cf-office-row"><div class="ta-cf-ico-circle">📞</div><div><p class="ta-cf-office-title" style="margin-bottom:6px;">Phone</p><div class="ta-cf-phones">' +
                phoneRow("Sales", "+91 84 9091 1181", "+918490911181") +
                phoneRow("Admin", "+91 79 4592 7828", "+917945927828") +
                phoneRow("Career", "+91 96 0129 6969", "+919601296969") +
              '</div></div></div>' +
              '<div class="ta-cf-office-row"><div class="ta-cf-ico-circle" style="visibility:hidden;"></div><div><p class="ta-cf-represent-title">We also represent at</p><p class="ta-cf-office-text">USA | UK | Australia | Moldova | Morocco | UAE | Oman | Spain | Norway | Brazil | Germany | France</p></div></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ta-cf-bottom-bar"><p class="ta-cf-copyright">&copy; Copyright 2015 &ndash; 2026 | TECHNOADVISER TECHNOLOGIES PRIVATE LIMITED | All Rights Reserved</p></div>';
      footer.parentNode.replaceChild(newFooter, footer);
    }
  }

  var scheduled = false;
  function upgradeFloatingHeadsetFab() {
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.dataset.taHeadsetUpgraded === "1") continue;
      var st = b.getAttribute("style") || "";
      if (st.indexOf("10001") !== -1 && st.indexOf("right") !== -1) {
        b.dataset.taHeadsetUpgraded = "1";
        b.style.width = "60px";
        b.style.height = "60px";
        b.style.background = "linear-gradient(135deg, #f26a1b, #fb923c)";
        b.style.boxShadow = "0 14px 32px rgba(242, 106, 27, 0.42), 0 0 0 4px rgba(255, 255, 255, 0.9)";
        var svg = b.querySelector("svg");
        if (svg) {
          svg.outerHTML =
            '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/>' +
            '<path d="M21 16v2a4 4 0 0 1-4 4h-5"/>' +
            "</svg>";
        }
      }
    }
  }

  function removeLegacyCustomCursor() {
    if (/^\/admin(\/|$)/i.test(window.location.pathname)) return;
    if (!document.getElementById("ta-legacy-no-cursor-css")) {
      var cCss = document.createElement("style");
      cCss.id = "ta-legacy-no-cursor-css";
      cCss.textContent =
        "html, body, *, a, button { cursor: auto !important; } a, button, [role='button'] { cursor: pointer !important; } [class*='cursor-ring'], [class*='custom-cursor'], [data-cursor-follower] { display: none !important; opacity: 0 !important; visibility: hidden !important; }";
      document.head.appendChild(cCss);
    }
    var fixedEls = document.querySelectorAll("div, span");
    for (var i = 0; i < fixedEls.length; i++) {
      var el = fixedEls[i];
      var st = el.getAttribute("style") || "";
      if (
        st.indexOf("pointer-events: none") !== -1 &&
        (st.indexOf("border-radius: 9999px") !== -1 || st.indexOf("border-radius: 50%") !== -1) &&
        (st.indexOf("translate3d") !== -1 || st.indexOf("249, 115, 22") !== -1 || st.indexOf("#f26a1b") !== -1 || st.indexOf("#f97316") !== -1)
      ) {
        el.style.setProperty("display", "none", "important");
      }
    }
  }

  function unifyLegacyNavbar() {
    if (/^\/admin(\/|$)/i.test(window.location.pathname)) return;
    var existingHeader = document.querySelector("header");
    if (!existingHeader || existingHeader.classList.contains("ta-old-nav")) return;

    if (!document.getElementById("ta-legacy-unified-nav-css")) {
      var nCss = document.createElement("style");
      nCss.id = "ta-legacy-unified-nav-css";
      nCss.textContent = [
        ".ta-old-nav{position:fixed;top:0;left:0;right:0;z-index:50;height:68px;background:rgba(255,255,255,0.92);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-bottom:1px solid rgba(15,27,77,0.06);font-family:var(--font-sans,'Inter',sans-serif);}",
        ".ta-old-nav-inner{max-width:1280px;margin:0 auto;height:100%;padding:0 24px;display:flex;align-items:center;justify-content:space-between;gap:18px;}",
        ".ta-old-logo img{height:40px;width:auto;display:block;object-fit:contain;}",
        ".ta-old-links{display:flex;align-items:center;gap:6px;list-style:none;margin:0;padding:0;}",
        ".ta-old-link-btn{position:relative;display:inline-flex;align-items:center;gap:5px;padding:8px 13px;font-size:15px;font-weight:500;color:#0f1b4d;text-decoration:none;transition:color .2s ease;}",
        ".ta-old-link-btn:hover,.ta-old-link-btn.is-active{color:#f26a1b;}",
        ".ta-old-link-btn.is-active::after{content:'';position:absolute;left:13px;right:13px;bottom:2px;height:2px;border-radius:999px;background:linear-gradient(90deg,#f26a1b,#fb923c);}",
        ".ta-old-contact-btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 22px;border-radius:999px;background:linear-gradient(135deg,#f26a1b,#fb923c);color:#fff !important;font-size:14.5px;font-weight:600;text-decoration:none !important;box-shadow:0 10px 22px -8px rgba(242,106,27,0.5);transition:transform .2s ease;}",
        ".ta-old-contact-btn:hover{transform:translateY(-1px);}",
        ".ta-old-mob-btn{display:none;background:none;border:1px solid rgba(15,27,77,0.12);border-radius:10px;padding:7px 10px;color:#0f1b4d;cursor:pointer;font-size:18px;}",
        "@media (max-width:980px){.ta-old-links,.ta-old-contact-btn{display:none !important;}.ta-old-mob-btn{display:inline-flex;align-items:center;justify-content:center;}}"
      ].join("");
      document.head.appendChild(nCss);
    }

    var p = window.location.pathname.toLowerCase();
    function cls(match) {
      return "ta-old-link-btn" + (match ? " is-active" : "");
    }

    var nav = document.createElement("header");
    nav.className = "ta-old-nav";
    nav.innerHTML =
      '<div class="ta-old-nav-inner">' +
        '<a href="/" class="ta-old-logo"><img src="/technoadviser_media/images/techno-logo.png" alt="TechnoAdviser" /></a>' +
        '<ul class="ta-old-links">' +
          '<li><a href="/" class="' + cls(p === "/" || p === "/home") + '">Home</a></li>' +
          '<li><a href="/about-us" class="' + cls(/^\/(about-us|company|team-gallery|our-clients|work|client-reviews)/.test(p)) + '">About US</a></li>' +
          '<li><a href="/products" class="' + cls(/^\/products/.test(p)) + '">Products</a></li>' +
          '<li><a href="/service" class="' + cls(/^\/service/.test(p)) + '">Services</a></li>' +
          '<li><a href="/solutions" class="' + cls(/^\/solutions/.test(p)) + '">Solutions</a></li>' +
          '<li><a href="/career" class="' + cls(/^\/career/.test(p)) + '">Career</a></li>' +
          '<li><a href="/blog" class="' + cls(/^\/blog/.test(p)) + '">Blog</a></li>' +
        '</ul>' +
        '<a href="/contact-us" class="ta-old-contact-btn">Contact Us</a>' +
        '<a href="/contact-us" class="ta-old-mob-btn" aria-label="Menu">☰</a>' +
      '</div>';

    existingHeader.parentNode.replaceChild(nav, existingHeader);
  }

  function scheduleUpgrade() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      unifyLegacyNavbar();
      removeLegacyCustomCursor();
      upgradeLegacyCta();
      upgradeFloatingHeadsetFab();
    });
  }

  function init() {
    unifyLegacyNavbar();
    removeLegacyCustomCursor();
    upgradeLegacyCta();
    upgradeFloatingHeadsetFab();
    var root = document.getElementById("root") || document.body;
    if (!root || typeof MutationObserver === "undefined") return;
    var observer = new MutationObserver(scheduleUpgrade);
    observer.observe(root, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
