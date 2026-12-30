(function () {
  if (typeof window === "undefined") return;

  if (window.location.pathname === "/admin/customer-logos") {
    window.location.replace("/admin/dashboard?tab=customer-logos");
    return;
  }
  if (window.location.pathname === "/admin/review-videos") {
    window.location.replace("/admin/dashboard?tab=review-videos");
    return;
  }
  if (window.location.pathname === "/admin/team-gallery") {
    window.location.replace("/admin/dashboard?tab=team-gallery");
    return;
  }
  if (window.location.pathname === "/admin/products") {
    window.location.replace("/admin/dashboard?tab=products");
    return;
  }

  // Shim deprecated restcountries.com v3.1/name/ lookups in legacy admin bundle
  var COUNTRY_ISO_MAP = {
    "india": "in", "in": "in", "bharat": "in",
    "usa": "us", "us": "us", "united states": "us", "united states of america": "us", "america": "us",
    "uk": "gb", "gb": "gb", "united kingdom": "gb", "great britain": "gb", "england": "gb",
    "uae": "ae", "ae": "ae", "united arab emirates": "ae", "dubai": "ae",
    "australia": "au", "au": "au",
    "canada": "ca", "ca": "ca",
    "germany": "de", "de": "de", "deutschland": "de",
    "france": "fr", "fr": "fr",
    "spain": "es", "es": "es",
    "italy": "it", "it": "it",
    "netherlands": "nl", "nl": "nl", "holland": "nl",
    "norway": "no", "no": "no",
    "sweden": "se", "se": "se",
    "switzerland": "ch", "ch": "ch",
    "brazil": "br", "br": "br",
    "oman": "om", "om": "om",
    "moldova": "md", "md": "md",
    "morocco": "ma", "ma": "ma",
    "singapore": "sg", "sg": "sg",
    "japan": "jp", "jp": "jp",
    "china": "cn", "cn": "cn",
    "south korea": "kr", "kr": "kr", "korea": "kr",
    "saudi arabia": "sa", "sa": "sa",
    "qatar": "qa", "qa": "qa",
    "kuwait": "kw", "kw": "kw",
    "bahrain": "bh", "bh": "bh",
    "new zealand": "nz", "nz": "nz",
    "south africa": "za", "za": "za",
    "indonesia": "id", "id": "id",
    "malaysia": "my", "my": "my",
    "thailand": "th", "th": "th",
    "vietnam": "vn", "vn": "vn",
    "philippines": "ph", "ph": "ph",
    "bangladesh": "bd", "bd": "bd",
    "sri lanka": "lk", "lk": "lk",
    "nepal": "np", "np": "np",
    "pakistan": "pk", "pk": "pk",
    "ireland": "ie", "ie": "ie",
    "poland": "pl", "pl": "pl",
    "portugal": "pt", "pt": "pt",
    "mexico": "mx", "mx": "mx",
    "russia": "ru", "ru": "ru",
    "turkey": "tr", "tr": "tr",
    "israel": "il", "il": "il",
    "egypt": "eg", "eg": "eg",
    "nigeria": "ng", "ng": "ng",
    "kenya": "ke", "ke": "ke",
    "congo": "cg", "cg": "cg", "republic of the congo": "cg", "congo republic": "cg",
    "dr congo": "cd", "drc": "cd", "cd": "cd", "democratic republic of the congo": "cd"
  };
  var ISO_FULL_NAME_MAP = {
    in: "India", us: "United States", gb: "United Kingdom", ae: "United Arab Emirates",
    au: "Australia", ca: "Canada", de: "Germany", fr: "France", es: "Spain",
    it: "Italy", nl: "Netherlands", no: "Norway", se: "Sweden", ch: "Switzerland",
    br: "Brazil", om: "Oman", md: "Moldova", ma: "Morocco", sg: "Singapore",
    jp: "Japan", cn: "China", kr: "South Korea", sa: "Saudi Arabia", qa: "Qatar",
    kw: "Kuwait", bh: "Bahrain", nz: "New Zealand", za: "South Africa", id: "Indonesia",
    my: "Malaysia", th: "Thailand", vn: "Vietnam", ph: "Philippines", bd: "Bangladesh",
    lk: "Sri Lanka", np: "Nepal", pk: "Pakistan", ie: "Ireland", pl: "Poland",
    pt: "Portugal", mx: "Mexico", ru: "Russia", tr: "Turkey", il: "Israel",
    eg: "Egypt", ng: "Nigeria", ke: "Kenya", cg: "Republic of the Congo", cd: "DR Congo"
  };
  var flagCodesCache = null;

  function resolveIsoAndFullName(rawCountry) {
    var q = String(rawCountry || "").trim().toLowerCase();
    if (!q) return { iso: null, fullName: "" };
    var code = COUNTRY_ISO_MAP[q];
    if (!code) {
      var keys = Object.keys(COUNTRY_ISO_MAP);
      for (var k = 0; k < keys.length; k++) {
        if (keys[k].indexOf(q) === 0) { code = COUNTRY_ISO_MAP[keys[k]]; break; }
      }
    }
    if (!code) {
      var keys2 = Object.keys(COUNTRY_ISO_MAP);
      for (var k2 = 0; k2 < keys2.length; k2++) {
        if (keys2[k2].indexOf(q) !== -1) { code = COUNTRY_ISO_MAP[keys2[k2]]; break; }
      }
    }
    if (code) {
      return { iso: code, fullName: ISO_FULL_NAME_MAP[code] || rawCountry.trim() };
    }
    return { iso: null, fullName: rawCountry.trim() };
  }

  if (typeof window.fetch === "function" && !window.__taRestCountriesShimmed) {
    window.__taRestCountriesShimmed = true;
    var origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
      var urlStr = typeof input === "string" ? input : (input && input.url ? input.url : "");

      // Expand partial country input (e.g. "in" -> "India", "congo" -> "Republic of the Congo") when saving portfolio
      if (
        /\/api\/admin\/portfolio(\/|$)/i.test(urlStr) &&
        init &&
        typeof init.body === "string" &&
        /^(POST|PUT|PATCH)$/i.test(String(init.method || "GET"))
      ) {
        try {
          var parsedBody = JSON.parse(init.body);
          if (parsedBody && typeof parsedBody.country === "string" && parsedBody.country.trim()) {
            var resolved = resolveIsoAndFullName(parsedBody.country);
            if (resolved.iso && resolved.fullName) {
              parsedBody.country = resolved.fullName;
              if (!parsedBody.country_flag) {
                parsedBody.country_flag = "https://flagcdn.com/w80/" + resolved.iso + ".png";
              }
              init = Object.assign({}, init, { body: JSON.stringify(parsedBody) });
            } else if (flagCodesCache) {
              var qLow = parsedBody.country.trim().toLowerCase();
              var fKeys = Object.keys(flagCodesCache);
              for (var fi = 0; fi < fKeys.length; fi++) {
                var fc = fKeys[fi];
                if (fc.length !== 2) continue;
                var fn = String(flagCodesCache[fc] || "");
                if (fn.toLowerCase() === qLow || fn.toLowerCase().indexOf(qLow) !== -1) {
                  parsedBody.country = fn;
                  if (!parsedBody.country_flag) {
                    parsedBody.country_flag = "https://flagcdn.com/w80/" + fc + ".png";
                  }
                  init = Object.assign({}, init, { body: JSON.stringify(parsedBody) });
                  break;
                }
              }
            }
          }
        } catch (e) {}
      }

      var m = urlStr.match(/^https?:\/\/restcountries\.com\/v3\.1\/name\/([^/?#]+)/i);
      if (m) {
        var q = decodeURIComponent(m[1]).trim().toLowerCase();
        var quick = resolveIsoAndFullName(q);
        var makeResp = function (iso) {
          if (!iso) {
            return new Response(JSON.stringify({ message: "Not Found" }), {
              status: 404,
              headers: { "Content-Type": "application/json" },
            });
          }
          return new Response(
            JSON.stringify([{ flags: { png: "https://flagcdn.com/w80/" + iso + ".png" } }]),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        };
        if (quick.iso) return Promise.resolve(makeResp(quick.iso));

        var loadCodes = flagCodesCache
          ? Promise.resolve(flagCodesCache)
          : origFetch("https://flagcdn.com/en/codes.json")
              .then(function (r) { return r.ok ? r.json() : {}; })
              .then(function (d) { flagCodesCache = d || {}; return flagCodesCache; })
              .catch(function () { return {}; });

        return loadCodes.then(function (codes) {
          var found = null;
          var entries = Object.keys(codes);
          for (var i = 0; i < entries.length; i++) {
            var cCode = entries[i];
            if (cCode.length !== 2) continue;
            var cName = String(codes[cCode] || "").toLowerCase();
            if (cName === q) { found = cCode; break; }
          }
          if (!found) {
            for (var j = 0; j < entries.length; j++) {
              var cCode2 = entries[j];
              if (cCode2.length !== 2) continue;
              var cName2 = String(codes[cCode2] || "").toLowerCase();
              if (cName2.indexOf(q) === 0 || cName2.indexOf(q) !== -1) { found = cCode2; break; }
            }
          }
          return makeResp(found);
        });
      }
      return origFetch(input, init);
    };
  }

  function getActiveCustomTab() {
    var tab = new URLSearchParams(window.location.search).get("tab");
    if (tab === "customer-logos" || tab === "review-videos" || tab === "team-gallery" || tab === "products") return tab;
    return "";
  }

  function findJwtInStorage(storage) {
    if (!storage) return "";
    try {
      for (var i = 0; i < storage.length; i++) {
        var k = storage.key(i);
        var v = storage.getItem(k);
        if (!v) continue;
        if (v.indexOf("eyJ") === 0 && v.split(".").length === 3) return v;
        if (v.charAt(0) === "{") {
          try {
            var obj = JSON.parse(v);
            var cand = obj && (obj.token || obj.access || obj.jwt || obj.accessToken);
            if (typeof cand === "string" && cand.indexOf("eyJ") === 0) return cand;
          } catch (_e) {}
        }
      }
    } catch (_e) {}
    return "";
  }

  function getAuthHeaders() {
    var token =
      findJwtInStorage(window.localStorage) || findJwtInStorage(window.sessionStorage);
    return token ? { Authorization: "Bearer " + token } : {};
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openAdminModal(opts) {
    var old = document.getElementById("ta-admin-modal-overlay");
    if (old) old.remove();

    var overlay = document.createElement("div");
    overlay.id = "ta-admin-modal-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.58);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Inter,Poppins,sans-serif;";

    var card = document.createElement("div");
    card.style.cssText =
      "width:100%;max-width:680px;max-height:90vh;overflow-y:auto;background:#ffffff;border-radius:20px;border:1px solid #e2e8f0;box-shadow:0 32px 80px -16px rgba(15,23,42,0.38);transform:scale(0.95);opacity:0;transition:transform 0.24s cubic-bezier(0.22,1,0.36,1),opacity 0.22s ease;";

    card.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 24px;border-bottom:1px solid #e2e8f0;background:linear-gradient(135deg,#fffaf5,#ffffff);position:sticky;top:0;z-index:2;">' +
        '<div>' +
          '<h2 style="margin:0;font-size:18px;font-weight:800;color:#0f172a;">' + escapeHtml(opts.title || "") + '</h2>' +
          (opts.subtitle ? '<p style="margin:3px 0 0;font-size:12.5px;color:#64748b;">' + escapeHtml(opts.subtitle) + '</p>' : '') +
        '</div>' +
        '<button type="button" id="ta-admin-modal-close" aria-label="Close popup" style="width:34px;height:34px;border-radius:999px;border:1px solid #e2e8f0;background:#fff;color:#475569;font-size:18px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;">&times;</button>' +
      '</div>' +
      '<div id="ta-admin-modal-body" style="padding:22px 24px;">' + (opts.bodyHtml || "") + '</div>';

    overlay.appendChild(card);
    document.body.appendChild(overlay);
    requestAnimationFrame(function () {
      card.style.transform = "scale(1)";
      card.style.opacity = "1";
    });

    function closeModal() {
      document.removeEventListener("keydown", onEsc);
      overlay.remove();
    }
    function onEsc(e) {
      if (e.key === "Escape") closeModal();
    }
    document.addEventListener("keydown", onEsc);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay || (e.target && e.target.id === "ta-admin-modal-close")) {
        closeModal();
      }
    });

    if (typeof opts.onMount === "function") {
      opts.onMount(card, closeModal);
    }
  }

  function getMainContainer() {
    return (
      document.querySelector("main") ||
      document.querySelector('[class*="flex-1"][class*="overflow"]') ||
      document.querySelector("#root > div > div:last-child")
    );
  }

  function hideCustomPage() {
    var page = document.getElementById("ta-admin-cust-page");
    if (page) page.remove();
    var vpage = document.getElementById("ta-admin-video-page");
    if (vpage) vpage.remove();
    var gpage = document.getElementById("ta-admin-gallery-page");
    if (gpage) gpage.remove();
    var ppage = document.getElementById("ta-admin-prod-page");
    if (ppage) ppage.remove();
    var main = getMainContainer();
    if (main) {
      Array.prototype.forEach.call(main.children, function (ch) {
        if (ch.dataset && ch.dataset.taHiddenByCust === "1") {
          ch.style.display = ch.dataset.taPrevDisplay || "";
          delete ch.dataset.taHiddenByCust;
          delete ch.dataset.taPrevDisplay;
        }
      });
    }
    ["ta-admin-cust-nav", "ta-admin-video-nav", "ta-admin-gallery-nav", "ta-admin-prod-nav"].forEach(function (id) {
      var nb = document.getElementById(id);
      if (nb) {
        nb.style.background = "";
        nb.style.color = "";
        nb.style.boxShadow = "";
      }
    });
    var sidebarItems = document.querySelectorAll("aside a, nav a, aside button, nav button");
    Array.prototype.forEach.call(sidebarItems, function (el) {
      if (el.dataset && el.dataset.taPrevStyle !== undefined) {
        el.style.cssText = el.dataset.taPrevStyle;
        delete el.dataset.taPrevStyle;
      }
    });
  }

  function activateCustomNav(activeId) {
    var sidebarItems = document.querySelectorAll("aside a, nav a, aside button, nav button");
    Array.prototype.forEach.call(sidebarItems, function (el) {
      if (el.id !== "ta-admin-cust-nav" && el.id !== "ta-admin-video-nav" && el.id !== "ta-admin-gallery-nav" && el.id !== "ta-admin-prod-nav" && /bg-orange|from-orange|bg-\[#f|text-white/i.test(el.className)) {
        if (el.dataset.taPrevStyle === undefined) {
          el.dataset.taPrevStyle = el.style.cssText || "";
        }
        el.style.background = "transparent";
        el.style.backgroundImage = "none";
        el.style.color = "#475569";
        el.style.boxShadow = "none";
      }
    });
    ["ta-admin-cust-nav", "ta-admin-video-nav", "ta-admin-gallery-nav", "ta-admin-prod-nav"].forEach(function (id) {
      var nb = document.getElementById(id);
      if (!nb) return;
      if (id === activeId) {
        nb.style.background = "linear-gradient(135deg,#f97316,#fb923c)";
        nb.style.color = "#ffffff";
        nb.style.boxShadow = "0 8px 18px -6px rgba(249,115,22,0.45)";
      } else {
        nb.style.background = "";
        nb.style.color = "";
        nb.style.boxShadow = "";
      }
    });
  }

  function renderFullPage() {
    var main = getMainContainer();
    if (!main) return;

    // Hide existing React main children cleanly without unmounting React
    Array.prototype.forEach.call(main.children, function (ch) {
      if (ch.id !== "ta-admin-cust-page" && ch.id !== "ta-admin-video-page" && ch.dataset.taHiddenByCust !== "1") {
        ch.dataset.taPrevDisplay = ch.style.display || "";
        ch.dataset.taHiddenByCust = "1";
        ch.style.display = "none";
      }
    });
    var oldVid = document.getElementById("ta-admin-video-page");
    if (oldVid) oldVid.remove();
    activateCustomNav("ta-admin-cust-nav");

    var existing = document.getElementById("ta-admin-cust-page");
    if (existing) existing.remove();

    var page = document.createElement("div");
    page.id = "ta-admin-cust-page";
    page.style.cssText =
      "padding:24px 32px 40px;width:100%;max-width:none;margin:0;box-sizing:border-box;font-family:Inter,Poppins,sans-serif;";

    page.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-bottom:22px;">' +
      '<div>' +
      '<h1 style="margin:0;font-size:24px;font-weight:800;color:#0f172a;letter-spacing:-0.02em;">Customer Logos</h1>' +
      '<p style="margin:4px 0 0;font-size:13.5px;color:#64748b;">Add, reorder, or remove client logos showcased on the Home page (100% synced with MySQL).</p>' +
      "</div>" +
      '<div style="display:flex;align-items:center;gap:10px;">' +
      '<span id="ta-cust-count-badge" style="padding:6px 14px;border-radius:999px;background:#fff7ed;color:#ea580c;border:1px solid #fed7aa;font-size:12.5px;font-weight:700;">Loading...</span>' +
      '<button type="button" id="ta-cust-open-add" style="background:linear-gradient(135deg,#f97316,#fb923c);color:#fff;border:none;border-radius:10px;padding:9px 18px;font-weight:700;font-size:13px;cursor:pointer;box-shadow:0 6px 16px -4px rgba(249,115,22,0.4);">+ Add Logo</button>' +
      '<a href="/home" target="_blank" style="padding:8px 16px;border-radius:10px;background:#0f1b4d;color:#fff;font-size:13px;font-weight:600;text-decoration:none;">View on /home ↗</a>' +
      "</div>" +
      "</div>" +
      '<div id="ta-cust-status" style="margin-bottom:12px;font-size:13px;font-weight:600;"></div>' +
      '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:20px 22px;box-shadow:0 4px 16px -6px rgba(15,23,42,0.06);">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">' +
      '<div style="font-size:14px;font-weight:700;color:#0f172a;">Published Logos (Split Automatically Into 2 Alternating Lines)</div>' +
      '<div style="font-size:12px;color:#64748b;">Use arrows to adjust display order</div>' +
      "</div>" +
      '<div id="ta-cust-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px;"></div>' +
      "</div>";

    main.appendChild(page);

    var statusEl = document.getElementById("ta-cust-status");
    var gridEl = document.getElementById("ta-cust-grid");
    var countBadge = document.getElementById("ta-cust-count-badge");

    function setStatus(msg, isErr) {
      statusEl.textContent = msg || "";
      statusEl.style.color = isErr ? "#dc2626" : "#15803d";
    }

    function renderItems(items) {
      countBadge.textContent = items.length + " Active Logos";
      gridEl.innerHTML = "";
      if (!items.length) {
        gridEl.innerHTML =
          '<div style="grid-column:1/-1;padding:32px;text-align:center;color:#64748b;font-size:13.5px;">No customer logos yet. Add your first logo above.</div>';
        return;
      }

      items.forEach(function (item, idx) {
        var box = document.createElement("div");
        box.style.cssText =
          "border:1px solid #e2e8f0;border-radius:14px;padding:14px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:10px;background:#f8fafc;";
        box.innerHTML =
          '<div style="width:100%;display:flex;align-items:center;justify-content:space-between;font-size:11px;font-weight:700;color:#94a3b8;">' +
          "<span>#" + (idx + 1) + "</span>" +
          "<span>Group " + (idx < Math.ceil(items.length / 2) ? "1" : "2") + "</span>" +
          "</div>" +
          '<div style="width:100%;height:78px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;display:flex;align-items:center;justify-content:center;padding:8px;">' +
          '<img src="' + escapeHtml(item.logo) + '" alt="' + escapeHtml(item.name) + '" style="max-width:100%;max-height:62px;object-fit:contain;" />' +
          "</div>" +
          '<div style="font-size:13px;font-weight:700;color:#0f172a;text-align:center;">' + escapeHtml(item.name) + "</div>" +
          '<div style="display:flex;gap:6px;width:100%;justify-content:center;">' +
          '<button type="button" data-act="left" title="Move Left" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:5px 10px;cursor:pointer;font-size:12px;font-weight:700;">←</button>' +
          '<button type="button" data-act="right" title="Move Right" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:5px 10px;cursor:pointer;font-size:12px;font-weight:700;">→</button>' +
          '<button type="button" data-act="del" style="border:1px solid #fecaca;background:#fef2f2;color:#dc2626;border-radius:8px;padding:5px 12px;cursor:pointer;font-size:12px;font-weight:700;">Delete</button>' +
          "</div>";

        box.querySelector('[data-act="left"]').onclick = function () {
          if (idx === 0) return;
          var copy = items.slice();
          var moved = copy.splice(idx, 1)[0];
          copy.splice(idx - 1, 0, moved);
          saveOrder(copy);
        };
        box.querySelector('[data-act="right"]').onclick = function () {
          if (idx === items.length - 1) return;
          var copy = items.slice();
          var moved = copy.splice(idx, 1)[0];
          copy.splice(idx + 1, 0, moved);
          saveOrder(copy);
        };
        box.querySelector('[data-act="del"]').onclick = function () {
          if (!window.confirm('Remove "' + item.name + '" from customer logos?')) return;
          fetch("/api/settings/customer-logos/" + idx, {
            method: "DELETE",
            headers: getAuthHeaders(),
            credentials: "include",
          })
            .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
            .then(function (res) {
              if (!res.ok) throw new Error(res.d.message || "Delete failed");
              setStatus('Removed "' + item.name + '" from database.', false);
              renderItems(res.d.items || []);
            })
            .catch(function (err) {
              setStatus(err.message, true);
            });
        };

        gridEl.appendChild(box);
      });
    }

    function saveOrder(nextItems) {
      var headers = Object.assign({ "Content-Type": "application/json" }, getAuthHeaders());
      fetch("/api/settings/customer-logos", {
        method: "PUT",
        headers: headers,
        credentials: "include",
        body: JSON.stringify({ items: nextItems }),
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.d.message || "Reorder failed");
          setStatus("Logo order updated in database.", false);
          renderItems(res.d.items || nextItems);
        })
        .catch(function (err) {
          setStatus(err.message, true);
        });
    }

    function loadLogos() {
      fetch("/api/settings/customer-logos", { credentials: "include" })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          renderItems(data.items || []);
        })
        .catch(function () {
          setStatus("Failed to load customer logos.", true);
        });
    }

    document.getElementById("ta-cust-open-add").onclick = function () {
      openAdminModal({
        title: "Add New Customer Logo",
        subtitle: "Upload a client logo file or paste an image URL.",
        bodyHtml:
          '<form id="ta-cust-form" style="display:grid;gap:14px;">' +
            '<div><label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">CLIENT / BRAND NAME *</label>' +
            '<input id="ta-cust-name" type="text" placeholder="e.g. Acme Corp" required style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13.5px;box-sizing:border-box;" /></div>' +
            '<div><label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">UPLOAD LOGO FILE</label>' +
            '<label style="display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;border-radius:10px;border:1.5px dashed #f97316;background:#fff7ed;color:#ea580c;font-size:13px;font-weight:700;cursor:pointer;">' +
            '<span id="ta-cust-file-label">Choose Logo Image</span>' +
            '<input id="ta-cust-file" type="file" accept="image/*" style="display:none;" /></label></div>' +
            '<div><label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">OR PASTE LOGO URL</label>' +
            '<input id="ta-cust-url" type="text" placeholder="https://..." style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13.5px;box-sizing:border-box;" /></div>' +
            '<div id="ta-cust-m-err" style="font-size:13px;font-weight:600;color:#dc2626;"></div>' +
            '<div style="display:flex;justify-content:flex-end;gap:10px;">' +
              '<button type="button" id="ta-cust-m-cancel" style="padding:10px 18px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:700;cursor:pointer;">Cancel</button>' +
              '<button type="submit" style="padding:10px 22px;border-radius:10px;border:none;background:linear-gradient(135deg,#f97316,#fb923c);color:#fff;font-weight:700;cursor:pointer;">+ Add Logo</button>' +
            '</div>' +
          '</form>',
        onMount: function (card, closeModal) {
          var fi = card.querySelector("#ta-cust-file");
          var fl = card.querySelector("#ta-cust-file-label");
          var ui = card.querySelector("#ta-cust-url");
          var errEl = card.querySelector("#ta-cust-m-err");
          card.querySelector("#ta-cust-m-cancel").onclick = closeModal;
          fi.onchange = function () {
            var f = fi.files && fi.files[0];
            fl.textContent = f ? f.name : "Choose Logo Image";
            ui.disabled = !!f;
          };
          card.querySelector("#ta-cust-form").onsubmit = function (e) {
            e.preventDefault();
            var nameVal = card.querySelector("#ta-cust-name").value.trim();
            var urlVal = ui.value.trim();
            var f = fi.files && fi.files[0];
            if (!nameVal) { errEl.textContent = "Please enter a client / brand name."; return; }
            if (!f && !urlVal) { errEl.textContent = "Please upload a logo image or paste a URL."; return; }
            var fd = new FormData();
            fd.append("name", nameVal);
            if (f) fd.append("image", f);
            else fd.append("logo", urlVal);
            errEl.style.color = "#0f172a";
            errEl.textContent = "Saving logo...";
            fetch("/api/settings/customer-logos", {
              method: "POST",
              headers: getAuthHeaders(),
              credentials: "include",
              body: fd,
            })
              .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
              .then(function (res) {
                if (!res.ok) throw new Error(res.d.message || "Save failed");
                closeModal();
                setStatus('"' + nameVal + '" added and synced to database!', false);
                renderItems(res.d.items || []);
              })
              .catch(function (err) {
                errEl.style.color = "#dc2626";
                errEl.textContent = err.message;
              });
          };
        },
      });
    };

    loadLogos();
  }

  function renderVideosPage() {
    var main = getMainContainer();
    if (!main) return;

    Array.prototype.forEach.call(main.children, function (ch) {
      if (ch.id !== "ta-admin-cust-page" && ch.id !== "ta-admin-video-page" && ch.dataset.taHiddenByCust !== "1") {
        ch.dataset.taPrevDisplay = ch.style.display || "";
        ch.dataset.taHiddenByCust = "1";
        ch.style.display = "none";
      }
    });
    var oldCust = document.getElementById("ta-admin-cust-page");
    if (oldCust) oldCust.remove();
    activateCustomNav("ta-admin-video-nav");

    var existing = document.getElementById("ta-admin-video-page");
    if (existing) existing.remove();

    var page = document.createElement("div");
    page.id = "ta-admin-video-page";
    page.style.cssText =
      "padding:24px 32px 40px;width:100%;max-width:none;margin:0;box-sizing:border-box;font-family:Inter,Poppins,sans-serif;";

    page.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-bottom:22px;">' +
      '<div>' +
      '<h1 style="margin:0;font-size:24px;font-weight:800;color:#0f172a;letter-spacing:-0.02em;">Review Videos</h1>' +
      '<p style="margin:4px 0 0;font-size:13.5px;color:#64748b;">Upload client review videos (.mp4 / .webm / .mov) for the /home video slider (100% synced with MySQL).</p>' +
      "</div>" +
      '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '<span id="ta-vid-count-badge" style="padding:6px 14px;border-radius:999px;background:#fff7ed;color:#ea580c;border:1px solid #fed7aa;font-size:12.5px;font-weight:700;">Loading...</span>' +
      '<a href="/home" target="_blank" style="padding:8px 16px;border-radius:10px;background:#0f1b4d;color:#fff;font-size:13px;font-weight:600;text-decoration:none;">View on /home ↗</a>' +
      '<button id="ta-vid-open-add" type="button" style="background:linear-gradient(135deg,#f97316,#fb923c);color:#fff;border:none;border-radius:10px;padding:9px 18px;font-weight:700;font-size:13.5px;cursor:pointer;box-shadow:0 6px 16px -4px rgba(249,115,22,0.4);">+ Add Video</button>' +
      "</div>" +
      "</div>" +
      '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:20px 22px;box-shadow:0 4px 16px -6px rgba(15,23,42,0.06);">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;">' +
      '<div style="font-size:14px;font-weight:700;color:#0f172a;">Published Review Videos</div>' +
      '<div id="ta-vid-status" style="font-size:13px;font-weight:600;"></div>' +
      "</div>" +
      '<div id="ta-vid-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;"></div>' +
      "</div>";

    main.appendChild(page);

    var statusEl = document.getElementById("ta-vid-status");
    var gridEl = document.getElementById("ta-vid-grid");
    var countBadge = document.getElementById("ta-vid-count-badge");

    function setStatus(msg, isErr) {
      statusEl.textContent = msg || "";
      statusEl.style.color = isErr ? "#dc2626" : "#15803d";
    }

    function renderVideos(items) {
      countBadge.textContent = items.length + " Videos";
      gridEl.innerHTML = "";
      items.forEach(function (item, idx) {
        var box = document.createElement("div");
        box.style.cssText =
          "border:1px solid #e2e8f0;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;background:#f8fafc;";
        var mediaHtml = item.videoUrl
          ? '<video src="' + escapeHtml(item.videoUrl) + '" poster="' + escapeHtml(item.poster) + '" controls style="width:100%;height:135px;border-radius:10px;object-fit:cover;background:#0f1b4d;"></video>'
          : '<img src="' + escapeHtml(item.poster) + '" alt="' + escapeHtml(item.clientName) + '" style="width:100%;height:135px;border-radius:10px;object-fit:cover;" />';
        box.innerHTML =
          mediaHtml +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
          '<div style="min-width:0;"><div style="font-size:13.5px;font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(item.clientName) + "</div>" +
          '<div style="font-size:11.5px;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(item.role) + " · " + escapeHtml(item.duration || "01:00") + "</div></div>" +
          '<div style="display:flex;gap:5px;flex-shrink:0;">' +
          (idx > 0 ? '<button type="button" data-act="left" title="Move left" style="border:1px solid #e2e8f0;background:#fff;border-radius:7px;padding:4px 8px;cursor:pointer;font-size:12px;">←</button>' : "") +
          (idx < items.length - 1 ? '<button type="button" data-act="right" title="Move right" style="border:1px solid #e2e8f0;background:#fff;border-radius:7px;padding:4px 8px;cursor:pointer;font-size:12px;">→</button>' : "") +
          '<button type="button" data-act="del" style="border:1px solid #fecaca;background:#fef2f2;color:#dc2626;border-radius:8px;padding:5px 10px;cursor:pointer;font-size:12px;font-weight:700;">Delete</button>' +
          "</div>" +
          "</div>";

        function saveVideoOrder(newItems) {
          fetch("/api/settings/review-videos", {
            method: "PUT",
            headers: Object.assign({ "Content-Type": "application/json" }, getAuthHeaders()),
            credentials: "include",
            body: JSON.stringify({ items: newItems }),
          })
            .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
            .then(function (res) {
              if (!res.ok) throw new Error(res.d.message || "Reorder failed");
              setStatus("Video order updated!", false);
              renderVideos(res.d.items || newItems);
            })
            .catch(function (err) { setStatus(err.message, true); });
        }

        var lbtn = box.querySelector('[data-act="left"]');
        var rbtn = box.querySelector('[data-act="right"]');
        if (lbtn) {
          lbtn.onclick = function () {
            var copy = items.slice();
            var tmp = copy[idx - 1]; copy[idx - 1] = copy[idx]; copy[idx] = tmp;
            saveVideoOrder(copy);
          };
        }
        if (rbtn) {
          rbtn.onclick = function () {
            var copy = items.slice();
            var tmp = copy[idx + 1]; copy[idx + 1] = copy[idx]; copy[idx] = tmp;
            saveVideoOrder(copy);
          };
        }

        box.querySelector('[data-act="del"]').onclick = function () {
          if (!window.confirm('Delete video review by "' + item.clientName + '"?')) return;
          fetch("/api/settings/review-videos/" + idx, {
            method: "DELETE",
            headers: getAuthHeaders(),
            credentials: "include",
          })
            .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
            .then(function (res) {
              if (!res.ok) throw new Error(res.d.message || "Delete failed");
              setStatus("Video deleted from database.", false);
              renderVideos(res.d.items || []);
            })
            .catch(function (err) { setStatus(err.message, true); });
        };

        gridEl.appendChild(box);
      });
    }

    fetch("/api/settings/review-videos", { credentials: "include" })
      .then(function (r) { return r.json(); })
      .then(function (data) { renderVideos(data.items || []); })
      .catch(function () { setStatus("Failed to load review videos.", true); });

    document.getElementById("ta-vid-open-add").onclick = function () {
      openAdminModal({
        title: "Add Client Review Video",
        subtitle: "Upload an .mp4 / .webm / .mov review video or paste a direct video URL.",
        bodyHtml:
          '<form id="ta-vid-form" style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">' +
            '<div>' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">CLIENT NAME *</label>' +
              '<input id="ta-vid-name" type="text" placeholder="e.g. Rahul Mehta" required style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13.5px;box-sizing:border-box;outline:none;" />' +
            '</div>' +
            '<div>' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">ROLE / COMPANY</label>' +
              '<input id="ta-vid-role" type="text" placeholder="e.g. CEO, Tech Corp" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13.5px;box-sizing:border-box;outline:none;" />' +
            '</div>' +
            '<div>' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">DURATION</label>' +
              '<input id="ta-vid-dur" type="text" placeholder="e.g. 01:24" value="01:15" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13.5px;box-sizing:border-box;outline:none;" />' +
            '</div>' +
            '<div>' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">OR PASTE VIDEO URL (.mp4)</label>' +
              '<input id="ta-vid-url" type="text" placeholder="https://.../review.mp4" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13.5px;box-sizing:border-box;outline:none;" />' +
            '</div>' +
            '<div>' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">UPLOAD VIDEO FILE</label>' +
              '<label style="display:flex;align-items:center;justify-content:center;gap:8px;padding:10px 14px;border-radius:10px;border:1.5px dashed #f97316;background:#fff7ed;color:#ea580c;font-size:13px;font-weight:700;cursor:pointer;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;">' +
                '<span id="ta-vid-file-label">Choose Video (.mp4 / .webm)</span>' +
                '<input id="ta-vid-file" type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v" style="display:none;" />' +
              '</label>' +
            '</div>' +
            '<div>' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">POSTER THUMBNAIL (OPTIONAL)</label>' +
              '<label style="display:flex;align-items:center;justify-content:center;gap:8px;padding:10px 14px;border-radius:10px;border:1.5px dashed #94a3b8;background:#f8fafc;color:#334155;font-size:13px;font-weight:600;cursor:pointer;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;">' +
                '<span id="ta-vid-poster-label">Choose Poster Image</span>' +
                '<input id="ta-vid-poster" type="file" accept="image/*" style="display:none;" />' +
              '</label>' +
            '</div>' +
            '<div style="grid-column:1 / -1;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:6px;">' +
              '<span id="ta-vid-modal-status" style="font-size:13px;font-weight:600;"></span>' +
              '<div style="display:flex;gap:10px;">' +
                '<button type="button" data-ta-cancel style="padding:10px 18px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:600;font-size:13.5px;cursor:pointer;">Cancel</button>' +
                '<button type="submit" style="background:linear-gradient(135deg,#f97316,#fb923c);color:#fff;border:none;border-radius:10px;padding:10px 22px;font-weight:700;font-size:13.5px;cursor:pointer;box-shadow:0 6px 16px -4px rgba(249,115,22,0.4);">+ Add Video</button>' +
              '</div>' +
            '</div>' +
          '</form>',
        onMount: function (card, closeModal) {
          var vidInput = card.querySelector("#ta-vid-file");
          var vidLabel = card.querySelector("#ta-vid-file-label");
          var posterInput = card.querySelector("#ta-vid-poster");
          var posterLabel = card.querySelector("#ta-vid-poster-label");
          var urlInput = card.querySelector("#ta-vid-url");
          var modalStatus = card.querySelector("#ta-vid-modal-status");

          card.querySelector("[data-ta-cancel]").onclick = closeModal;

          vidInput.onchange = function () {
            var f = vidInput.files && vidInput.files[0];
            vidLabel.textContent = f ? f.name : "Choose Video (.mp4 / .webm)";
            urlInput.disabled = !!f;
          };
          posterInput.onchange = function () {
            var f = posterInput.files && posterInput.files[0];
            posterLabel.textContent = f ? f.name : "Choose Poster Image";
          };

          card.querySelector("#ta-vid-form").onsubmit = function (e) {
            e.preventDefault();
            var cname = card.querySelector("#ta-vid-name").value.trim();
            var roleVal = card.querySelector("#ta-vid-role").value.trim();
            var durVal = card.querySelector("#ta-vid-dur").value.trim() || "01:15";
            var urlVal = urlInput.value.trim();
            var vf = vidInput.files && vidInput.files[0];
            var pf = posterInput.files && posterInput.files[0];
            if (!cname) { modalStatus.style.color = "#dc2626"; modalStatus.textContent = "Please enter client name."; return; }
            if (!vf && !urlVal) { modalStatus.style.color = "#dc2626"; modalStatus.textContent = "Please upload a video file or paste a video URL."; return; }

            var fd = new FormData();
            fd.append("clientName", cname);
            fd.append("role", roleVal || "Verified Client");
            fd.append("duration", durVal);
            if (vf) fd.append("video", vf);
            else fd.append("videoUrl", urlVal);
            if (pf) fd.append("poster_file", pf);

            modalStatus.style.color = "#0f172a";
            modalStatus.textContent = "Uploading video to server...";
            fetch("/api/settings/review-videos", {
              method: "POST",
              headers: getAuthHeaders(),
              credentials: "include",
              body: fd,
            })
              .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
              .then(function (res) {
                if (!res.ok) throw new Error(res.d.message || "Upload failed");
                setStatus("Video uploaded and synced to database!", false);
                renderVideos(res.d.items || []);
                closeModal();
              })
              .catch(function (err) {
                modalStatus.style.color = "#dc2626";
                modalStatus.textContent = err.message;
              });
          };
        },
      });
    };
  }

  var GALLERY_CATS = [
    { key: "clientsMeetUp", label: "1. Clients Meet Up" },
    { key: "specialDay", label: "2. How We Celebrate A Special Day" },
    { key: "teamOuting", label: "3. Team Outing" },
  ];
  var activeGalleryCat = "clientsMeetUp";

  function renderGalleryPage() {
    var main = getMainContainer();
    if (!main) return;
    hideCustomPage();
    activateCustomNav("ta-admin-gallery-nav");

    Array.prototype.forEach.call(main.children, function (ch) {
      if (ch.id !== "ta-admin-gallery-page") {
        ch.dataset.taHiddenByCust = "1";
        ch.dataset.taPrevDisplay = ch.style.display || "";
        ch.style.display = "none";
      }
    });

    var wrap = document.createElement("div");
    wrap.id = "ta-admin-gallery-page";
    wrap.style.cssText = "padding: 24px 32px 40px; width: 100%; max-width: none; margin: 0; box-sizing: border-box; font-family: Inter, sans-serif;";
    wrap.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;">' +
        '<div>' +
          '<h1 style="font-size:26px;font-weight:800;color:#0f172a;margin:0;">Team Gallery</h1>' +
          '<p style="color:#64748b;margin:6px 0 0;font-size:14px;">Upload single or multiple photos to Clients Meet Up, Special Day, or Team Outing. Changes reflect immediately on /team-gallery.</p>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
          '<a href="/team-gallery" target="_blank" style="padding:10px 18px;border-radius:10px;background:#fff7ed;border:1px solid #fed7aa;color:#ea580c;font-weight:700;font-size:13px;text-decoration:none;">View Team Gallery &rarr;</a>' +
          '<button id="ta-gal-open-add" type="button" style="padding:10px 20px;border:none;border-radius:10px;background:linear-gradient(135deg,#f97316,#fb923c);color:#fff;font-weight:700;font-size:13.5px;cursor:pointer;box-shadow:0 6px 16px -4px rgba(249,115,22,0.4);">+ Upload Photo(s)</button>' +
        '</div>' +
      '</div>' +
      '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;padding:22px;box-shadow:0 10px 30px -18px rgba(15,23,42,0.12);">' +
        '<div id="ta-gal-tabs" style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px;"></div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;">' +
          '<div style="display:flex;align-items:center;gap:12px;">' +
            '<h2 id="ta-gal-list-title" style="font-size:17px;font-weight:800;color:#0f172a;margin:0;">Photos</h2>' +
            '<span id="ta-gal-status" style="font-size:13px;font-weight:600;"></span>' +
          '</div>' +
          '<span id="ta-gal-count" style="font-size:12px;font-weight:700;color:#ea580c;background:#fff7ed;padding:4px 12px;border-radius:999px;">0 photos</span>' +
        '</div>' +
        '<div id="ta-gal-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px;">Loading...</div>' +
      '</div>';

    main.appendChild(wrap);

    var galleryData = { clientsMeetUp: [], specialDay: [], teamOuting: [] };

    function renderTabs() {
      var tabsEl = document.getElementById("ta-gal-tabs");
      if (!tabsEl) return;
      tabsEl.innerHTML = "";
      GALLERY_CATS.forEach(function (cat) {
        var isAct = cat.key === activeGalleryCat;
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = cat.label;
        b.style.cssText = isAct
          ? "padding:9px 18px;border-radius:999px;border:none;background:linear-gradient(135deg,#f97316,#fb923c);color:#fff;font-weight:700;font-size:13px;cursor:pointer;box-shadow:0 8px 18px -6px rgba(249,115,22,0.45);"
          : "padding:9px 18px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-weight:600;font-size:13px;cursor:pointer;";
        b.onclick = function () {
          activeGalleryCat = cat.key;
          renderTabs();
          renderGrid();
        };
        tabsEl.appendChild(b);
      });
    }

    function renderGrid() {
      var gridEl = document.getElementById("ta-gal-grid");
      var countEl = document.getElementById("ta-gal-count");
      var titleEl = document.getElementById("ta-gal-list-title");
      if (!gridEl) return;
      var list = galleryData[activeGalleryCat] || [];
      var catObj = GALLERY_CATS.filter(function (c) { return c.key === activeGalleryCat; })[0];
      if (titleEl && catObj) titleEl.textContent = catObj.label;
      if (countEl) countEl.textContent = list.length + " photo" + (list.length === 1 ? "" : "s");
      if (!list.length) {
        gridEl.innerHTML = '<p style="color:#64748b;font-size:13px;">No photos in this section yet.</p>';
        return;
      }
      gridEl.innerHTML = list.map(function (it, idx) {
        return (
          '<div style="border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;background:#f8fafc;display:flex;flex-direction:column;">' +
            '<div style="height:150px;background:#e2e8f0;overflow:hidden;">' +
              '<img src="' + escapeHtml(it.src || it.fallback) + '" alt="' + escapeHtml(it.title || "") + '" style="width:100%;height:100%;object-fit:cover;display:block;" />' +
            '</div>' +
            '<div style="padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
              '<div style="min-width:0;flex:1;">' +
                '<div style="font-size:13px;font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(it.title || "Photo") + '</div>' +
              '</div>' +
              '<div style="display:flex;gap:4px;flex-shrink:0;">' +
                (idx > 0 ? '<button type="button" data-gal-left="' + idx + '" title="Move left" style="border:1px solid #e2e8f0;background:#fff;border-radius:7px;padding:4px 8px;cursor:pointer;font-size:12px;">←</button>' : '') +
                (idx < list.length - 1 ? '<button type="button" data-gal-right="' + idx + '" title="Move right" style="border:1px solid #e2e8f0;background:#fff;border-radius:7px;padding:4px 8px;cursor:pointer;font-size:12px;">→</button>' : '') +
                '<button type="button" data-gal-del="' + idx + '" style="padding:5px 10px;border:1px solid #fecaca;background:#fef2f2;color:#dc2626;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;">Delete</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join("");

      function saveGalleryOrder(newList) {
        fetch("/api/settings/team-gallery", {
          method: "PUT",
          headers: Object.assign({ "Content-Type": "application/json" }, getAuthHeaders()),
          credentials: "include",
          body: JSON.stringify({ category: activeGalleryCat, items: newList }),
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
          .then(function (res) {
            var status = document.getElementById("ta-gal-status");
            if (!res.ok) {
              if (status) { status.style.color = "#dc2626"; status.textContent = res.d.message || "Reorder failed"; }
              return;
            }
            galleryData = res.d.gallery || galleryData;
            if (status) { status.style.color = "#16a34a"; status.textContent = "Gallery order updated!"; }
            renderGrid();
          });
      }

      Array.prototype.forEach.call(gridEl.querySelectorAll("[data-gal-left]"), function (b) {
        b.onclick = function () {
          var idx = parseInt(b.getAttribute("data-gal-left"), 10);
          var copy = list.slice();
          var tmp = copy[idx - 1]; copy[idx - 1] = copy[idx]; copy[idx] = tmp;
          saveGalleryOrder(copy);
        };
      });

      Array.prototype.forEach.call(gridEl.querySelectorAll("[data-gal-right]"), function (b) {
        b.onclick = function () {
          var idx = parseInt(b.getAttribute("data-gal-right"), 10);
          var copy = list.slice();
          var tmp = copy[idx + 1]; copy[idx + 1] = copy[idx]; copy[idx] = tmp;
          saveGalleryOrder(copy);
        };
      });

      Array.prototype.forEach.call(gridEl.querySelectorAll("[data-gal-del]"), function (delBtn) {
        delBtn.onclick = function () {
          var idx = delBtn.getAttribute("data-gal-del");
          fetch("/api/settings/team-gallery/" + encodeURIComponent(activeGalleryCat) + "/" + idx, {
            method: "DELETE",
            headers: getAuthHeaders(),
          })
            .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
            .then(function (res) {
              var status = document.getElementById("ta-gal-status");
              if (!res.ok) {
                if (status) { status.style.color = "#dc2626"; status.textContent = res.d.message || "Delete failed"; }
                return;
              }
              galleryData = res.d.gallery || galleryData;
              if (status) { status.style.color = "#16a34a"; status.textContent = "Photo removed."; }
              renderGrid();
            });
        };
      });
    }

    function loadGallery() {
      fetch("/api/settings/team-gallery")
        .then(function (r) { return r.json(); })
        .then(function (d) {
          galleryData = d || galleryData;
          renderGrid();
        })
        .catch(function () {
          var g = document.getElementById("ta-gal-grid");
          if (g) g.innerHTML = '<p style="color:#dc2626;">Failed to load gallery.</p>';
        });
    }

    var openAddBtn = document.getElementById("ta-gal-open-add");
    if (openAddBtn) {
      openAddBtn.onclick = function () {
        var catObj = GALLERY_CATS.filter(function (c) { return c.key === activeGalleryCat; })[0];
        var catLabel = catObj ? catObj.label : activeGalleryCat;
        openAdminModal({
          title: "Upload Team Gallery Photo(s)",
          subtitle: "Adding photos to: " + catLabel,
          bodyHtml:
            '<form id="ta-gal-form" style="display:grid;grid-template-columns:1fr;gap:14px;">' +
              '<div>' +
                '<label style="display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:6px;">PHOTO TITLE / CAPTION (OPTIONAL)</label>' +
                '<input id="ta-gal-title" type="text" placeholder="e.g. Diwali Celebration 2026" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;box-sizing:border-box;outline:none;" />' +
              '</div>' +
              '<div>' +
                '<label style="display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:6px;">SELECT SINGLE OR MULTIPLE IMAGES *</label>' +
                '<input id="ta-gal-files" type="file" accept="image/*" multiple style="width:100%;padding:10px 12px;border:1.5px dashed #fb923c;background:#fff7ed;border-radius:10px;font-size:13px;box-sizing:border-box;" />' +
                '<div id="ta-gal-file-count" style="font-size:12.5px;color:#64748b;margin-top:6px;">No files selected yet (you can pick 1 or many images at once).</div>' +
              '</div>' +
              '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-top:4px;">' +
                '<span id="ta-gal-modal-status" style="font-size:13px;font-weight:600;"></span>' +
                '<div style="display:flex;gap:10px;">' +
                  '<button type="button" data-ta-cancel style="padding:10px 18px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#334155;font-weight:600;font-size:13.5px;cursor:pointer;">Cancel</button>' +
                  '<button id="ta-gal-submit" type="submit" style="padding:10px 22px;border:none;border-radius:10px;background:linear-gradient(135deg,#f97316,#fb923c);color:#fff;font-weight:700;font-size:14px;cursor:pointer;box-shadow:0 6px 16px -4px rgba(249,115,22,0.4);">+ Upload Photo(s)</button>' +
                '</div>' +
              '</div>' +
            '</form>',
          onMount: function (card, closeModal) {
            var fileInput = card.querySelector("#ta-gal-files");
            var fileCount = card.querySelector("#ta-gal-file-count");
            var modalStatus = card.querySelector("#ta-gal-modal-status");
            card.querySelector("[data-ta-cancel]").onclick = closeModal;

            if (fileInput && fileCount) {
              fileInput.addEventListener("change", function () {
                var n = fileInput.files ? fileInput.files.length : 0;
                fileCount.textContent = n === 0
                  ? "No files selected yet (you can pick 1 or many images at once)."
                  : n + " image" + (n === 1 ? "" : "s") + " ready to upload.";
              });
            }

            card.querySelector("#ta-gal-form").addEventListener("submit", function (ev) {
              ev.preventDefault();
              var files = fileInput && fileInput.files ? fileInput.files : [];
              if (!files.length) {
                modalStatus.style.color = "#dc2626";
                modalStatus.textContent = "Please choose at least one image file.";
                return;
              }
              var fd = new FormData();
              fd.append("category", activeGalleryCat);
              var titleVal = (card.querySelector("#ta-gal-title").value || "").trim();
              if (titleVal) fd.append("title", titleVal);
              for (var i = 0; i < files.length; i++) {
                fd.append("images", files[i]);
              }
              modalStatus.style.color = "#0f172a";
              modalStatus.textContent = "Uploading " + files.length + " image(s)...";

              fetch("/api/settings/team-gallery", {
                method: "POST",
                headers: getAuthHeaders(),
                body: fd,
              })
                .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
                .then(function (res) {
                  if (!res.ok) {
                    modalStatus.style.color = "#dc2626";
                    modalStatus.textContent = res.d.message || "Upload failed";
                    return;
                  }
                  galleryData = res.d.gallery || galleryData;
                  var pageStatus = document.getElementById("ta-gal-status");
                  if (pageStatus) {
                    pageStatus.style.color = "#16a34a";
                    pageStatus.textContent = "Uploaded " + (res.d.added || files.length) + " photo(s) successfully!";
                  }
                  renderGrid();
                  closeModal();
                })
                .catch(function () {
                  modalStatus.style.color = "#dc2626";
                  modalStatus.textContent = "Network error while uploading.";
                });
            });
          },
        });
      };
    }

    renderTabs();
    loadGallery();
  }

  function renderProductsPage() {
    var main = getMainContainer();
    if (!main) return;
    hideCustomPage();
    activateCustomNav("ta-admin-prod-nav");

    Array.prototype.forEach.call(main.children, function (ch) {
      if (ch.id !== "ta-admin-prod-page") {
        ch.dataset.taHiddenByCust = "1";
        ch.dataset.taPrevDisplay = ch.style.display || "";
        ch.style.display = "none";
      }
    });

    var wrap = document.createElement("div");
    wrap.id = "ta-admin-prod-page";
    wrap.style.cssText = "padding: 24px 32px 40px; width: 100%; max-width: none; margin: 0; box-sizing: border-box; font-family: Inter, sans-serif;";
    wrap.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;">' +
        '<div>' +
          '<h1 style="font-size:26px;font-weight:800;color:#0f172a;margin:0;">Products</h1>' +
          '<p style="color:#64748b;margin:6px 0 0;font-size:14px;">Manage SaaS products displayed on /products (100% synced with MySQL).</p>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
          '<span id="ta-prod-count-badge" style="padding:6px 14px;border-radius:999px;background:#fff7ed;color:#ea580c;border:1px solid #fed7aa;font-size:12.5px;font-weight:700;">Loading...</span>' +
          '<a href="/products" target="_blank" style="padding:10px 18px;border-radius:10px;background:#0f1b4d;color:#fff;font-weight:700;font-size:13px;text-decoration:none;">View on /products ↗</a>' +
          '<button id="ta-prod-open-add" type="button" style="padding:10px 20px;border:none;border-radius:10px;background:linear-gradient(135deg,#f97316,#fb923c);color:#fff;font-weight:700;font-size:13.5px;cursor:pointer;box-shadow:0 6px 16px -4px rgba(249,115,22,0.4);">+ Add Product</button>' +
        '</div>' +
      '</div>' +
      '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;padding:22px;box-shadow:0 10px 30px -18px rgba(15,23,42,0.12);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;">' +
          '<div style="font-size:16px;font-weight:800;color:#0f172a;">Published Products</div>' +
          '<span id="ta-prod-status" style="font-size:13px;font-weight:600;"></span>' +
        '</div>' +
        '<div id="ta-prod-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;">Loading...</div>' +
      '</div>';

    main.appendChild(wrap);

    var prodItems = [];
    var statusEl = document.getElementById("ta-prod-status");
    var gridEl = document.getElementById("ta-prod-grid");
    var countBadge = document.getElementById("ta-prod-count-badge");

    function openProductModal(editProduct, editIndex) {
      var isEdit = !!(editProduct && editIndex !== undefined && editIndex !== null);
      openAdminModal({
        title: isEdit ? "Edit Product: " + editProduct.name : "Add New Product",
        subtitle: "Changes sync immediately with /products and MySQL.",
        bodyHtml:
          '<form id="ta-prod-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;">' +
            '<div>' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">PRODUCT NAME *</label>' +
              '<input id="ta-prod-name" type="text" placeholder="e.g. Quesols" required style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:13.5px;box-sizing:border-box;" />' +
            '</div>' +
            '<div>' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">CATEGORY *</label>' +
              '<input id="ta-prod-cat" type="text" placeholder="e.g. Queue & Token SaaS" required style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:13.5px;box-sizing:border-box;" />' +
            '</div>' +
            '<div>' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">TAGLINE</label>' +
              '<input id="ta-prod-tagline" type="text" placeholder="e.g. Smart Queue & Customer Flow Automation" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:13.5px;box-sizing:border-box;" />' +
            '</div>' +
            '<div>' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">LIVE DEMO / PRODUCT URL</label>' +
              '<input id="ta-prod-demo" type="text" placeholder="/contact-us or https://..." value="/contact-us" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:13.5px;box-sizing:border-box;" />' +
            '</div>' +
            '<div>' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">ACCENT COLOR</label>' +
              '<input id="ta-prod-accent" type="color" value="#F26A1B" style="width:100%;height:40px;padding:3px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;box-sizing:border-box;" />' +
            '</div>' +
            '<div style="grid-column:1 / -1;">' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">DESCRIPTION</label>' +
              '<textarea id="ta-prod-desc" rows="2" placeholder="Describe what this product solves..." style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:13.5px;box-sizing:border-box;resize:vertical;"></textarea>' +
            '</div>' +
            '<div style="grid-column:1 / -1;">' +
              '<label style="display:block;font-size:11.5px;font-weight:700;color:#334155;margin-bottom:5px;">HIGHLIGHTS (COMMA OR NEWLINE SEPARATED)</label>' +
              '<textarea id="ta-prod-highlights" rows="3" placeholder="Feature 1&#10;Feature 2&#10;Feature 3&#10;Feature 4" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:13.5px;box-sizing:border-box;resize:vertical;"></textarea>' +
            '</div>' +
            '<div style="grid-column:1 / -1;border:1px solid #e2e8f0;border-radius:12px;padding:12px;background:#f8fafc;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
                '<label style="font-size:12px;font-weight:800;color:#0f172a;">PRODUCT PHOTOS (SLIDER GALLERY)</label>' +
                '<span style="font-size:11.5px;color:#64748b;">JPG, PNG, WebP · First visible photo is the main cover</span>' +
              '</div>' +
              '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-bottom:10px;">' +
                '<input id="ta-prod-multi-files" type="file" accept="image/jpeg,image/png,image/webp" multiple style="width:100%;padding:7px 10px;border:1px dashed #fb923c;background:#fff7ed;border-radius:10px;font-size:12.5px;box-sizing:border-box;" />' +
                '<div style="display:flex;gap:6px;">' +
                  '<input id="ta-prod-imgurl" type="text" placeholder="Or paste image URL (/api/uploads/...)" style="flex:1;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:12.5px;box-sizing:border-box;" />' +
                  '<button id="ta-prod-add-imgurl" type="button" style="padding:8px 12px;border:none;border-radius:10px;background:#0f1b4d;color:#fff;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;">+ Add URL</button>' +
                '</div>' +
              '</div>' +
              '<div id="ta-prod-photos-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;"></div>' +
            '</div>' +
            '<div style="grid-column:1 / -1;border:1px solid #e2e8f0;border-radius:12px;padding:12px;background:#f8fafc;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
                '<label style="font-size:12px;font-weight:800;color:#0f172a;">PRODUCT VIDEOS (UPLOAD MP4/WEBM OR YOUTUBE URLS)</label>' +
                '<span style="font-size:11.5px;color:#64748b;">Max 100 MB per video · Supports YouTube, Shorts &amp; youtu.be</span>' +
              '</div>' +
              '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-bottom:8px;">' +
                '<input id="ta-prod-video-files" type="file" accept="video/mp4,video/webm" multiple style="width:100%;padding:7px 10px;border:1px dashed #fb923c;background:#fff7ed;border-radius:10px;font-size:12.5px;box-sizing:border-box;" />' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                  '<input id="ta-prod-yt-url" type="text" placeholder="YouTube URL (https://youtu.be/...)" style="flex:1;min-width:140px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:12.5px;box-sizing:border-box;" />' +
                  '<input id="ta-prod-yt-title" type="text" placeholder="Video title" style="width:130px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:12.5px;box-sizing:border-box;" />' +
                  '<button id="ta-prod-add-yt" type="button" style="padding:8px 12px;border:none;border-radius:10px;background:#dc2626;color:#fff;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;">+ YouTube</button>' +
                '</div>' +
              '</div>' +
              '<div id="ta-prod-videos-list" style="display:flex;flex-direction:column;gap:6px;"></div>' +
            '</div>' +
            '<div style="grid-column:1 / -1;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:4px;">' +
              '<span id="ta-prod-modal-status" style="font-size:13px;font-weight:600;"></span>' +
              '<div style="display:flex;gap:10px;">' +
                '<button type="button" data-ta-cancel style="padding:10px 18px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#334155;font-weight:700;font-size:13.5px;cursor:pointer;">Cancel</button>' +
                '<button id="ta-prod-submit" type="submit" style="padding:10px 22px;border:none;border-radius:10px;background:linear-gradient(135deg,#f97316,#fb923c);color:#fff;font-weight:700;font-size:14px;cursor:pointer;box-shadow:0 6px 16px -4px rgba(249,115,22,0.4);">' + (isEdit ? "Update Product" : "+ Save Product") + '</button>' +
              '</div>' +
            '</div>' +
          '</form>',
        onMount: function (card, closeModal) {
          card.querySelector("[data-ta-cancel]").onclick = closeModal;
          var photoEntries = [];
          var videoEntries = [];
          if (isEdit) {
            card.querySelector("#ta-prod-name").value = editProduct.name || "";
            card.querySelector("#ta-prod-cat").value = editProduct.category || "";
            card.querySelector("#ta-prod-tagline").value = editProduct.tagline || "";
            card.querySelector("#ta-prod-demo").value = editProduct.demoUrl || "/contact-us";
            card.querySelector("#ta-prod-accent").value = editProduct.accent || "#F26A1B";
            card.querySelector("#ta-prod-desc").value = editProduct.description || "";
            card.querySelector("#ta-prod-highlights").value = Array.isArray(editProduct.highlights) ? editProduct.highlights.join("\n") : "";
            if (Array.isArray(editProduct.images) && editProduct.images.length) {
              photoEntries = editProduct.images.map(function (im) {
                return { url: im.url || "", visible: im.visible !== false, file: null, preview: im.url || "" };
              }).filter(function (im) { return !!im.url; });
            } else if (editProduct.image && editProduct.image !== "/placeholder.svg") {
              photoEntries = [{ url: editProduct.image, visible: true, file: null, preview: editProduct.image }];
            }
            if (Array.isArray(editProduct.videos)) {
              videoEntries = editProduct.videos.map(function (v) {
                return {
                  type: v.type === "youtube" ? "youtube" : "upload",
                  url: v.url || "",
                  title: v.title || "",
                  visible: v.visible !== false,
                  file: null,
                };
              });
            }
          }

          var photosListEl = card.querySelector("#ta-prod-photos-list");
          var videosListEl = card.querySelector("#ta-prod-videos-list");

          function renderPhotoEntries() {
            if (!photoEntries.length) {
              photosListEl.innerHTML = '<div style="grid-column:1/-1;font-size:12px;color:#64748b;">No photos added yet.</div>';
              return;
            }
            photosListEl.innerHTML = photoEntries.map(function (pe, idx) {
              return (
                '<div style="border:1px solid ' + (pe.visible ? '#cbd5e1' : '#fca5a5') + ';border-radius:10px;overflow:hidden;background:#fff;opacity:' + (pe.visible ? '1' : '0.65') + ';">' +
                  '<div style="height:82px;background:#e2e8f0;position:relative;">' +
                    '<img src="' + escapeHtml(pe.preview || pe.url) + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block;" />' +
                    (idx === 0 ? '<span style="position:absolute;top:4px;left:4px;background:#ea580c;color:#fff;font-size:9.5px;font-weight:700;padding:1px 6px;border-radius:999px;">Cover</span>' : '') +
                  '</div>' +
                  '<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 6px;gap:3px;">' +
                    '<div>' +
                      (idx > 0 ? '<button type="button" data-ph-l="' + idx + '" style="border:1px solid #e2e8f0;background:#fff;border-radius:5px;padding:2px 5px;font-size:11px;cursor:pointer;">←</button>' : '') +
                      (idx < photoEntries.length - 1 ? '<button type="button" data-ph-r="' + idx + '" style="border:1px solid #e2e8f0;background:#fff;border-radius:5px;padding:2px 5px;font-size:11px;cursor:pointer;margin-left:2px;">→</button>' : '') +
                    '</div>' +
                    '<div style="display:flex;gap:3px;">' +
                      '<button type="button" data-ph-vis="' + idx + '" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:5px;padding:2px 5px;font-size:10.5px;cursor:pointer;">' + (pe.visible ? "Hide" : "Show") + '</button>' +
                      '<button type="button" data-ph-del="' + idx + '" style="border:1px solid #fecaca;background:#fef2f2;color:#dc2626;border-radius:5px;padding:2px 5px;font-size:10.5px;font-weight:700;cursor:pointer;">×</button>' +
                    '</div>' +
                  '</div>' +
                '</div>'
              );
            }).join("");

            Array.prototype.forEach.call(photosListEl.querySelectorAll("[data-ph-l]"), function (b) {
              b.onclick = function () {
                var i = parseInt(b.getAttribute("data-ph-l"), 10);
                var t = photoEntries[i - 1]; photoEntries[i - 1] = photoEntries[i]; photoEntries[i] = t;
                renderPhotoEntries();
              };
            });
            Array.prototype.forEach.call(photosListEl.querySelectorAll("[data-ph-r]"), function (b) {
              b.onclick = function () {
                var i = parseInt(b.getAttribute("data-ph-r"), 10);
                var t = photoEntries[i + 1]; photoEntries[i + 1] = photoEntries[i]; photoEntries[i] = t;
                renderPhotoEntries();
              };
            });
            Array.prototype.forEach.call(photosListEl.querySelectorAll("[data-ph-vis]"), function (b) {
              b.onclick = function () {
                var i = parseInt(b.getAttribute("data-ph-vis"), 10);
                photoEntries[i].visible = !photoEntries[i].visible;
                renderPhotoEntries();
              };
            });
            Array.prototype.forEach.call(photosListEl.querySelectorAll("[data-ph-del]"), function (b) {
              b.onclick = function () {
                var i = parseInt(b.getAttribute("data-ph-del"), 10);
                photoEntries.splice(i, 1);
                renderPhotoEntries();
              };
            });
          }

          function renderVideoEntries() {
            if (!videoEntries.length) {
              videosListEl.innerHTML = '<div style="font-size:12px;color:#64748b;">No videos added yet.</div>';
              return;
            }
            videosListEl.innerHTML = videoEntries.map(function (ve, idx) {
              return (
                '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:#fff;border:1px solid ' + (ve.visible ? '#cbd5e1' : '#fca5a5') + ';border-radius:9px;padding:7px 10px;opacity:' + (ve.visible ? '1' : '0.65') + ';">' +
                  '<span style="font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:999px;background:' + (ve.type === 'youtube' ? '#fee2e2;color:#dc2626' : '#eff6ff;color:#2563eb') + ';">' + (ve.type === "youtube" ? "YouTube" : "Video") + '</span>' +
                  '<input type="text" data-vid-title="' + idx + '" value="' + escapeHtml(ve.title || "") + '" placeholder="Video title" style="flex:1;min-width:140px;padding:5px 8px;border:1px solid #e2e8f0;border-radius:7px;font-size:12.5px;" />' +
                  '<span style="font-size:11px;color:#64748b;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(ve.file ? ve.file.name : ve.url) + '</span>' +
                  '<div style="display:flex;gap:4px;">' +
                    (idx > 0 ? '<button type="button" data-vid-u="' + idx + '" style="border:1px solid #e2e8f0;background:#fff;border-radius:5px;padding:3px 6px;font-size:11px;cursor:pointer;">↑</button>' : '') +
                    (idx < videoEntries.length - 1 ? '<button type="button" data-vid-d="' + idx + '" style="border:1px solid #e2e8f0;background:#fff;border-radius:5px;padding:3px 6px;font-size:11px;cursor:pointer;">↓</button>' : '') +
                    '<button type="button" data-vid-vis="' + idx + '" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:5px;padding:3px 7px;font-size:11px;cursor:pointer;">' + (ve.visible ? "Hide" : "Show") + '</button>' +
                    '<button type="button" data-vid-del="' + idx + '" style="border:1px solid #fecaca;background:#fef2f2;color:#dc2626;border-radius:5px;padding:3px 7px;font-size:11px;font-weight:700;cursor:pointer;">×</button>' +
                  '</div>' +
                '</div>'
              );
            }).join("");

            Array.prototype.forEach.call(videosListEl.querySelectorAll("[data-vid-title]"), function (inp) {
              inp.oninput = function () {
                var i = parseInt(inp.getAttribute("data-vid-title"), 10);
                videoEntries[i].title = inp.value;
              };
            });
            Array.prototype.forEach.call(videosListEl.querySelectorAll("[data-vid-u]"), function (b) {
              b.onclick = function () {
                var i = parseInt(b.getAttribute("data-vid-u"), 10);
                var t = videoEntries[i - 1]; videoEntries[i - 1] = videoEntries[i]; videoEntries[i] = t;
                renderVideoEntries();
              };
            });
            Array.prototype.forEach.call(videosListEl.querySelectorAll("[data-vid-d]"), function (b) {
              b.onclick = function () {
                var i = parseInt(b.getAttribute("data-vid-d"), 10);
                var t = videoEntries[i + 1]; videoEntries[i + 1] = videoEntries[i]; videoEntries[i] = t;
                renderVideoEntries();
              };
            });
            Array.prototype.forEach.call(videosListEl.querySelectorAll("[data-vid-vis]"), function (b) {
              b.onclick = function () {
                var i = parseInt(b.getAttribute("data-vid-vis"), 10);
                videoEntries[i].visible = !videoEntries[i].visible;
                renderVideoEntries();
              };
            });
            Array.prototype.forEach.call(videosListEl.querySelectorAll("[data-vid-del]"), function (b) {
              b.onclick = function () {
                var i = parseInt(b.getAttribute("data-vid-del"), 10);
                videoEntries.splice(i, 1);
                renderVideoEntries();
              };
            });
          }

          renderPhotoEntries();
          renderVideoEntries();

          card.querySelector("#ta-prod-multi-files").onchange = function (ev) {
            var files = ev.target.files ? Array.prototype.slice.call(ev.target.files) : [];
            files.forEach(function (f) {
              photoEntries.push({
                url: "",
                visible: true,
                file: f,
                preview: URL.createObjectURL(f),
              });
            });
            ev.target.value = "";
            renderPhotoEntries();
          };

          card.querySelector("#ta-prod-add-imgurl").onclick = function () {
            var inp = card.querySelector("#ta-prod-imgurl");
            var u = inp.value.trim();
            if (!u) return;
            photoEntries.push({ url: u, visible: true, file: null, preview: u });
            inp.value = "";
            renderPhotoEntries();
          };

          card.querySelector("#ta-prod-video-files").onchange = function (ev) {
            var files = ev.target.files ? Array.prototype.slice.call(ev.target.files) : [];
            files.forEach(function (f) {
              videoEntries.push({
                type: "upload",
                url: "",
                title: f.name.replace(/\.[^.]+$/, ""),
                visible: true,
                file: f,
              });
            });
            ev.target.value = "";
            renderVideoEntries();
          };

          card.querySelector("#ta-prod-add-yt").onclick = function () {
            var uInp = card.querySelector("#ta-prod-yt-url");
            var tInp = card.querySelector("#ta-prod-yt-title");
            var u = uInp.value.trim();
            if (!u) return;
            videoEntries.push({
              type: "youtube",
              url: u,
              title: tInp.value.trim() || "Product Video",
              visible: true,
              file: null,
            });
            uInp.value = "";
            tInp.value = "";
            renderVideoEntries();
          };

          card.querySelector("#ta-prod-form").onsubmit = function (ev) {
            ev.preventDefault();
            var modalStatus = card.querySelector("#ta-prod-modal-status");
            var fd = new FormData();
            fd.append("name", card.querySelector("#ta-prod-name").value.trim());
            fd.append("category", card.querySelector("#ta-prod-cat").value.trim());
            fd.append("tagline", card.querySelector("#ta-prod-tagline").value.trim());
            fd.append("demoUrl", card.querySelector("#ta-prod-demo").value.trim() || "/contact-us");
            fd.append("accent", card.querySelector("#ta-prod-accent").value || "#F26A1B");
            fd.append("description", card.querySelector("#ta-prod-desc").value.trim());
            fd.append("highlights", card.querySelector("#ta-prod-highlights").value.trim());
            if (isEdit) fd.append("editIndex", String(editIndex));

            var imgMeta = [];
            var imgFileIdx = 0;
            photoEntries.forEach(function (pe) {
              if (pe.file) {
                fd.append("image_files", pe.file);
                imgMeta.push({ fileIndex: imgFileIdx++, visible: pe.visible });
              } else if (pe.url) {
                imgMeta.push({ url: pe.url, visible: pe.visible });
              }
            });
            fd.append("images_meta", JSON.stringify(imgMeta));

            var vidMeta = [];
            var vidFileIdx = 0;
            videoEntries.forEach(function (ve) {
              if (ve.type === "upload" && ve.file) {
                fd.append("video_files", ve.file);
                vidMeta.push({ type: "upload", fileIndex: vidFileIdx++, title: ve.title || "", visible: ve.visible });
              } else if (ve.url) {
                vidMeta.push({ type: ve.type, url: ve.url, title: ve.title || "", visible: ve.visible });
              }
            });
            fd.append("videos_meta", JSON.stringify(vidMeta));

            modalStatus.style.color = "#0f172a";
            modalStatus.textContent = "Uploading & saving product...";
            fetch("/api/settings/products", {
              method: "POST",
              headers: getAuthHeaders(),
              credentials: "include",
              body: fd,
            })
              .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
              .then(function (res) {
                if (!res.ok) throw new Error(res.d.message || "Save failed");
                prodItems = res.d.items || [];
                statusEl.style.color = "#16a34a";
                statusEl.textContent = isEdit ? "Product updated!" : "Product saved to database!";
                renderList();
                closeModal();
              })
              .catch(function (err) {
                modalStatus.style.color = "#dc2626";
                modalStatus.textContent = err.message;
              });
          };
        },
      });
    }

    document.getElementById("ta-prod-open-add").onclick = function () {
      openProductModal(null, null);
    };

    function saveOrder(newList) {
      fetch("/api/settings/products", {
        method: "PUT",
        headers: Object.assign({ "Content-Type": "application/json" }, getAuthHeaders()),
        credentials: "include",
        body: JSON.stringify({ items: newList }),
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.d.message || "Reorder failed");
          prodItems = res.d.items || newList;
          statusEl.style.color = "#16a34a";
          statusEl.textContent = "Product order updated!";
          renderList();
        })
        .catch(function (err) {
          statusEl.style.color = "#dc2626";
          statusEl.textContent = err.message;
        });
    }

    function renderList() {
      countBadge.textContent = prodItems.length + " Products";
      if (!prodItems.length) {
        gridEl.innerHTML = '<p style="color:#64748b;font-size:13px;">No products added yet.</p>';
        return;
      }
      gridEl.innerHTML = prodItems.map(function (p, idx) {
        var photoCnt = Array.isArray(p.images) ? p.images.length : (p.image && p.image !== "/placeholder.svg" ? 1 : 0);
        var vidCnt = Array.isArray(p.videos) ? p.videos.length : 0;
        return (
          '<div style="border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;background:#f8fafc;display:flex;flex-direction:column;">' +
            '<div style="height:150px;background:#e2e8f0;overflow:hidden;">' +
              '<img src="' + escapeHtml(p.image || "/placeholder.svg") + '" alt="' + escapeHtml(p.name) + '" style="width:100%;height:100%;object-fit:cover;object-position:top center;display:block;" />' +
            '</div>' +
            '<div style="padding:12px;display:flex;flex-direction:column;gap:6px;flex:1;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                '<strong style="font-size:14.5px;color:#0f172a;">' + escapeHtml(p.name) + '</strong>' +
                '<span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#fff7ed;color:#ea580c;">' + escapeHtml(p.category) + '</span>' +
              '</div>' +
              '<div style="font-size:12px;color:#64748b;line-height:1.4;">' + escapeHtml(p.tagline || "") + '</div>' +
              '<div style="font-size:11px;color:#475569;font-weight:600;">' + photoCnt + ' Photo' + (photoCnt === 1 ? '' : 's') + ' · ' + vidCnt + ' Video' + (vidCnt === 1 ? '' : 's') + '</div>' +
              '<div style="display:flex;gap:5px;margin-top:auto;padding-top:8px;flex-wrap:wrap;">' +
                (idx > 0 ? '<button type="button" data-p-left="' + idx + '" style="border:1px solid #e2e8f0;background:#fff;border-radius:7px;padding:4px 8px;cursor:pointer;font-size:12px;">←</button>' : '') +
                (idx < prodItems.length - 1 ? '<button type="button" data-p-right="' + idx + '" style="border:1px solid #e2e8f0;background:#fff;border-radius:7px;padding:4px 8px;cursor:pointer;font-size:12px;">→</button>' : '') +
                '<button type="button" data-p-edit="' + idx + '" style="border:1px solid #bfdbfe;background:#eff6ff;color:#2563eb;border-radius:7px;padding:4px 10px;cursor:pointer;font-size:12px;font-weight:600;">Edit</button>' +
                '<button type="button" data-p-del="' + idx + '" style="border:1px solid #fecaca;background:#fef2f2;color:#dc2626;border-radius:7px;padding:4px 10px;cursor:pointer;font-size:12px;font-weight:600;">Delete</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join("");

      Array.prototype.forEach.call(gridEl.querySelectorAll("[data-p-left]"), function (b) {
        b.onclick = function () {
          var i = parseInt(b.getAttribute("data-p-left"), 10);
          var copy = prodItems.slice();
          var t = copy[i - 1]; copy[i - 1] = copy[i]; copy[i] = t;
          saveOrder(copy);
        };
      });
      Array.prototype.forEach.call(gridEl.querySelectorAll("[data-p-right]"), function (b) {
        b.onclick = function () {
          var i = parseInt(b.getAttribute("data-p-right"), 10);
          var copy = prodItems.slice();
          var t = copy[i + 1]; copy[i + 1] = copy[i]; copy[i] = t;
          saveOrder(copy);
        };
      });
      Array.prototype.forEach.call(gridEl.querySelectorAll("[data-p-edit]"), function (b) {
        b.onclick = function () {
          var i = parseInt(b.getAttribute("data-p-edit"), 10);
          var p = prodItems[i];
          if (!p) return;
          openProductModal(p, i);
        };
      });
      Array.prototype.forEach.call(gridEl.querySelectorAll("[data-p-del]"), function (b) {
        b.onclick = function () {
          var i = parseInt(b.getAttribute("data-p-del"), 10);
          if (!window.confirm("Delete this product?")) return;
          fetch("/api/settings/products/" + i, {
            method: "DELETE",
            headers: getAuthHeaders(),
            credentials: "include",
          })
            .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
            .then(function (res) {
              if (!res.ok) throw new Error(res.d.message || "Delete failed");
              prodItems = res.d.items || [];
              statusEl.style.color = "#16a34a";
              statusEl.textContent = "Product deleted.";
              renderList();
            })
            .catch(function (err) {
              statusEl.style.color = "#dc2626";
              statusEl.textContent = err.message;
            });
        };
      });
    }

    fetch("/api/settings/products")
      .then(function (r) { return r.json(); })
      .then(function (d) {
        prodItems = Array.isArray(d.items) ? d.items : [];
        renderList();
      })
      .catch(function () {
        gridEl.innerHTML = '<p style="color:#dc2626;">Failed to load products.</p>';
      });
  }

  function enhanceAdminLoginPasswordEye() {
    if (!/^\/admin\/login\/?$/i.test(window.location.pathname)) return;
    var pwInput = document.querySelector('input[type="password"], input[data-ta-eye-target="1"]');
    if (!pwInput || pwInput.dataset.taEyeBound === "1") return;
    var parent = pwInput.parentElement;
    if (!parent) return;

    pwInput.dataset.taEyeBound = "1";
    pwInput.dataset.taEyeTarget = "1";
    if (!parent.style.position) parent.style.position = "relative";
    pwInput.style.paddingRight = "42px";

    var EYE_OPEN =
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
    var EYE_OFF =
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>';

    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "ta-login-pw-eye";
    btn.setAttribute("aria-label", "Show password");
    btn.title = "Show password";
    btn.innerHTML = EYE_OPEN;
    btn.style.cssText =
      "position:absolute;right:12px;width:28px;height:28px;border:none;background:transparent;color:#64748b;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;border-radius:6px;transition:color 0.2s ease,background 0.2s ease;z-index:5;";

    function positionBtn() {
      btn.style.top = (pwInput.offsetTop + pwInput.offsetHeight / 2) + "px";
      btn.style.transform = "translateY(-50%)";
    }
    positionBtn();
    requestAnimationFrame(positionBtn);
    window.addEventListener("resize", positionBtn);

    btn.onmouseenter = function () { btn.style.color = "#f26a1b"; btn.style.background = "rgba(249,115,22,0.08)"; };
    btn.onmouseleave = function () { btn.style.color = "#64748b"; btn.style.background = "transparent"; };
    btn.onclick = function () {
      var show = pwInput.type === "password";
      pwInput.type = show ? "text" : "password";
      btn.innerHTML = show ? EYE_OFF : EYE_OPEN;
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      btn.title = show ? "Hide password" : "Show password";
    };

    parent.appendChild(btn);
  }

  function injectSidebarButton() {
    if (!window.location.pathname.startsWith("/admin")) return;
    enhanceAdminLoginPasswordEye();

    var CHEV_SVG =
      '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-left:auto;transition:transform 0.2s ease;flex-shrink:0;"><path d="m9 18 6-6-6-6"/></svg>';

    var navs = document.querySelectorAll(".admin-root aside nav, .admin-root nav.space-y-1");
    for (var nIdx = 0; nIdx < navs.length; nIdx++) {
      var navEl = navs[nIdx];
      if (!navEl) continue;

      var findNavItem = function (label) {
        var list = navEl.querySelectorAll("a, button");
        for (var i = 0; i < list.length; i++) {
          if ((list[i].textContent || "").trim() === label) return list[i];
        }
        return null;
      };

      var testimonialsEl = findNavItem("Testimonials");
      if (testimonialsEl && !navEl.querySelector('[data-ta-injected-group="1"]')) {
        var baseCls =
          "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-orange-50 w-full text-left";

        var vbtn = document.createElement("button");
        vbtn.type = "button";
        vbtn.setAttribute("data-ta-nav", "review-videos");
        vbtn.className = baseCls;
        vbtn.innerHTML =
          '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/></svg>' +
          "<span>Review Videos</span>";
        vbtn.onclick = function (e) {
          e.preventDefault();
          var url = new URL(window.location.href);
          url.searchParams.set("tab", "review-videos");
          window.history.replaceState({}, "", url.pathname + url.search);
          renderVideosPage();
        };

        var cbtn = document.createElement("button");
        cbtn.type = "button";
        cbtn.setAttribute("data-ta-nav", "customer-logos");
        cbtn.setAttribute("data-ta-injected-group", "1");
        cbtn.className = baseCls;
        cbtn.innerHTML =
          '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>' +
          "<span>Customer Logos</span>";
        cbtn.onclick = function (e) {
          e.preventDefault();
          var url = new URL(window.location.href);
          url.searchParams.set("tab", "customer-logos");
          window.history.replaceState({}, "", url.pathname + url.search);
          renderFullPage();
        };

        var gbtn = document.createElement("button");
        gbtn.type = "button";
        gbtn.setAttribute("data-ta-nav", "team-gallery");
        gbtn.className = baseCls;
        gbtn.innerHTML =
          '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>' +
          "<span>Team Gallery</span>";
        gbtn.onclick = function (e) {
          e.preventDefault();
          var url = new URL(window.location.href);
          url.searchParams.set("tab", "team-gallery");
          window.history.replaceState({}, "", url.pathname + url.search);
          renderGalleryPage();
        };

        var pbtn = document.createElement("button");
        pbtn.type = "button";
        pbtn.setAttribute("data-ta-nav", "products");
        pbtn.className = baseCls;
        pbtn.innerHTML =
          '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>' +
          "<span>Products</span>";
        pbtn.onclick = function (e) {
          e.preventDefault();
          var url = new URL(window.location.href);
          url.searchParams.set("tab", "products");
          window.history.replaceState({}, "", url.pathname + url.search);
          renderProductsPage();
        };

        if (nIdx === 0) {
          vbtn.id = "ta-admin-video-nav";
          cbtn.id = "ta-admin-cust-nav";
          gbtn.id = "ta-admin-gallery-nav";
          pbtn.id = "ta-admin-prod-nav";
        }

        testimonialsEl.parentNode.insertBefore(vbtn, testimonialsEl.nextSibling);
        vbtn.parentNode.insertBefore(cbtn, vbtn.nextSibling);
        cbtn.parentNode.insertBefore(gbtn, cbtn.nextSibling);
        gbtn.parentNode.insertBefore(pbtn, gbtn.nextSibling);
      }

      // Ensure CRM submenu is also closed by default unless currently on a CRM route
      var crmBtn = findNavItem("CRM");
      if (crmBtn && !crmBtn.getAttribute("data-ta-crm-init")) {
        crmBtn.setAttribute("data-ta-crm-init", "1");
        var crmParent = crmBtn.parentElement;
        var crmSubUl = crmParent ? crmParent.querySelector("ul") : null;
        var onCrmRoute = /^\/admin\/(users|leads|crm)(\/|$)/i.test(window.location.pathname);
        if (crmSubUl && !onCrmRoute) {
          crmBtn.click();
        }
      }

      // Build CRM-style collapsible submenu groups: Jobs, Testimonials, Blog
      var groups = [
        {
          key: "jobs",
          parentLabel: "Jobs",
          children: [
            { matchLabel: "Jobs", displayLabel: "Job Openings", routeRe: /^\/admin\/jobs(\/|$)/i },
            { matchLabel: "Applications", displayLabel: "Applications", routeRe: /^\/admin\/applications(\/|$)/i },
          ],
        },
        {
          key: "testimonials",
          parentLabel: "Testimonials",
          children: [
            { matchLabel: "Testimonials", displayLabel: "All Testimonials", routeRe: /^\/admin\/testimonials(\/|$)/i },
            {
              matchLabel: "Review Videos",
              displayLabel: "Review Videos",
              routeRe: /^\/__never__$/,
              tabKey: "review-videos",
            },
          ],
        },
        {
          key: "blog",
          parentLabel: "Blog",
          children: [
            { matchLabel: "Blog posts", displayLabel: "Blog Posts", routeRe: /^\/admin\/blog\/posts(\/|$)/i },
            { matchLabel: "Blog categories", displayLabel: "Blog Categories", routeRe: /^\/admin\/blog\/categories(\/|$)/i },
          ],
        },
      ];

      for (var g = 0; g < groups.length; g++) {
        (function (grp) {
          if (navEl.querySelector('[data-ta-group="' + grp.key + '"]')) return;

          var matchedChildren = [];
          for (var c = 0; c < grp.children.length; c++) {
            var el = findNavItem(grp.children[c].matchLabel);
            if (el) matchedChildren.push({ cfg: grp.children[c], el: el });
          }
          if (!matchedChildren.length) return;

          var firstEl = matchedChildren[0].el;
          var groupWrap = document.createElement("div");
          groupWrap.setAttribute("data-ta-group", grp.key);
          groupWrap.className = "space-y-1";

          var parentBtn = document.createElement("button");
          parentBtn.type = "button";
          parentBtn.className =
            "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-orange-50 w-full text-left";
          var firstSvg = firstEl.querySelector("svg");
          var iconHtml = firstSvg ? firstSvg.outerHTML : "";
          parentBtn.innerHTML = iconHtml + "<span>" + grp.parentLabel + "</span>" + CHEV_SVG;

          var subUl = document.createElement("ul");
          subUl.className =
            "mt-1 mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l border-slate-200 px-2.5 py-0.5";

          firstEl.parentNode.insertBefore(groupWrap, firstEl);
          groupWrap.appendChild(parentBtn);
          groupWrap.appendChild(subUl);

          for (var m = 0; m < matchedChildren.length; m++) {
            var child = matchedChildren[m];
            var li = document.createElement("li");
            li.className = "min-w-0";
            var spans = child.el.querySelectorAll("span");
            if (spans.length > 0) {
              spans[spans.length - 1].textContent = child.cfg.displayLabel;
            } else {
              var cSvg = child.el.querySelector("svg");
              child.el.innerHTML = (cSvg ? cSvg.outerHTML : "") + "<span>" + child.cfg.displayLabel + "</span>";
            }
            li.appendChild(child.el);
            subUl.appendChild(li);
          }

          var curPath = window.location.pathname;
          var curTab = new URLSearchParams(window.location.search).get("tab") || "";
          var isOpen = false;
          for (var k = 0; k < matchedChildren.length; k++) {
            var ch = matchedChildren[k];
            var active = ch.cfg.tabKey ? curTab === ch.cfg.tabKey : ch.cfg.routeRe.test(curPath);
            if (active) isOpen = true;
          }

          function syncSubmenu() {
            subUl.style.display = isOpen ? "flex" : "none";
            var chev = parentBtn.querySelector("svg:last-child");
            if (chev) chev.style.transform = isOpen ? "rotate(90deg)" : "rotate(0deg)";

            var p = window.location.pathname;
            var t = new URLSearchParams(window.location.search).get("tab") || "";
            for (var j = 0; j < matchedChildren.length; j++) {
              var item = matchedChildren[j];
              var isAct = item.cfg.tabKey ? t === item.cfg.tabKey : item.cfg.routeRe.test(p);
              if (isAct) {
                item.el.className =
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium bg-orange-500 text-white w-full text-left";
              } else {
                item.el.className =
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-orange-50 w-full text-left";
              }
            }
          }

          syncSubmenu();

          parentBtn.addEventListener("click", function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            isOpen = !isOpen;
            syncSubmenu();
          });
        })(groups[g]);
      }
    }

    if (!window.__taAdminNavClickBound) {
      window.__taAdminNavClickBound = true;
      document.addEventListener(
        "click",
        function (ev) {
          var target = ev.target && ev.target.closest("aside a, nav a, aside button, nav button");
          if (target && !target.getAttribute("data-ta-nav")) {
            var u = new URL(window.location.href);
            if (u.searchParams.has("tab")) {
              u.searchParams.delete("tab");
              window.history.replaceState({}, "", u.pathname + u.search);
            }
            hideCustomPage();
          }
        },
        true
      );
    }

    var activeTab = getActiveCustomTab();
    var keepMap = {
      "customer-logos": "ta-admin-cust-page",
      "review-videos": "ta-admin-video-page",
      "team-gallery": "ta-admin-gallery-page",
      "products": "ta-admin-prod-page",
    };
    if (activeTab === "customer-logos" && !document.getElementById("ta-admin-cust-page")) {
      renderFullPage();
    } else if (activeTab === "review-videos" && !document.getElementById("ta-admin-video-page")) {
      renderVideosPage();
    } else if (activeTab === "team-gallery" && !document.getElementById("ta-admin-gallery-page")) {
      renderGalleryPage();
    } else if (activeTab === "products" && !document.getElementById("ta-admin-prod-page")) {
      renderProductsPage();
    } else if (activeTab && keepMap[activeTab]) {
      var m = getMainContainer();
      var keepId = keepMap[activeTab];
      if (m) {
        Array.prototype.forEach.call(m.children, function (ch) {
          if (ch.id !== keepId && ch.style.display !== "none") {
            if (ch.dataset.taHiddenByCust !== "1") {
              ch.dataset.taPrevDisplay = ch.style.display || "";
              ch.dataset.taHiddenByCust = "1";
            }
            ch.style.display = "none";
          }
        });
      }
    }

    if (!activeTab) {
      enhanceBlogPostsTable();
      enhanceBlogPostModal();
      enhanceAdminDashboard();
      enhancePortfolioEditor();
    }

    pruneAdminUi();
  }

  var blogPostsCache = null;
  function enhanceBlogPostsTable() {
    if (!/^\/admin\/blog\/posts\/?$/i.test(window.location.pathname)) return;
    var table = document.querySelector("main table");
    if (!table) return;

    function applyThumbs(posts) {
      if (!Array.isArray(posts)) return;
      var byTitle = {};
      posts.forEach(function (p) {
        if (p && p.title) byTitle[String(p.title).trim().toLowerCase()] = p;
      });
      var rows = table.querySelectorAll("tbody tr");
      for (var i = 0; i < rows.length; i++) {
        var firstCell = rows[i].querySelector("td");
        if (!firstCell || firstCell.querySelector(".ta-blog-thumb-wrap")) continue;
        var titleText = (firstCell.textContent || "").trim().toLowerCase();
        var post = byTitle[titleText];
        var imgUrl = post && (post.cover_image || post.image || post.thumbnail || post.featured_image || "");
        var wrap = document.createElement("span");
        wrap.className = "ta-blog-thumb-wrap";
        wrap.style.cssText = "display:inline-flex;align-items:center;gap:10px;vertical-align:middle;";
        var thumbHtml = imgUrl
          ? '<img src="' + escapeHtml(imgUrl) + '" alt="" style="width:50px;height:36px;border-radius:8px;object-fit:cover;border:1px solid #e2e8f0;flex-shrink:0;" />'
          : '<span style="width:50px;height:36px;border-radius:8px;background:#fff7ed;border:1px solid #fed7aa;color:#f97316;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0;">IMG</span>';
        var origText = firstCell.textContent;
        firstCell.textContent = "";
        wrap.innerHTML = thumbHtml + '<span style="font-weight:600;color:#0f172a;">' + escapeHtml(origText) + '</span>';
        firstCell.appendChild(wrap);
      }
    }

    if (blogPostsCache) {
      applyThumbs(blogPostsCache);
      return;
    }
    fetch("/api/blog?limit=100", { headers: getAuthHeaders(), credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (d) {
        blogPostsCache = Array.isArray(d) ? d : (d.items || d.posts || []);
        applyThumbs(blogPostsCache);
      })
      .catch(function () {});
  }

  function enhanceBlogPostModal() {
    if (!/^\/admin\/blog\/posts\/?$/i.test(window.location.pathname)) {
      window.__taActiveBlogMedia = null;
      return;
    }

    if (!window.__taBlogFetchPatched) {
      window.__taBlogFetchPatched = true;
      var origFetch = window.fetch;
      window.fetch = function (input, init) {
        var urlStr = typeof input === "string" ? input : (input && input.url) || "";
        var method = ((init && init.method) || "GET").toUpperCase();
        if (
          window.__taActiveBlogMedia &&
          /\/api\/blog\/posts(\/\d+)?\/?$/i.test(urlStr) &&
          (method === "POST" || method === "PUT") &&
          init &&
          typeof init.body === "string"
        ) {
          try {
            var parsed = JSON.parse(init.body);
            parsed.banner_image_url = window.__taActiveBlogMedia.banner || "";
            parsed.gallery_images = window.__taActiveBlogMedia.gallery || [];
            init = Object.assign({}, init, { body: JSON.stringify(parsed) });
            blogPostsCache = null;
            window.__taBlogPostsAllCache = null;
          } catch (e) {}
        }
        return origFetch.call(this, input, init);
      };
    }

    var allLabels = document.querySelectorAll("div, label, span, p");
    var featuredBox = null;
    for (var i = 0; i < allLabels.length; i++) {
      if (
        allLabels[i].children.length === 0 &&
        (allLabels[i].textContent || "").trim().toUpperCase() === "FEATURED IMAGE"
      ) {
        featuredBox = allLabels[i].parentElement;
        break;
      }
    }
    if (!featuredBox) {
      window.__taActiveBlogMedia = null;
      return;
    }
    if (featuredBox.dataset.taBlogMedia === "1") return;
    featuredBox.dataset.taBlogMedia = "1";

    var modalRoot = featuredBox.closest("form") || featuredBox.parentElement;
    var titleInput = modalRoot ? modalRoot.querySelector('input[placeholder="Title"], input[type="text"]') : null;
    var state = { banner: "", gallery: [] };
    window.__taActiveBlogMedia = state;

    var box = document.createElement("div");
    box.id = "ta-blog-extra-media-box";
    box.style.cssText = "margin-top:12px;display:flex;flex-direction:column;gap:12px;";
    box.innerHTML =
      '<div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;background:#f8fafc;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
          '<span style="font-size:11.5px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:.05em;">Banner Image</span>' +
          '<button type="button" id="ta-bm-banner-clear" style="display:none;border:none;background:none;color:#dc2626;font-size:11.5px;font-weight:700;cursor:pointer;">Remove</button>' +
        '</div>' +
        '<input id="ta-bm-banner-file" type="file" accept="image/jpeg,image/png,image/webp" style="width:100%;padding:7px 10px;border:1px dashed #cbd5e1;border-radius:10px;background:#fff;font-size:12px;box-sizing:border-box;" />' +
        '<div id="ta-bm-banner-preview" style="margin-top:8px;"></div>' +
      '</div>' +
      '<div style="border:1px solid #e2e8f0;border-radius:12px;padding:12px;background:#f8fafc;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
          '<span style="font-size:11.5px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:.05em;">Multiple Gallery Images</span>' +
          '<span id="ta-bm-status" style="font-size:11.5px;color:#64748b;"></span>' +
        '</div>' +
        '<input id="ta-bm-gallery-files" type="file" accept="image/jpeg,image/png,image/webp" multiple style="width:100%;padding:7px 10px;border:1px dashed #fb923c;border-radius:10px;background:#fff7ed;font-size:12px;box-sizing:border-box;" />' +
        '<div id="ta-bm-gallery-preview" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px;margin-top:8px;"></div>' +
      '</div>';

    featuredBox.parentNode.insertBefore(box, featuredBox.nextSibling);

    var bannerPrev = box.querySelector("#ta-bm-banner-preview");
    var bannerClear = box.querySelector("#ta-bm-banner-clear");
    var galleryPrev = box.querySelector("#ta-bm-gallery-preview");
    var statusEl = box.querySelector("#ta-bm-status");

    function renderMedia() {
      if (state.banner) {
        bannerClear.style.display = "inline-block";
        bannerPrev.innerHTML = '<img src="' + escapeHtml(state.banner) + '" alt="Banner" style="width:100%;max-height:120px;object-fit:cover;border-radius:8px;border:1px solid #e2e8f0;display:block;" />';
      } else {
        bannerClear.style.display = "none";
        bannerPrev.innerHTML = "";
      }

      if (!state.gallery.length) {
        galleryPrev.innerHTML = '<div style="grid-column:1/-1;font-size:11.5px;color:#64748b;">No extra gallery images added.</div>';
        return;
      }
      galleryPrev.innerHTML = state.gallery.map(function (u, idx) {
        return (
          '<div style="border:1px solid #cbd5e1;border-radius:8px;overflow:hidden;background:#fff;">' +
            '<img src="' + escapeHtml(u) + '" alt="" style="width:100%;height:60px;object-fit:cover;display:block;" />' +
            '<div style="display:flex;justify-content:space-between;padding:3px 4px;gap:2px;">' +
              '<span>' +
                (idx > 0 ? '<button type="button" data-bm-l="' + idx + '" style="border:1px solid #e2e8f0;background:#fff;border-radius:4px;padding:1px 4px;font-size:10px;cursor:pointer;">←</button>' : '') +
                (idx < state.gallery.length - 1 ? '<button type="button" data-bm-r="' + idx + '" style="border:1px solid #e2e8f0;background:#fff;border-radius:4px;padding:1px 4px;font-size:10px;cursor:pointer;margin-left:2px;">→</button>' : '') +
              '</span>' +
              '<button type="button" data-bm-del="' + idx + '" style="border:1px solid #fecaca;background:#fef2f2;color:#dc2626;border-radius:4px;padding:1px 5px;font-size:10px;font-weight:700;cursor:pointer;">×</button>' +
            '</div>' +
          '</div>'
        );
      }).join("");

      Array.prototype.forEach.call(galleryPrev.querySelectorAll("[data-bm-l]"), function (b) {
        b.onclick = function () {
          var idx = parseInt(b.getAttribute("data-bm-l"), 10);
          var t = state.gallery[idx - 1]; state.gallery[idx - 1] = state.gallery[idx]; state.gallery[idx] = t;
          renderMedia();
        };
      });
      Array.prototype.forEach.call(galleryPrev.querySelectorAll("[data-bm-r]"), function (b) {
        b.onclick = function () {
          var idx = parseInt(b.getAttribute("data-bm-r"), 10);
          var t = state.gallery[idx + 1]; state.gallery[idx + 1] = state.gallery[idx]; state.gallery[idx] = t;
          renderMedia();
        };
      });
      Array.prototype.forEach.call(galleryPrev.querySelectorAll("[data-bm-del]"), function (b) {
        b.onclick = function () {
          var idx = parseInt(b.getAttribute("data-bm-del"), 10);
          state.gallery.splice(idx, 1);
          renderMedia();
        };
      });
    }

    function uploadBlogImg(file) {
      var fd = new FormData();
      fd.append("image", file);
      return fetch("/api/blog/posts/upload", {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: fd,
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.d.message || "Upload failed");
          return res.d.featured_image_url;
        });
    }

    bannerClear.onclick = function () {
      state.banner = "";
      renderMedia();
    };

    box.querySelector("#ta-bm-banner-file").onchange = function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) return;
      statusEl.textContent = "Uploading banner...";
      uploadBlogImg(f)
        .then(function (u) {
          state.banner = u;
          statusEl.textContent = "";
          renderMedia();
        })
        .catch(function (err) {
          statusEl.style.color = "#dc2626";
          statusEl.textContent = err.message;
        });
      ev.target.value = "";
    };

    box.querySelector("#ta-bm-gallery-files").onchange = function (ev) {
      var files = ev.target.files ? Array.prototype.slice.call(ev.target.files) : [];
      if (!files.length) return;
      statusEl.style.color = "#0f172a";
      statusEl.textContent = "Uploading " + files.length + " image(s)...";
      Promise.all(files.map(uploadBlogImg))
        .then(function (urls) {
          urls.forEach(function (u) { if (u) state.gallery.push(u); });
          statusEl.textContent = "";
          renderMedia();
        })
        .catch(function (err) {
          statusEl.style.color = "#dc2626";
          statusEl.textContent = err.message;
        });
      ev.target.value = "";
    };

    renderMedia();

    // If editing an existing post, hydrate banner_image_url & gallery_images from backend
    var initTitle = titleInput ? (titleInput.value || "").trim().toLowerCase() : "";
    if (initTitle) {
      var loadAll = window.__taBlogPostsAllCache
        ? Promise.resolve(window.__taBlogPostsAllCache)
        : fetch("/api/blog/posts/all", { headers: getAuthHeaders(), credentials: "include" })
            .then(function (r) { return r.ok ? r.json() : []; })
            .then(function (d) { window.__taBlogPostsAllCache = Array.isArray(d) ? d : []; return window.__taBlogPostsAllCache; });
      loadAll
        .then(function (list) {
          var match = list.find(function (p) { return (p.title || "").trim().toLowerCase() === initTitle; });
          if (match) {
            state.banner = match.banner_image_url || "";
            state.gallery = Array.isArray(match.gallery_images) ? match.gallery_images.slice() : [];
            renderMedia();
          }
        })
        .catch(function () {});
    }
  }

  function enhanceAdminDashboard() {
    if (!/^\/admin\/dashboard\/?$/i.test(window.location.pathname)) {
      var oldDash = document.getElementById("ta-admin-dash-extra");
      if (oldDash) oldDash.remove();
      return;
    }
    var main = getMainContainer();
    if (!main) return;
    var targetWrap = main.firstElementChild || main;
    if (document.getElementById("ta-admin-dash-extra")) return;

    var panel = document.createElement("div");
    panel.id = "ta-admin-dash-extra";
    panel.style.cssText = "margin-top:22px;display:grid;gap:20px;font-family:Inter,Poppins,sans-serif;";
    panel.innerHTML =
      '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:20px 22px;box-shadow:0 4px 16px -6px rgba(15,23,42,0.05);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;">' +
          '<div>' +
            '<h2 style="margin:0;font-size:17px;font-weight:800;color:#0f172a;">Website Content &amp; Media Hub</h2>' +
            '<p style="margin:3px 0 0;font-size:13px;color:#64748b;">Live database overview across enquiries, testimonials, logos, gallery &amp; blog.</p>' +
          '</div>' +
          '<a href="/home" target="_blank" style="padding:8px 16px;border-radius:10px;background:#0f1b4d;color:#fff;font-size:12.5px;font-weight:700;text-decoration:none;">Open Live Website ↗</a>' +
        '</div>' +
        '<div id="ta-dash-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;">' +
          '<a href="/admin/enquiries" style="text-decoration:none;padding:16px;border-radius:14px;background:linear-gradient(135deg,#fff7ed,#ffffff);border:1px solid #fed7aa;display:block;">' +
            '<div style="font-size:11.5px;font-weight:700;color:#ea580c;letter-spacing:0.04em;">ENQUIRIES</div>' +
            '<div id="ta-dc-enq" style="font-size:26px;font-weight:800;color:#0f172a;margin:6px 0 2px;">—</div>' +
            '<div style="font-size:12px;color:#64748b;">View client leads →</div>' +
          '</a>' +
          '<a href="/admin/dashboard?tab=customer-logos" style="text-decoration:none;padding:16px;border-radius:14px;background:linear-gradient(135deg,#eff6ff,#ffffff);border:1px solid #bfdbfe;display:block;">' +
            '<div style="font-size:11.5px;font-weight:700;color:#2563eb;letter-spacing:0.04em;">CUSTOMER LOGOS</div>' +
            '<div id="ta-dc-logos" style="font-size:26px;font-weight:800;color:#0f172a;margin:6px 0 2px;">—</div>' +
            '<div style="font-size:12px;color:#64748b;">Manage brands →</div>' +
          '</a>' +
          '<a href="/admin/dashboard?tab=review-videos" style="text-decoration:none;padding:16px;border-radius:14px;background:linear-gradient(135deg,#f5f3ff,#ffffff);border:1px solid #ddd6fe;display:block;">' +
            '<div style="font-size:11.5px;font-weight:700;color:#7c3aed;letter-spacing:0.04em;">REVIEW VIDEOS</div>' +
            '<div id="ta-dc-videos" style="font-size:26px;font-weight:800;color:#0f172a;margin:6px 0 2px;">—</div>' +
            '<div style="font-size:12px;color:#64748b;">Manage client stories →</div>' +
          '</a>' +
          '<a href="/admin/dashboard?tab=team-gallery" style="text-decoration:none;padding:16px;border-radius:14px;background:linear-gradient(135deg,#ecfdf5,#ffffff);border:1px solid #a7f3d0;display:block;">' +
            '<div style="font-size:11.5px;font-weight:700;color:#059669;letter-spacing:0.04em;">TEAM GALLERY PHOTOS</div>' +
            '<div id="ta-dc-gallery" style="font-size:26px;font-weight:800;color:#0f172a;margin:6px 0 2px;">—</div>' +
            '<div style="font-size:12px;color:#64748b;">Upload or reorder →</div>' +
          '</a>' +
          '<a href="/admin/blog/posts" style="text-decoration:none;padding:16px;border-radius:14px;background:linear-gradient(135deg,#fefce8,#ffffff);border:1px solid #fde68a;display:block;">' +
            '<div style="font-size:11.5px;font-weight:700;color:#d97706;letter-spacing:0.04em;">BLOG POSTS</div>' +
            '<div id="ta-dc-blogs" style="font-size:26px;font-weight:800;color:#0f172a;margin:6px 0 2px;">—</div>' +
            '<div style="font-size:12px;color:#64748b;">Edit articles →</div>' +
          '</a>' +
        '</div>' +
      '</div>' +
      '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:18px 22px;box-shadow:0 4px 16px -6px rgba(15,23,42,0.05);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">' +
        '<span style="font-size:14px;font-weight:700;color:#0f172a;">Quick Actions</span>' +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
          '<a href="/admin/portfolio" style="padding:8px 15px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;color:#0f172a;font-size:12.5px;font-weight:600;text-decoration:none;">+ Portfolio Project</a>' +
          '<a href="/admin/jobs" style="padding:8px 15px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;color:#0f172a;font-size:12.5px;font-weight:600;text-decoration:none;">+ Job Opening</a>' +
          '<a href="/admin/testimonials" style="padding:8px 15px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;color:#0f172a;font-size:12.5px;font-weight:600;text-decoration:none;">+ Testimonial</a>' +
          '<a href="/admin/dashboard?tab=team-gallery" style="padding:8px 15px;border-radius:10px;background:linear-gradient(135deg,#f97316,#fb923c);color:#fff;font-size:12.5px;font-weight:700;text-decoration:none;">+ Upload Gallery Photos</a>' +
        '</div>' +
      '</div>';

    targetWrap.appendChild(panel);

    fetch("/api/admin/enquiries", { headers: getAuthHeaders(), credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (d) {
        var el = document.getElementById("ta-dc-enq");
        if (el) el.textContent = String(Array.isArray(d) ? d.length : (d.total || (d.items && d.items.length) || 0));
      }).catch(function () {});

    fetch("/api/settings/customer-logos")
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (d) {
        var el = document.getElementById("ta-dc-logos");
        if (el) el.textContent = String((d.items && d.items.length) || 0);
      }).catch(function () {});

    fetch("/api/settings/review-videos")
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (d) {
        var el = document.getElementById("ta-dc-videos");
        if (el) el.textContent = String((d.items && d.items.length) || 0);
      }).catch(function () {});

    fetch("/api/settings/team-gallery")
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (d) {
        var total = ((d.clientsMeetUp && d.clientsMeetUp.length) || 0) +
          ((d.specialDay && d.specialDay.length) || 0) +
          ((d.teamOuting && d.teamOuting.length) || 0);
        var el = document.getElementById("ta-dc-gallery");
        if (el) el.textContent = String(total);
      }).catch(function () {});

    fetch("/api/blog?limit=100", { headers: getAuthHeaders(), credentials: "include" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (d) {
        var el = document.getElementById("ta-dc-blogs");
        if (el) el.textContent = String(Array.isArray(d) ? d.length : ((d.items && d.items.length) || 0));
      }).catch(function () {});
  }

  var HIDDEN_SIDEBAR_LABELS = {
    "user roles": true,
    "add lead": true,
    "assign leads": true,
    "bulk upload": true,
    "tasks 2 do": true,
    "task performance": true,
  };

  var HIDDEN_MODAL_LABELS = {
    "jobs": true,
    "leads": true,
    "add lead": true,
    "bulk upload": true,
    "task performance": true,
    "assign leads": true,
    "tasks 2 do": true,
  };

  function enhancePortfolioEditor() {
    if (!/^\/admin\/portfolio\/(new|[^/]+)\/?$/i.test(window.location.pathname)) return;
    if (document.getElementById("ta-port-cat-select")) return;

    var labels = document.querySelectorAll("label");
    var catInput = null;
    for (var i = 0; i < labels.length; i++) {
      if ((labels[i].textContent || "").trim().toLowerCase() === "category") {
        var parent = labels[i].parentElement;
        if (parent) catInput = parent.querySelector("input");
        if (catInput) break;
      }
    }
    if (!catInput || !catInput.parentNode) return;

    var select = document.createElement("select");
    select.id = "ta-port-cat-select";
    select.style.cssText =
      "width:100%;padding:9px 12px;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc;color:#0f172a;font-size:13.5px;font-weight:600;margin-bottom:8px;outline:none;cursor:pointer;";

    var options = [
      "Custom",
      "Web Development",
      "Mobile Application",
      "Ecommerce",
      "ERP",
      "CRM",
      "UI/UX Design",
      "Digital Marketing",
      "AI & Automation",
      "SaaS Platform",
      "Custom Web Solution",
    ];
    options.forEach(function (opt) {
      var o = document.createElement("option");
      o.value = opt;
      o.textContent = opt === "Custom" ? "Custom (or type below)" : opt;
      select.appendChild(o);
    });

    var currentVal = (catInput.value || "").trim();
    if (options.indexOf(currentVal) !== -1) {
      select.value = currentVal;
    } else {
      select.value = "Custom";
    }

    var nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    select.addEventListener("change", function () {
      var val = select.value;
      if (nativeSetter) {
        nativeSetter.call(catInput, val);
      } else {
        catInput.value = val;
      }
      catInput.dispatchEvent(new Event("input", { bubbles: true }));
      catInput.dispatchEvent(new Event("change", { bubbles: true }));
      if (val === "Custom") {
        catInput.focus();
      }
    });

    catInput.parentNode.insertBefore(select, catInput);
  }

  function pruneAdminUi() {
    var navItems = document.querySelectorAll("aside a, nav a, aside button, nav button");
    for (var i = 0; i < navItems.length; i++) {
      var el = navItems[i];
      if (el.id === "ta-admin-cust-nav") continue;
      var txt = (el.textContent || "").trim().toLowerCase();
      if (HIDDEN_SIDEBAR_LABELS[txt] && el.style.display !== "none") {
        el.style.display = "none";
      }
    }

    var modalLabels = document.querySelectorAll('[role="dialog"] label, .fixed label');
    for (var j = 0; j < modalLabels.length; j++) {
      var lbl = modalLabels[j];
      var ltxt = (lbl.textContent || "").trim().toLowerCase();
      if (HIDDEN_MODAL_LABELS[ltxt]) {
        var cb = lbl.querySelector('input[type="checkbox"]');
        if (cb && cb.checked) {
          cb.click();
        }
        if (lbl.style.display !== "none") {
          lbl.style.display = "none";
        }
      }
    }
  }

  var obs = new MutationObserver(injectSidebarButton);
  obs.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("DOMContentLoaded", injectSidebarButton);
  window.addEventListener("popstate", function () {
    var activeTab = getActiveCustomTab();
    if (activeTab === "customer-logos") {
      renderFullPage();
    } else if (activeTab === "review-videos") {
      renderVideosPage();
    } else if (activeTab === "team-gallery") {
      renderGalleryPage();
    } else if (activeTab === "products") {
      renderProductsPage();
    } else {
      hideCustomPage();
    }
  });
})();
