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

  function getActiveCustomTab() {
    var tab = new URLSearchParams(window.location.search).get("tab");
    if (tab === "customer-logos" || tab === "review-videos") return tab;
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
    ["ta-admin-cust-nav", "ta-admin-video-nav"].forEach(function (id) {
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
      if (el.id !== "ta-admin-cust-nav" && el.id !== "ta-admin-video-nav" && /bg-orange|from-orange|bg-\[#f|text-white/i.test(el.className)) {
        if (el.dataset.taPrevStyle === undefined) {
          el.dataset.taPrevStyle = el.style.cssText || "";
        }
        el.style.background = "transparent";
        el.style.backgroundImage = "none";
        el.style.color = "#475569";
        el.style.boxShadow = "none";
      }
    });
    ["ta-admin-cust-nav", "ta-admin-video-nav"].forEach(function (id) {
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
      "padding:24px 28px 40px;max-width:1280px;margin:0 auto;font-family:Inter,Poppins,sans-serif;";

    page.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-bottom:22px;">' +
      '<div>' +
      '<h1 style="margin:0;font-size:24px;font-weight:800;color:#0f172a;letter-spacing:-0.02em;">Customer Logos</h1>' +
      '<p style="margin:4px 0 0;font-size:13.5px;color:#64748b;">Add, reorder, or remove client logos showcased on the Home page (100% synced with MySQL).</p>' +
      "</div>" +
      '<div style="display:flex;align-items:center;gap:10px;">' +
      '<span id="ta-cust-count-badge" style="padding:6px 14px;border-radius:999px;background:#fff7ed;color:#ea580c;border:1px solid #fed7aa;font-size:12.5px;font-weight:700;">Loading...</span>' +
      '<a href="/home" target="_blank" style="padding:8px 16px;border-radius:10px;background:#0f1b4d;color:#fff;font-size:13px;font-weight:600;text-decoration:none;">View on /home ↗</a>' +
      "</div>" +
      "</div>" +
      '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:20px 22px;box-shadow:0 4px 16px -6px rgba(15,23,42,0.06);margin-bottom:22px;">' +
      '<div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:12px;">Add New Customer Logo</div>' +
      '<form id="ta-cust-form" style="display:grid;grid-template-columns:1.2fr 1.3fr 1fr auto;gap:12px;align-items:center;">' +
      '<input id="ta-cust-name" type="text" placeholder="Client / Brand Name (e.g. Acme Corp)" style="padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;font-size:13.5px;outline:none;" />' +
      '<input id="ta-cust-url" type="text" placeholder="Or paste Logo Image URL" style="padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;font-size:13.5px;outline:none;" />' +
      '<label style="display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 14px;border-radius:10px;border:1.5px dashed #f97316;background:#fff7ed;color:#ea580c;font-size:13px;font-weight:700;cursor:pointer;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;">' +
      '<span id="ta-cust-file-label">Upload Logo File</span>' +
      '<input id="ta-cust-file" type="file" accept="image/*" style="display:none;" />' +
      "</label>" +
      '<button type="submit" id="ta-cust-submit" style="background:linear-gradient(135deg,#f97316,#fb923c);color:#fff;border:none;border-radius:10px;padding:11px 20px;font-weight:700;font-size:13.5px;cursor:pointer;box-shadow:0 6px 16px -4px rgba(249,115,22,0.4);">+ Add Logo</button>' +
      "</form>" +
      '<div id="ta-cust-status" style="margin-top:10px;font-size:13px;font-weight:600;min-height:18px;"></div>' +
      "</div>" +
      '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:20px 22px;box-shadow:0 4px 16px -6px rgba(15,23,42,0.06);">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">' +
      '<div style="font-size:14px;font-weight:700;color:#0f172a;">Published Logos (Split Automatically Into 2 Alternating Lines)</div>' +
      '<div style="font-size:12px;color:#64748b;">Use arrows to adjust display order</div>' +
      "</div>" +
      '<div id="ta-cust-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px;"></div>' +
      "</div>";

    main.appendChild(page);

    var fileInput = document.getElementById("ta-cust-file");
    var fileLabel = document.getElementById("ta-cust-file-label");
    var urlInput = document.getElementById("ta-cust-url");
    var statusEl = document.getElementById("ta-cust-status");
    var gridEl = document.getElementById("ta-cust-grid");
    var countBadge = document.getElementById("ta-cust-count-badge");

    fileInput.onchange = function () {
      var f = fileInput.files && fileInput.files[0];
      fileLabel.textContent = f ? f.name : "Upload Logo File";
      urlInput.disabled = !!f;
    };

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

    document.getElementById("ta-cust-form").onsubmit = function (e) {
      e.preventDefault();
      var nameVal = document.getElementById("ta-cust-name").value.trim();
      var urlVal = urlInput.value.trim();
      var f = fileInput.files && fileInput.files[0];
      if (!nameVal) {
        setStatus("Please enter a client / brand name.", true);
        return;
      }
      if (!f && !urlVal) {
        setStatus("Please upload a logo image or paste an image URL.", true);
        return;
      }
      var fd = new FormData();
      fd.append("name", nameVal);
      if (f) fd.append("image", f);
      else fd.append("logo", urlVal);

      setStatus("Saving logo to database...", false);
      fetch("/api/settings/customer-logos", {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: fd,
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.d.message || "Save failed");
          document.getElementById("ta-cust-name").value = "";
          urlInput.value = "";
          urlInput.disabled = false;
          fileInput.value = "";
          fileLabel.textContent = "Upload Logo File";
          setStatus('"' + nameVal + '" added and synced to database!', false);
          renderItems(res.d.items || []);
        })
        .catch(function (err) {
          setStatus(err.message, true);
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
      "padding:24px 28px 40px;max-width:1280px;margin:0 auto;font-family:Inter,Poppins,sans-serif;";

    page.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-bottom:22px;">' +
      '<div>' +
      '<h1 style="margin:0;font-size:24px;font-weight:800;color:#0f172a;letter-spacing:-0.02em;">Review Videos</h1>' +
      '<p style="margin:4px 0 0;font-size:13.5px;color:#64748b;">Upload client review videos (.mp4 / .webm / .mov) for the /home video slider (100% synced with MySQL).</p>' +
      "</div>" +
      '<div style="display:flex;align-items:center;gap:10px;">' +
      '<span id="ta-vid-count-badge" style="padding:6px 14px;border-radius:999px;background:#fff7ed;color:#ea580c;border:1px solid #fed7aa;font-size:12.5px;font-weight:700;">Loading...</span>' +
      '<a href="/home" target="_blank" style="padding:8px 16px;border-radius:10px;background:#0f1b4d;color:#fff;font-size:13px;font-weight:600;text-decoration:none;">View on /home ↗</a>' +
      "</div>" +
      "</div>" +
      '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:20px 22px;box-shadow:0 4px 16px -6px rgba(15,23,42,0.06);margin-bottom:22px;">' +
      '<div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:12px;">Upload New Client Review Video</div>' +
      '<form id="ta-vid-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;align-items:center;">' +
      '<input id="ta-vid-name" type="text" placeholder="Client Name (e.g. Rahul Mehta)" style="padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;font-size:13.5px;outline:none;" />' +
      '<input id="ta-vid-role" type="text" placeholder="Role / Company (e.g. CEO, Tech)" style="padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;font-size:13.5px;outline:none;" />' +
      '<input id="ta-vid-dur" type="text" placeholder="Duration (e.g. 01:24)" value="01:15" style="padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;font-size:13.5px;outline:none;" />' +
      '<input id="ta-vid-url" type="text" placeholder="Or paste Video URL (.mp4)" style="padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;font-size:13.5px;outline:none;" />' +
      '<label style="display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 14px;border-radius:10px;border:1.5px dashed #f97316;background:#fff7ed;color:#ea580c;font-size:13px;font-weight:700;cursor:pointer;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;">' +
      '<span id="ta-vid-file-label">Upload Video (.mp4)</span>' +
      '<input id="ta-vid-file" type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v" style="display:none;" />' +
      "</label>" +
      '<label style="display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 14px;border-radius:10px;border:1.5px dashed #94a3b8;background:#f8fafc;color:#334155;font-size:13px;font-weight:600;cursor:pointer;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;">' +
      '<span id="ta-vid-poster-label">Poster Thumbnail (Optional)</span>' +
      '<input id="ta-vid-poster" type="file" accept="image/*" style="display:none;" />' +
      "</label>" +
      '<button type="submit" style="background:linear-gradient(135deg,#f97316,#fb923c);color:#fff;border:none;border-radius:10px;padding:11px 20px;font-weight:700;font-size:13.5px;cursor:pointer;box-shadow:0 6px 16px -4px rgba(249,115,22,0.4);">+ Add Video</button>' +
      "</form>" +
      '<div id="ta-vid-status" style="margin-top:10px;font-size:13px;font-weight:600;min-height:18px;"></div>' +
      "</div>" +
      '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:20px 22px;box-shadow:0 4px 16px -6px rgba(15,23,42,0.06);">' +
      '<div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:16px;">Published Review Videos</div>' +
      '<div id="ta-vid-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;"></div>' +
      "</div>";

    main.appendChild(page);

    var vidInput = document.getElementById("ta-vid-file");
    var vidLabel = document.getElementById("ta-vid-file-label");
    var posterInput = document.getElementById("ta-vid-poster");
    var posterLabel = document.getElementById("ta-vid-poster-label");
    var urlInput = document.getElementById("ta-vid-url");
    var statusEl = document.getElementById("ta-vid-status");
    var gridEl = document.getElementById("ta-vid-grid");
    var countBadge = document.getElementById("ta-vid-count-badge");

    vidInput.onchange = function () {
      var f = vidInput.files && vidInput.files[0];
      vidLabel.textContent = f ? f.name : "Upload Video (.mp4)";
      urlInput.disabled = !!f;
    };
    posterInput.onchange = function () {
      var f = posterInput.files && posterInput.files[0];
      posterLabel.textContent = f ? f.name : "Poster Thumbnail (Optional)";
    };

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
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<div><div style="font-size:13.5px;font-weight:700;color:#0f172a;">' + escapeHtml(item.clientName) + "</div>" +
          '<div style="font-size:11.5px;color:#64748b;">' + escapeHtml(item.role) + " · " + escapeHtml(item.duration || "01:00") + "</div></div>" +
          '<button type="button" data-act="del" style="border:1px solid #fecaca;background:#fef2f2;color:#dc2626;border-radius:8px;padding:5px 10px;cursor:pointer;font-size:12px;font-weight:700;">Delete</button>' +
          "</div>";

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

    document.getElementById("ta-vid-form").onsubmit = function (e) {
      e.preventDefault();
      var cname = document.getElementById("ta-vid-name").value.trim();
      var roleVal = document.getElementById("ta-vid-role").value.trim();
      var durVal = document.getElementById("ta-vid-dur").value.trim() || "01:15";
      var urlVal = urlInput.value.trim();
      var vf = vidInput.files && vidInput.files[0];
      var pf = posterInput.files && posterInput.files[0];

      if (!cname) { setStatus("Please enter client name.", true); return; }
      if (!vf && !urlVal) { setStatus("Please upload a video file or paste a video URL.", true); return; }

      var fd = new FormData();
      fd.append("clientName", cname);
      fd.append("role", roleVal || "Verified Client");
      fd.append("duration", durVal);
      if (vf) fd.append("video", vf);
      else fd.append("videoUrl", urlVal);
      if (pf) fd.append("poster_file", pf);

      setStatus("Uploading video to server...", false);
      fetch("/api/settings/review-videos", {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: fd,
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.d.message || "Upload failed");
          document.getElementById("ta-vid-name").value = "";
          document.getElementById("ta-vid-role").value = "";
          urlInput.value = "";
          urlInput.disabled = false;
          vidInput.value = "";
          vidLabel.textContent = "Upload Video (.mp4)";
          posterInput.value = "";
          posterLabel.textContent = "Poster Thumbnail (Optional)";
          setStatus("Video uploaded and synced to database!", false);
          renderVideos(res.d.items || []);
        })
        .catch(function (err) { setStatus(err.message, true); });
    };
  }

  function injectSidebarButton() {
    if (!window.location.pathname.startsWith("/admin")) return;

    var links = document.querySelectorAll("aside a, nav a, aside button, nav button");
    var anchor = null;
    for (var i = 0; i < links.length; i++) {
      if ((links[i].textContent || "").trim() === "Testimonials") {
        anchor = links[i];
        break;
      }
    }
    if (!anchor || !anchor.parentNode) return;

    if (!document.getElementById("ta-admin-cust-nav")) {
      var btn = document.createElement("button");
      btn.id = "ta-admin-cust-nav";
      btn.type = "button";
      btn.className = anchor.className
        .replace(/\b(bg-orange-\S+|from-orange-\S+|to-orange-\S+|text-white|shadow-\S+)\b/g, "")
        .trim();
      btn.style.display = "flex";
      btn.style.alignItems = "center";
      btn.style.gap = "12px";
      btn.style.width = "100%";
      btn.style.textAlign = "left";
      btn.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>' +
        "<span>Customer Logos</span>";

      btn.onclick = function (e) {
        e.preventDefault();
        var url = new URL(window.location.href);
        url.searchParams.set("tab", "customer-logos");
        window.history.replaceState({}, "", url.pathname + url.search);
        renderFullPage();
      };

      anchor.parentNode.insertBefore(btn, anchor.nextSibling);

      if (!document.getElementById("ta-admin-video-nav")) {
        var vbtn = document.createElement("button");
        vbtn.id = "ta-admin-video-nav";
        vbtn.type = "button";
        vbtn.className = btn.className;
        vbtn.style.display = "flex";
        vbtn.style.alignItems = "center";
        vbtn.style.gap = "12px";
        vbtn.style.width = "100%";
        vbtn.style.textAlign = "left";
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
        anchor.parentNode.insertBefore(vbtn, btn.nextSibling);
      }

      // Restore normal React view whenever any other sidebar item is clicked
      document.addEventListener(
        "click",
        function (ev) {
          var target = ev.target && ev.target.closest("aside a, nav a, aside button, nav button");
          if (target && target.id !== "ta-admin-cust-nav" && target.id !== "ta-admin-video-nav") {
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
    if (activeTab === "customer-logos" && !document.getElementById("ta-admin-cust-page")) {
      renderFullPage();
    } else if (activeTab === "review-videos" && !document.getElementById("ta-admin-video-page")) {
      renderVideosPage();
    }

    pruneAdminUi();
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
    } else {
      hideCustomPage();
    }
  });
})();
