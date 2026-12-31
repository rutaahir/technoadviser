(function () {
  if (typeof window === "undefined") return;

  var cache = {
    portfolio: [],
    enquiries: [],
    blog: [],
  };

  function getAuthHeaders() {
    var token =
      localStorage.getItem("admin_token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("auth_token") ||
      "";
    var h = { Accept: "application/json" };
    if (token) h["Authorization"] = "Bearer " + token;
    return h;
  }

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeImg(url) {
    if (!url || typeof url !== "string") return "";
    var u = url.trim();
    if (!u) return "";
    if (u.indexOf("/uploads/images/") === 0) {
      return u.replace("/uploads/images/", "/api/uploads/images/");
    }
    return u;
  }

  function parseList(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val.map(function (x) { return String(x).trim(); }).filter(Boolean);
    if (typeof val === "string") {
      try {
        var parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed.map(function (x) { return String(x).trim(); }).filter(Boolean);
      } catch (e) {}
      return val.split(/[\n,]/).map(function (s) { return s.trim(); }).filter(Boolean);
    }
    return [];
  }

  function slugify(title, fallbackId) {
    var s = String(title || "")
      .toLowerCase()
      .replace(/[0-9]+/g, " ")
      .replace(/[^a-z]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return s || String(fallbackId || "");
  }

  function formatDate(val) {
    if (!val) return "-";
    try {
      var d = new Date(val);
      if (isNaN(d.getTime())) return String(val);
      return d.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return String(val);
    }
  }

  function injectStyles() {
    if (document.getElementById("ta-admin-drawer-styles")) return;
    var style = document.createElement("style");
    style.id = "ta-admin-drawer-styles";
    style.textContent = [
      /* Impressive, professional table & row polish on Portfolio / Enquiries / Blog */
      "body.ta-admin-enhanced table tbody tr { cursor: pointer; transition: background-color 0.16s ease, transform 0.16s ease; }",
      "body.ta-admin-enhanced table tbody tr:hover { background-color: #fff7ed !important; }",
      "body.ta-admin-enhanced table { border-collapse: separate; border-spacing: 0; }",
      "body.ta-admin-enhanced table thead th { background: #f8fafc !important; color: #334155 !important; font-weight: 700 !important; font-size: 12.5px !important; text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 1px solid #e2e8f0 !important; }",
      "body.ta-admin-enhanced table tbody td { border-bottom: 1px solid #f1f5f9 !important; vertical-align: middle !important; }",
      /* Slide-Over Detail Drawer */
      "#ta-admin-drawer-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45); backdrop-filter: blur(4px); z-index: 9998; opacity: 0; pointer-events: none; transition: opacity 0.25s ease; }",
      "#ta-admin-drawer-backdrop.is-open { opacity: 1; pointer-events: auto; }",
      "#ta-admin-detail-drawer { position: fixed; top: 0; right: 0; bottom: 0; width: min(560px, 100vw); background: #ffffff; z-index: 9999; box-shadow: -18px 0 50px rgba(15, 23, 42, 0.18); display: flex; flex-direction: column; transform: translateX(100%); transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1); font-family: 'Inter', system-ui, -apple-system, sans-serif; }",
      "#ta-admin-detail-drawer.is-open { transform: translateX(0); }",
      ".ta-drw-head { padding: 22px 24px; background: linear-gradient(135deg, #fff7ed 0%, #ffffff 70%); border-bottom: 1px solid #fed7aa; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }",
      ".ta-drw-eyebrow { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #ea580c; background: #ffedd5; padding: 3px 10px; border-radius: 999px; margin-bottom: 8px; }",
      ".ta-drw-title { margin: 0; font-size: 20px; font-weight: 700; color: #0f172a; line-height: 1.3; }",
      ".ta-drw-sub { margin: 4px 0 0; font-size: 13px; color: #64748b; }",
      ".ta-drw-close { width: 36px; height: 36px; border-radius: 10px; border: 1px solid #e2e8f0; background: #ffffff; color: #475569; font-size: 20px; line-height: 1; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all 0.15s ease; }",
      ".ta-drw-close:hover { background: #f97316; border-color: #f97316; color: #ffffff; }",
      ".ta-drw-body { flex: 1; overflow-y: auto; padding: 22px 24px; display: flex; flex-direction: column; gap: 18px; }",
      ".ta-drw-hero-img { width: 100%; max-height: 240px; object-fit: cover; border-radius: 14px; border: 1px solid #e2e8f0; background: #f8fafc; }",
      ".ta-drw-hero-img.is-mobile { object-fit: contain; max-height: 280px; background: linear-gradient(145deg, #fff7ed, #ffedd5); padding: 10px; }",
      ".ta-drw-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }",
      ".ta-drw-kv { padding: 12px 14px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; }",
      ".ta-drw-kv-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #64748b; margin-bottom: 4px; }",
      ".ta-drw-kv-val { font-size: 14px; font-weight: 600; color: #0f172a; word-break: break-word; }",
      ".ta-drw-card { padding: 16px; border-radius: 14px; background: #ffffff; border: 1px solid #e2e8f0; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04); }",
      ".ta-drw-card-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #ea580c; margin: 0 0 8px; }",
      ".ta-drw-text { font-size: 14px; color: #334155; line-height: 1.6; white-space: pre-wrap; margin: 0; }",
      ".ta-drw-pills { display: flex; flex-wrap: wrap; gap: 6px; }",
      ".ta-drw-pill { padding: 4px 11px; border-radius: 999px; background: #fff7ed; border: 1px solid #fed7aa; color: #c2410c; font-size: 12px; font-weight: 600; }",
      ".ta-drw-gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 10px; }",
      ".ta-drw-gallery img { width: 100%; height: 84px; object-fit: cover; border-radius: 10px; border: 1px solid #e2e8f0; }",
      ".ta-drw-foot { padding: 16px 24px; border-top: 1px solid #e2e8f0; background: #f8fafc; display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex-wrap: wrap; }",
      ".ta-drw-btn { display: inline-flex; align-items: center; gap: 6px; padding: 9px 18px; border-radius: 10px; font-size: 13.5px; font-weight: 600; text-decoration: none; cursor: pointer; border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a; transition: all 0.15s ease; }",
      ".ta-drw-btn:hover { background: #f1f5f9; }",
      ".ta-drw-btn--primary { background: linear-gradient(135deg, #f97316, #ea580c); border-color: #ea580c; color: #ffffff; }",
      ".ta-drw-btn--primary:hover { filter: brightness(1.05); background: linear-gradient(135deg, #f97316, #ea580c); }",
      /* Login Page Impressive & Professional Polish */
      "@keyframes taLoginFadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }",
      "body.ta-login-enhanced { background-color: #fffaf5 !important; background-image: radial-gradient(rgba(249, 115, 22, 0.14) 1px, transparent 1px), radial-gradient(circle at 18% 20%, rgba(249, 115, 22, 0.14) 0%, transparent 44%), radial-gradient(circle at 82% 82%, rgba(15, 27, 77, 0.08) 0%, transparent 44%) !important; background-size: 24px 24px, 100% 100%, 100% 100% !important; min-height: 100vh; }",
      "body.ta-login-enhanced form { width: 100% !important; max-width: 430px !important; border-radius: 22px !important; border-top: 4px solid #f97316 !important; box-shadow: 0 26px 64px -16px rgba(15, 27, 77, 0.18), 0 0 0 1px rgba(226, 232, 240, 0.9) !important; background: rgba(255, 255, 255, 0.98) !important; backdrop-filter: blur(14px); padding: 36px 32px !important; animation: taLoginFadeUp 0.4s cubic-bezier(0.22, 1, 0.36, 1); }",
      "body.ta-login-enhanced input[type='email'], body.ta-login-enhanced input[type='text'], body.ta-login-enhanced input[type='password'] { border-radius: 12px !important; border: 1.5px solid #e2e8f0 !important; background: #f8fafc !important; color: #0f172a !important; padding: 12px 14px !important; font-size: 15px !important; height: 46px !important; box-sizing: border-box !important; transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease !important; }",
      "body.ta-login-enhanced input[type='password'] { padding-right: 44px !important; }",
      "body.ta-login-enhanced input:focus { background: #ffffff !important; border-color: #f97316 !important; box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.14) !important; outline: none !important; }",
      "body.ta-login-enhanced form .relative { position: relative !important; }",
      "body.ta-login-enhanced form .relative button[type='button'] { position: absolute !important; top: 50% !important; right: 12px !important; bottom: auto !important; transform: translateY(-50%) !important; margin: 0 !important; padding: 4px !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; background: transparent !important; color: #64748b !important; cursor: pointer !important; }",
      "body.ta-login-enhanced form .relative button[type='button']:hover { color: #f97316 !important; }",
      "body.ta-login-enhanced button[type='submit'] { height: 46px !important; border-radius: 12px !important; background: linear-gradient(135deg, #f97316 0%, #ea580c 100%) !important; font-size: 15px !important; font-weight: 600 !important; letter-spacing: 0.01em; box-shadow: 0 12px 26px -6px rgba(249, 115, 22, 0.48) !important; transition: transform 0.2s ease, box-shadow 0.2s ease !important; }",
      "body.ta-login-enhanced button[type='submit']:hover { transform: translateY(-1px); box-shadow: 0 16px 32px -6px rgba(249, 115, 22, 0.58) !important; }",
      /* Global Admin Panel Polish across all /admin/* pages */
      "body.ta-admin-global main, body.ta-admin-global .bg-slate-50 { background: #f8fafc !important; }",
      "body.ta-admin-global table { border-collapse: separate; border-spacing: 0; }",
      "body.ta-admin-global table thead th { background: #f8fafc !important; color: #334155 !important; font-weight: 700 !important; font-size: 12px !important; text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 1px solid #e2e8f0 !important; }",
      "body.ta-admin-global table tbody td { border-bottom: 1px solid #f1f5f9 !important; vertical-align: middle !important; }",
      "body.ta-admin-global table tbody tr { transition: background-color 0.15s ease; }",
      "body.ta-admin-global table tbody tr:hover { background-color: #fffaf5 !important; }",
      "body.ta-admin-global input:not([type='checkbox']):not([type='radio']):not([type='file']), body.ta-admin-global select, body.ta-admin-global textarea { border-radius: 10px !important; border-color: #cbd5e1 !important; transition: border-color 0.18s ease, box-shadow 0.18s ease !important; }",
      "body.ta-admin-global input:not([type='checkbox']):not([type='radio']):not([type='file']):focus, body.ta-admin-global select:focus, body.ta-admin-global textarea:focus { border-color: #f97316 !important; box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.14) !important; outline: none !important; }",
      "body.ta-admin-global aside nav a, body.ta-admin-global aside nav button { transition: background-color 0.16s ease, color 0.16s ease, transform 0.16s ease !important; }",
      /* Admin Dashboard Executive Polish */
      "#ta-dash-hero { margin-bottom: 22px; padding: 24px 28px; border-radius: 20px; background: radial-gradient(circle at 92% 18%, rgba(249, 115, 22, 0.28) 0%, transparent 45%), linear-gradient(135deg, #0f1b4d 0%, #1e293b 100%); color: #ffffff; display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; box-shadow: 0 18px 40px -16px rgba(15, 27, 77, 0.35); }",
      "#ta-dash-hero-eyebrow { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px; background: rgba(249, 115, 22, 0.2); color: #fdba74; font-size: 11.5px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 8px; }",
      "#ta-dash-hero h2 { margin: 0 0 4px; font-size: 22px; font-weight: 700; color: #ffffff; }",
      "#ta-dash-hero p { margin: 0; font-size: 13.5px; color: #cbd5e1; }",
      ".ta-dash-actions { display: flex; flex-wrap: wrap; gap: 10px; }",
      ".ta-dash-act-btn { display: inline-flex; align-items: center; gap: 6px; padding: 9px 16px; border-radius: 11px; font-size: 13px; font-weight: 600; text-decoration: none; cursor: pointer; transition: transform 0.16s ease, filter 0.16s ease; }",
      ".ta-dash-act-btn:hover { transform: translateY(-1px); filter: brightness(1.06); }",
      ".ta-dash-act-btn--primary { background: linear-gradient(135deg, #f97316, #ea580c); color: #ffffff; box-shadow: 0 8px 20px -6px rgba(249, 115, 22, 0.55); }",
      ".ta-dash-act-btn--ghost { background: rgba(255, 255, 255, 0.1); color: #ffffff; border: 1px solid rgba(255, 255, 255, 0.2); }",
      "#ta-dash-widgets { margin-top: 22px; display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 20px; }",
      ".ta-dash-panel { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 20px 22px; box-shadow: 0 10px 28px -14px rgba(15, 27, 77, 0.1); }",
      ".ta-dash-panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }",
      ".ta-dash-panel-title { font-size: 15.5px; font-weight: 700; color: #0f172a; margin: 0; }",
      ".ta-dash-panel-link { font-size: 12.5px; font-weight: 600; color: #ea580c; text-decoration: none; }",
      ".ta-dash-panel-link:hover { text-decoration: underline; }",
      ".ta-dash-enq-list { display: flex; flex-direction: column; gap: 10px; }",
      ".ta-dash-enq-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border-radius: 12px; background: #f8fafc; border: 1px solid #f1f5f9; transition: background-color 0.15s ease, border-color 0.15s ease; cursor: pointer; }",
      ".ta-dash-enq-item:hover { background: #fff7ed; border-color: #fed7aa; }",
      ".ta-dash-avatar { width: 36px; height: 36px; border-radius: 10px; background: linear-gradient(135deg, #fff7ed, #ffedd5); color: #ea580c; font-weight: 700; font-size: 14px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }",
      ".ta-dash-bar-track { height: 9px; border-radius: 999px; background: #f1f5f9; overflow: hidden; margin-top: 6px; }",
      ".ta-dash-bar-fill { height: 100%; border-radius: 999px; transition: width 0.5s ease; }",
      ".ta-dash-shortcuts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 16px; }",
      ".ta-dash-shortcut { display: flex; align-items: center; justify-content: space-between; padding: 11px 14px; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0; color: #0f172a; font-size: 13px; font-weight: 600; text-decoration: none; transition: all 0.16s ease; }",
      ".ta-dash-shortcut:hover { background: #fff7ed; border-color: #fdba74; color: #ea580c; transform: translateY(-1px); }",
      "@media (max-width: 960px) { #ta-dash-widgets { grid-template-columns: 1fr; } }",
      "@media (max-width: 600px) { .ta-drw-grid { grid-template-columns: 1fr; } }",
    ].join("\n");
    document.head.appendChild(style);
  }

  function ensureDrawerDom() {
    injectStyles();
    if (!document.getElementById("ta-admin-drawer-backdrop")) {
      var backdrop = document.createElement("div");
      backdrop.id = "ta-admin-drawer-backdrop";
      backdrop.addEventListener("click", closeDrawer);
      document.body.appendChild(backdrop);
    }
    if (!document.getElementById("ta-admin-detail-drawer")) {
      var drawer = document.createElement("aside");
      drawer.id = "ta-admin-detail-drawer";
      drawer.setAttribute("aria-hidden", "true");
      document.body.appendChild(drawer);
    }
  }

  function openDrawer(html) {
    ensureDrawerDom();
    var backdrop = document.getElementById("ta-admin-drawer-backdrop");
    var drawer = document.getElementById("ta-admin-detail-drawer");
    drawer.innerHTML = html;
    drawer.setAttribute("aria-hidden", "false");
    requestAnimationFrame(function () {
      backdrop.classList.add("is-open");
      drawer.classList.add("is-open");
    });
    var closeBtn = drawer.querySelector(".ta-drw-close");
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    var footClose = drawer.querySelector("[data-drw-close]");
    if (footClose) footClose.addEventListener("click", closeDrawer);
  }

  function closeDrawer() {
    var backdrop = document.getElementById("ta-admin-drawer-backdrop");
    var drawer = document.getElementById("ta-admin-detail-drawer");
    if (backdrop) backdrop.classList.remove("is-open");
    if (drawer) {
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
    }
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDrawer();
  });

  // Chain fetch interception safely so all admin list APIs are cached
  var origFetch = window.fetch;
  window.fetch = function (input) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    return origFetch.apply(this, arguments).then(function (res) {
      if (res && res.clone && res.ok) {
        if (url.indexOf("/api/portfolio/all") !== -1) {
          res.clone().json().then(function (d) { if (Array.isArray(d)) cache.portfolio = d; }).catch(function () {});
        } else if (url.indexOf("/api/admin/enquiries") !== -1) {
          res.clone().json().then(function (d) {
            if (Array.isArray(d)) cache.enquiries = d;
            else if (d && Array.isArray(d.items)) cache.enquiries = d.items;
          }).catch(function () {});
        } else if (url.indexOf("/api/blog/posts/all") !== -1) {
          res.clone().json().then(function (d) {
            if (Array.isArray(d)) cache.blog = d;
            else if (d && Array.isArray(d.posts)) cache.blog = d.posts;
          }).catch(function () {});
        }
      }
      return res;
    });
  };

  function getPageKind() {
    var p = window.location.pathname.toLowerCase();
    if (/^\/admin\/portfolio\/?$/.test(p)) return "portfolio";
    if (/^\/admin\/enquiries\/?$/.test(p)) return "enquiries";
    if (/^\/admin\/blog(?:s|-posts|\/posts)?\/?$/.test(p)) return "blog";
    return null;
  }

  function isLoginPage() {
    var p = window.location.pathname.toLowerCase();
    return /^\/(?:admin\/)?login\/?$/.test(p);
  }

  function renderPortfolioDrawer(item) {
    var isMob = String(item.project_type || "").toLowerCase() === "mobile_app";
    var thumb = normalizeImg(item.thumbnail_url);
    var gallery = parseList(item.gallery_images).map(normalizeImg).filter(Boolean);
    var tags = parseList(item.tags);
    var tech = parseList(item.tech_stack);
    var feats = parseList(item.features);
    var liveHref = isMob
      ? "/mobile-apps/" + (item.slug || slugify(item.title, item.id))
      : "/portfolio-items/" + (item.slug || slugify(item.title, item.id));

    var html =
      '<div class="ta-drw-head">' +
      '  <div>' +
      '    <div class="ta-drw-eyebrow">' + (isMob ? "Mobile Application" : "Website Project") + " &bull; #" + escHtml(item.id) + "</div>" +
      '    <h2 class="ta-drw-title">' + escHtml(item.title) + "</h2>" +
      '    <p class="ta-drw-sub">' + escHtml(item.category || "Uncategorized") + " &bull; " + escHtml(String(item.status || "draft").toUpperCase()) + "</p>" +
      "  </div>" +
      '  <button type="button" class="ta-drw-close" aria-label="Close">&times;</button>' +
      "</div>" +
      '<div class="ta-drw-body">' +
      (thumb ? '<img class="ta-drw-hero-img ' + (isMob ? "is-mobile" : "") + '" src="' + escHtml(thumb) + '" alt="' + escHtml(item.title) + '" />' : "") +
      '  <div class="ta-drw-grid">' +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Project Type</div><div class="ta-drw-kv-val">' + (isMob ? "Mobile Application" : "Website") + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Status</div><div class="ta-drw-kv-val">' + escHtml(item.status || "-") + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Client</div><div class="ta-drw-kv-val">' + escHtml(item.client_name || "-") + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Country</div><div class="ta-drw-kv-val">' + escHtml(item.country || "-") + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Project Date</div><div class="ta-drw-kv-val">' + escHtml(item.project_date || "-") + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Priority</div><div class="ta-drw-kv-val">' + escHtml(item.priority != null ? item.priority : "-") + "</div></div>" +
      "  </div>" +
      (item.project_url
        ? '<div class="ta-drw-card"><div class="ta-drw-card-title">Project URL</div><a href="' + escHtml(item.project_url) + '" target="_blank" rel="noopener noreferrer" style="color:#ea580c;font-weight:600;word-break:break-all;">' + escHtml(item.project_url) + "</a></div>"
        : "") +
      (item.description || item.description_title
        ? '<div class="ta-drw-card"><div class="ta-drw-card-title">' + escHtml(item.description_title || "Description") + '</div><p class="ta-drw-text">' + escHtml(item.description || "") + "</p></div>"
        : "") +
      (tech.length
        ? '<div class="ta-drw-card"><div class="ta-drw-card-title">Tech Stack</div><div class="ta-drw-pills">' +
          tech.map(function (t) { return '<span class="ta-drw-pill">' + escHtml(t) + "</span>"; }).join("") +
          "</div></div>"
        : "") +
      (tags.length
        ? '<div class="ta-drw-card"><div class="ta-drw-card-title">Tags</div><div class="ta-drw-pills">' +
          tags.map(function (t) { return '<span class="ta-drw-pill">' + escHtml(t) + "</span>"; }).join("") +
          "</div></div>"
        : "") +
      (feats.length
        ? '<div class="ta-drw-card"><div class="ta-drw-card-title">Key Features</div><ul style="margin:0;padding-left:18px;color:#334155;font-size:14px;line-height:1.6;">' +
          feats.map(function (f) { return "<li>" + escHtml(f) + "</li>"; }).join("") +
          "</ul></div>"
        : "") +
      (gallery.length
        ? '<div class="ta-drw-card"><div class="ta-drw-card-title">Gallery Images (' + gallery.length + ')</div><div class="ta-drw-gallery">' +
          gallery.map(function (g) { return '<a href="' + escHtml(g) + '" target="_blank" rel="noopener"><img src="' + escHtml(g) + '" alt="Gallery" /></a>'; }).join("") +
          "</div></div>"
        : "") +
      "</div>" +
      '<div class="ta-drw-foot">' +
      '  <button type="button" class="ta-drw-btn" data-drw-close>Close</button>' +
      '  <a href="' + escHtml(liveHref) + '" target="_blank" rel="noopener noreferrer" class="ta-drw-btn ta-drw-btn--primary">View Public Page &rarr;</a>' +
      "</div>";

    openDrawer(html);
  }

  function renderEnquiryDrawer(item) {
    var name = item.name || item.full_name || "Customer Enquiry";
    var email = item.email || "";
    var phone = item.phone || item.mobile || "";
    var digits = phone.replace(/[^0-9]/g, "");
    var subject = item.service || item.subject || item.project_type || "-";
    var msg = item.message || item.details || item.description || "No message provided.";

    var html =
      '<div class="ta-drw-head">' +
      '  <div>' +
      '    <div class="ta-drw-eyebrow">Customer Enquiry &bull; #' + escHtml(item.id) + "</div>" +
      '    <h2 class="ta-drw-title">' + escHtml(name) + "</h2>" +
      '    <p class="ta-drw-sub">' + escHtml(formatDate(item.created_at)) + " &bull; " + escHtml(String(item.status || "new").toUpperCase()) + "</p>" +
      "  </div>" +
      '  <button type="button" class="ta-drw-close" aria-label="Close">&times;</button>' +
      "</div>" +
      '<div class="ta-drw-body">' +
      '  <div class="ta-drw-grid">' +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Email</div><div class="ta-drw-kv-val">' + (email ? '<a href="mailto:' + escHtml(email) + '" style="color:#ea580c;">' + escHtml(email) + "</a>" : "-") + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Phone</div><div class="ta-drw-kv-val">' + (phone ? '<a href="tel:' + escHtml(phone) + '" style="color:#0f172a;">' + escHtml(phone) + "</a>" : "-") + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Service / Subject</div><div class="ta-drw-kv-val">' + escHtml(subject) + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Company</div><div class="ta-drw-kv-val">' + escHtml(item.company || "-") + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Source</div><div class="ta-drw-kv-val">' + escHtml(item.source || item.page || "Website") + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Status</div><div class="ta-drw-kv-val">' + escHtml(item.status || "New") + "</div></div>" +
      "  </div>" +
      '  <div class="ta-drw-card">' +
      '    <div class="ta-drw-card-title">Enquiry Message</div>' +
      '    <p class="ta-drw-text">' + escHtml(msg) + "</p>" +
      "  </div>" +
      "</div>" +
      '<div class="ta-drw-foot">' +
      '  <button type="button" class="ta-drw-btn" data-drw-close>Close</button>' +
      (digits ? '<a href="https://wa.me/' + escHtml(digits) + '" target="_blank" rel="noopener noreferrer" class="ta-drw-btn">WhatsApp</a>' : "") +
      (email ? '<a href="mailto:' + escHtml(email) + '?subject=' + encodeURIComponent("Re: " + subject) + '" class="ta-drw-btn ta-drw-btn--primary">Reply via Email</a>' : "") +
      "</div>";

    openDrawer(html);
  }

  function renderBlogDrawer(item) {
    var banner = normalizeImg(
      item.banner_image_url ||
        item.featured_image_url ||
        item.banner_image ||
        item.featured_image ||
        item.image_url ||
        item.thumbnail_url
    );
    var gallery = parseList(item.gallery_images || item.images).map(normalizeImg).filter(Boolean);
    var tags = parseList(item.tags);
    var slug = item.slug || slugify(item.title, item.id);
    var plainContent = String(item.content || item.body || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    var html =
      '<div class="ta-drw-head">' +
      '  <div>' +
      '    <div class="ta-drw-eyebrow">Blog Post &bull; #' + escHtml(item.id) + "</div>" +
      '    <h2 class="ta-drw-title">' + escHtml(item.title) + "</h2>" +
      '    <p class="ta-drw-sub">' + escHtml(item.category_name || item.category || "Blog") + " &bull; " + escHtml(String(item.status || "draft").toUpperCase()) + "</p>" +
      "  </div>" +
      '  <button type="button" class="ta-drw-close" aria-label="Close">&times;</button>' +
      "</div>" +
      '<div class="ta-drw-body">' +
      (banner ? '<img class="ta-drw-hero-img" src="' + escHtml(banner) + '" alt="' + escHtml(item.title) + '" />' : "") +
      '  <div class="ta-drw-grid">' +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Category</div><div class="ta-drw-kv-val">' + escHtml(item.category_name || item.category || "-") + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Author</div><div class="ta-drw-kv-val">' + escHtml(item.author || "TechnoAdviser") + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Publish Date</div><div class="ta-drw-kv-val">' + escHtml(formatDate(item.published_at || item.created_at)) + "</div></div>" +
      '    <div class="ta-drw-kv"><div class="ta-drw-kv-label">Status</div><div class="ta-drw-kv-val">' + escHtml(item.status || "-") + "</div></div>" +
      "  </div>" +
      (item.excerpt || item.short_description
        ? '<div class="ta-drw-card"><div class="ta-drw-card-title">Summary</div><p class="ta-drw-text">' + escHtml(item.excerpt || item.short_description) + "</p></div>"
        : "") +
      (plainContent
        ? '<div class="ta-drw-card"><div class="ta-drw-card-title">Article Content</div><p class="ta-drw-text">' + escHtml(plainContent.slice(0, 1800)) + (plainContent.length > 1800 ? "..." : "") + "</p></div>"
        : "") +
      (tags.length
        ? '<div class="ta-drw-card"><div class="ta-drw-card-title">Tags</div><div class="ta-drw-pills">' +
          tags.map(function (t) { return '<span class="ta-drw-pill">' + escHtml(t) + "</span>"; }).join("") +
          "</div></div>"
        : "") +
      (gallery.length
        ? '<div class="ta-drw-card"><div class="ta-drw-card-title">Post Images (' + gallery.length + ')</div><div class="ta-drw-gallery">' +
          gallery.map(function (g) { return '<a href="' + escHtml(g) + '" target="_blank" rel="noopener"><img src="' + escHtml(g) + '" alt="Blog image" /></a>'; }).join("") +
          "</div></div>"
        : "") +
      "</div>" +
      '<div class="ta-drw-foot">' +
      '  <button type="button" class="ta-drw-btn" data-drw-close>Close</button>' +
      '  <a href="/blog/' + escHtml(slug) + '" target="_blank" rel="noopener noreferrer" class="ta-drw-btn ta-drw-btn--primary">View Live Post &rarr;</a>' +
      "</div>";

    openDrawer(html);
  }

  function findRowIndex(tr) {
    var tbody = tr.parentElement;
    if (!tbody) return -1;
    var allRows = Array.prototype.slice.call(tbody.querySelectorAll("tr"));
    return allRows.indexOf(tr);
  }

  function matchItemFromRow(kind, tr) {
    var list = cache[kind] || [];
    var rowText = (tr.textContent || "").toLowerCase();
    var cells = tr.querySelectorAll("td");

    if (kind === "portfolio") {
      var titleTd = cells[3] || cells[2];
      var clone = titleTd ? titleTd.cloneNode(true) : null;
      if (clone) {
        var b = clone.querySelector(".ta-admin-pt-badge");
        if (b) b.remove();
      }
      var titleText = clone ? (clone.textContent || "").trim().toLowerCase() : "";
      var byTitle = list.find(function (p) { return String(p.title || "").trim().toLowerCase() === titleText; });
      if (byTitle) return byTitle;
    }

    if (kind === "enquiries") {
      var byEmailOrName = list.find(function (it) {
        var em = String(it.email || "").trim().toLowerCase();
        var nm = String(it.name || it.full_name || "").trim().toLowerCase();
        return (em && rowText.indexOf(em) !== -1) || (nm && rowText.indexOf(nm) !== -1);
      });
      if (byEmailOrName) return byEmailOrName;
    }

    if (kind === "blog") {
      var byBlogTitle = list.find(function (it) {
        var t = String(it.title || "").trim().toLowerCase();
        return t && rowText.indexOf(t) !== -1;
      });
      if (byBlogTitle) return byBlogTitle;
    }

    var idx = findRowIndex(tr);
    return idx >= 0 && idx < list.length ? list[idx] : null;
  }

  function ensureDataAndOpen(kind, tr) {
    var list = cache[kind] || [];
    if (list.length > 0) {
      var item = matchItemFromRow(kind, tr);
      if (item) {
        if (kind === "portfolio") renderPortfolioDrawer(item);
        if (kind === "enquiries") renderEnquiryDrawer(item);
        if (kind === "blog") renderBlogDrawer(item);
        return;
      }
    }
    var endpoint =
      kind === "portfolio"
        ? "/api/portfolio/all"
        : kind === "enquiries"
          ? "/api/admin/enquiries"
          : "/api/blog/posts/all";

    origFetch(endpoint, { headers: getAuthHeaders(), credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (data) {
        var arr = Array.isArray(data) ? data : (data && (data.items || data.posts)) || [];
        cache[kind] = arr;
        var found = matchItemFromRow(kind, tr);
        if (found) {
          if (kind === "portfolio") renderPortfolioDrawer(found);
          if (kind === "enquiries") renderEnquiryDrawer(found);
          if (kind === "blog") renderBlogDrawer(found);
        }
      })
      .catch(function () {});
  }

  document.addEventListener("click", function (e) {
    var kind = getPageKind();
    if (!kind) return;
    var target = e.target;
    if (!target || !target.closest) return;
    // Ignore clicks on buttons, links, inputs, selects, or drag handles
    if (target.closest("button, a, input, select, textarea, [role='button'], [data-rbd-drag-handle-draggable-id], svg")) {
      // Allow clicking text/td; only skip svg if inside a button/link (handled above) or grip handle
      if (target.closest("button, a, input, select, textarea, [role='button'], [data-rbd-drag-handle-draggable-id]")) {
        return;
      }
    }
    var tr = target.closest("table tbody tr");
    if (!tr) return;
    ensureDataAndOpen(kind, tr);
  });

  function isDashboardOverview() {
    var p = window.location.pathname.toLowerCase();
    var q = window.location.search || "";
    return /^\/admin\/dashboard\/?$/.test(p) && q.indexOf("tab=") === -1;
  }

  var dashMounted = false;
  function cleanupDashboardExtras() {
    var h = document.getElementById("ta-dash-hero");
    if (h) h.remove();
    var w = document.getElementById("ta-dash-widgets");
    if (w) w.remove();
    dashMounted = false;
  }

  function enhanceDashboardOverview() {
    if (!isDashboardOverview()) {
      if (dashMounted) cleanupDashboardExtras();
      return;
    }
    var main = document.querySelector("main") || document.querySelector("div.flex-1");
    if (!main) return;
    var heading = Array.prototype.slice
      .call(main.querySelectorAll("h1, h2"))
      .find(function (el) {
        return /overview/i.test(el.textContent || "");
      });
    if (!heading) return;

    if (document.getElementById("ta-dash-widgets")) return;
    dashMounted = true;

    var headerRow = heading.parentElement;
    if (headerRow && !document.getElementById("ta-dash-hero")) {
      var hero = document.createElement("div");
      hero.id = "ta-dash-hero";
      hero.innerHTML =
        '<div>' +
        '  <div id="ta-dash-hero-eyebrow">TechnoAdviser Control Center</div>' +
        '  <h2>Welcome to Admin Dashboard</h2>' +
        '  <p>Manage website &amp; mobile portfolios, customer enquiries, products, and blog content in one place.</p>' +
        '</div>' +
        '<div class="ta-dash-actions">' +
        '  <a href="/admin/portfolio/new" class="ta-dash-act-btn ta-dash-act-btn--primary">+ Add Project</a>' +
        '  <a href="/admin/enquiries" class="ta-dash-act-btn ta-dash-act-btn--ghost">Enquiries</a>' +
        '  <a href="/" target="_blank" rel="noopener noreferrer" class="ta-dash-act-btn ta-dash-act-btn--ghost">View Website &rarr;</a>' +
        '</div>';
      headerRow.parentElement.insertBefore(hero, headerRow);
    }

    var widgets = document.createElement("div");
    widgets.id = "ta-dash-widgets";
    widgets.innerHTML =
      '<div class="ta-dash-panel">' +
      '  <div class="ta-dash-panel-head">' +
      '    <h3 class="ta-dash-panel-title">Recent Enquiries</h3>' +
      '    <a href="/admin/enquiries" class="ta-dash-panel-link">View All &rarr;</a>' +
      '  </div>' +
      '  <div id="ta-dash-enq-body" class="ta-dash-enq-list"><div style="font-size:13px;color:#64748b;">Loading latest enquiries...</div></div>' +
      '</div>' +
      '<div class="ta-dash-panel">' +
      '  <div class="ta-dash-panel-head">' +
      '    <h3 class="ta-dash-panel-title">Portfolio &amp; Quick Access</h3>' +
      '    <a href="/admin/portfolio" class="ta-dash-panel-link">Manage &rarr;</a>' +
      '  </div>' +
      '  <div id="ta-dash-port-stats" style="display:flex;flex-direction:column;gap:12px;"><div style="font-size:13px;color:#64748b;">Loading portfolio breakdown...</div></div>' +
      '  <div class="ta-dash-shortcuts">' +
      '    <a href="/admin/portfolio" class="ta-dash-shortcut"><span>Portfolio</span><span>&rarr;</span></a>' +
      '    <a href="/admin/blog/posts" class="ta-dash-shortcut"><span>Blog Posts</span><span>&rarr;</span></a>' +
      '    <a href="/admin/dashboard?tab=products" class="ta-dash-shortcut"><span>Products</span><span>&rarr;</span></a>' +
      '    <a href="/admin/dashboard?tab=team-gallery" class="ta-dash-shortcut"><span>Team Gallery</span><span>&rarr;</span></a>' +
      '  </div>' +
      '</div>';

    var contentContainer = headerRow ? headerRow.parentElement : main;
    contentContainer.appendChild(widgets);

    var hdrs = getAuthHeaders();
    origFetch("/api/admin/enquiries", { headers: hdrs, credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (data) {
        var list = Array.isArray(data) ? data : (data && data.items) || [];
        cache.enquiries = list;
        var box = document.getElementById("ta-dash-enq-body");
        if (!box) return;
        if (!list.length) {
          box.innerHTML = '<div style="font-size:13px;color:#64748b;padding:12px 0;">No enquiries received yet.</div>';
          return;
        }
        box.innerHTML = list
          .slice(0, 5)
          .map(function (it, idx) {
            var nm = it.name || it.full_name || "Visitor";
            var init = String(nm).trim().charAt(0).toUpperCase() || "E";
            var sub = it.service || it.subject || it.email || "General Enquiry";
            var st = String(it.status || "new").toUpperCase();
            return (
              '<div class="ta-dash-enq-item" data-dash-enq-idx="' + idx + '">' +
              '  <div style="display:flex;align-items:center;gap:12px;min-width:0;">' +
              '    <span class="ta-dash-avatar">' + escHtml(init) + '</span>' +
              '    <div style="min-width:0;">' +
              '      <div style="font-size:13.5px;font-weight:600;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escHtml(nm) + '</div>' +
              '      <div style="font-size:12px;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escHtml(sub) + '</div>' +
              '    </div>' +
              '  </div>' +
              '  <span style="font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;background:#fff7ed;color:#ea580c;border:1px solid #fed7aa;flex-shrink:0;">' + escHtml(st) + '</span>' +
              '</div>'
            );
          })
          .join("");
        box.querySelectorAll("[data-dash-enq-idx]").forEach(function (el) {
          el.addEventListener("click", function () {
            var i = Number(el.getAttribute("data-dash-enq-idx"));
            if (cache.enquiries[i]) renderEnquiryDrawer(cache.enquiries[i]);
          });
        });
      })
      .catch(function () {});

    origFetch("/api/portfolio/all", { headers: hdrs, credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (list) {
        if (!Array.isArray(list)) return;
        cache.portfolio = list;
        var total = list.length || 1;
        var mobileCount = list.filter(function (p) { return String(p.project_type || "").toLowerCase() === "mobile_app"; }).length;
        var webCount = list.length - mobileCount;
        var pubCount = list.filter(function (p) { return p.status === "published"; }).length;
        var webPct = Math.round((webCount / total) * 100);
        var mobPct = Math.round((mobileCount / total) * 100);
        var statsEl = document.getElementById("ta-dash-port-stats");
        if (!statsEl) return;
        statsEl.innerHTML =
          '<div>' +
          '  <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;color:#334155;"><span>Website Projects</span><span>' + webCount + ' (' + webPct + '%)</span></div>' +
          '  <div class="ta-dash-bar-track"><div class="ta-dash-bar-fill" style="width:' + webPct + '%;background:linear-gradient(90deg,#2563eb,#3b82f6);"></div></div>' +
          '</div>' +
          '<div>' +
          '  <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;color:#334155;"><span>Mobile Applications</span><span>' + mobileCount + ' (' + mobPct + '%)</span></div>' +
          '  <div class="ta-dash-bar-track"><div class="ta-dash-bar-fill" style="width:' + mobPct + '%;background:linear-gradient(90deg,#f97316,#ea580c);"></div></div>' +
          '</div>' +
          '<div style="font-size:12px;color:#64748b;">Published live: <strong style="color:#0f172a;">' + pubCount + '</strong> of ' + list.length + ' projects</div>';
      })
      .catch(function () {});
  }

  function syncEnhancedClass() {
    injectStyles();
    var p = window.location.pathname.toLowerCase();
    if (/^\/admin(\/|$)/.test(p) && !isLoginPage()) {
      document.body.classList.add("ta-admin-global");
    } else {
      document.body.classList.remove("ta-admin-global");
    }
    if (getPageKind()) {
      document.body.classList.add("ta-admin-enhanced");
    } else {
      document.body.classList.remove("ta-admin-enhanced");
      closeDrawer();
    }
    if (isLoginPage()) {
      document.body.classList.add("ta-login-enhanced");
    } else {
      document.body.classList.remove("ta-login-enhanced");
    }
    enhanceDashboardOverview();
  }

  var lastPath = window.location.pathname + window.location.search;
  setInterval(function () {
    var cur = window.location.pathname + window.location.search;
    if (cur !== lastPath) {
      lastPath = cur;
      syncEnhancedClass();
    } else if (isDashboardOverview() && !document.getElementById("ta-dash-widgets")) {
      enhanceDashboardOverview();
    }
  }, 250);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncEnhancedClass);
  } else {
    syncEnhancedClass();
  }
})();
