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

    // Update legacy footer office labels: remove Development Centre & rename Admin Office -> Office
    var footer = document.querySelector("footer");
    if (footer) {
      var pTags = footer.querySelectorAll("p");
      for (var p = 0; p < pTags.length; p++) {
        var pt = (pTags[p].textContent || "").trim();
        if (pt === "Admin Office") {
          pTags[p].textContent = "Office";
        } else if (pt === "Development Centre") {
          var row = pTags[p].parentElement && pTags[p].parentElement.parentElement;
          if (row) row.style.setProperty("display", "none", "important");
        }
      }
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

  function scheduleUpgrade() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      upgradeLegacyCta();
      upgradeFloatingHeadsetFab();
    });
  }

  function init() {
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
