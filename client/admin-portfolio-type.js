(function () {
  if (typeof window === "undefined") return;

  var projectTypeById = {};
  var projectTypeByTitle = {};
  var currentEditType = "website";
  var activeListFilter = "all"; // 'all' | 'website' | 'mobile_app'
  var isApplyingDom = false;
  var scheduled = false;

  function normalizeType(v) {
    var s = String(v || "").trim().toLowerCase();
    if (
      s === "mobile_app" ||
      s === "mobile-app" ||
      s === "mobile app" ||
      s === "mobile application" ||
      s === "mobile"
    ) {
      return "mobile_app";
    }
    return "website";
  }

  function cacheList(list) {
    if (!Array.isArray(list)) return;
    list.forEach(function (item) {
      if (!item) return;
      var t = normalizeType(item.project_type);
      if (item.id != null) {
        projectTypeById[String(item.id)] = t;
      }
      if (item.title) {
        var key = String(item.title).trim().toLowerCase();
        if (!projectTypeByTitle[key]) {
          projectTypeByTitle[key] = [t];
        } else {
          projectTypeByTitle[key].push(t);
        }
      }
    });
  }

  // Intercept fetch to capture project_type on GET and inject project_type on POST/PUT
  var origFetch = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var method = (
      (init && init.method) ||
      (typeof input !== "string" && input && input.method) ||
      "GET"
    ).toUpperCase();

    if (url.indexOf("/api/portfolio") !== -1) {
      if ((method === "POST" || method === "PUT") && !/\/reorder/i.test(url) && !/\/status/i.test(url)) {
        var selectEl = document.getElementById("ta-admin-project-type");
        var chosenType = selectEl ? normalizeType(selectEl.value) : normalizeType(currentEditType);
        if (init && init.body instanceof FormData) {
          init.body.set("project_type", chosenType);
        } else if (init && typeof init.body === "string") {
          try {
            var parsed = JSON.parse(init.body);
            parsed.project_type = chosenType;
            init.body = JSON.stringify(parsed);
          } catch (e) {}
        }
      }
    }

    return origFetch.apply(this, arguments).then(function (res) {
      if (url.indexOf("/api/portfolio") !== -1 && res && res.clone) {
        try {
          res
            .clone()
            .json()
            .then(function (data) {
              if (Array.isArray(data)) {
                projectTypeByTitle = {};
                cacheList(data);
                scheduleEnhance();
              } else if (data && data.id != null) {
                var t = normalizeType(data.project_type);
                projectTypeById[String(data.id)] = t;
                currentEditType = t;
                var sel = document.getElementById("ta-admin-project-type");
                if (sel) sel.value = t;
                scheduleEnhance();
              }
            })
            .catch(function () {});
        } catch (e) {}
      }
      return res;
    });
  };

  function getEditIdFromPath() {
    var m = window.location.pathname.match(/^\/admin\/portfolio\/(?:edit\/)?(\d+)\/?$/i);
    return m ? m[1] : null;
  }

  function injectEditorTypeDropdown() {
    var path = window.location.pathname;
    if (!/^\/admin\/portfolio\/(new|(?:edit\/)?\d+)\/?$/i.test(path)) return;
    if (document.getElementById("ta-admin-project-type-wrap")) return;

    var labels = Array.prototype.slice.call(document.querySelectorAll("label"));
    var titleLabel = labels.find(function (l) {
      return /project\s*title/i.test(l.textContent || "");
    });
    if (!titleLabel) return;

    var titleFieldWrap = titleLabel.parentElement;
    if (!titleFieldWrap || !titleFieldWrap.parentElement) return;
    var gridParent = titleFieldWrap.parentElement;

    var editId = getEditIdFromPath();
    if (!editId) {
      currentEditType = "website";
    } else if (projectTypeById[editId]) {
      currentEditType = projectTypeById[editId];
    }

    var wrap = document.createElement("div");
    wrap.id = "ta-admin-project-type-wrap";
    wrap.style.gridColumn = "1 / -1";
    wrap.style.marginBottom = "4px";

    var label = document.createElement("label");
    label.setAttribute("for", "ta-admin-project-type");
    label.textContent = "Project Type *";
    label.style.display = "block";
    label.style.fontSize = "14px";
    label.style.fontWeight = "600";
    label.style.color = "#0f172a";
    label.style.marginBottom = "8px";

    var select = document.createElement("select");
    select.id = "ta-admin-project-type";
    select.name = "project_type";
    select.style.width = "100%";
    select.style.padding = "10px 14px";
    select.style.borderRadius = "10px";
    select.style.border = "1px solid #cbd5e1";
    select.style.backgroundColor = "#ffffff";
    select.style.color = "#0f172a";
    select.style.fontSize = "14px";
    select.style.fontWeight = "500";
    select.style.outline = "none";
    select.style.cursor = "pointer";

    var optWeb = document.createElement("option");
    optWeb.value = "website";
    optWeb.textContent = "Website";

    var optApp = document.createElement("option");
    optApp.value = "mobile_app";
    optApp.textContent = "Mobile Application";

    select.appendChild(optWeb);
    select.appendChild(optApp);
    select.value = currentEditType;

    select.addEventListener("change", function () {
      currentEditType = normalizeType(select.value);
    });

    var hint = document.createElement("p");
    hint.textContent =
      "Choose whether this project appears under Website Work or Mobile Applications.";
    hint.style.margin = "6px 0 0";
    hint.style.fontSize = "12px";
    hint.style.color = "#64748b";

    wrap.appendChild(label);
    wrap.appendChild(select);
    wrap.appendChild(hint);

    gridParent.insertBefore(wrap, titleFieldWrap);
  }

  var fetchingAll = false;
  function enhancePortfolioList() {
    var path = window.location.pathname;
    if (!/^\/admin\/portfolio\/?$/i.test(path)) return;

    var table = document.querySelector("table");
    if (!table) return;

    if (Object.keys(projectTypeById).length === 0 && !fetchingAll) {
      fetchingAll = true;
      var token =
        localStorage.getItem("admin_token") ||
        localStorage.getItem("token") ||
        localStorage.getItem("auth_token") ||
        "";
      var headers = { Accept: "application/json" };
      if (token) headers["Authorization"] = "Bearer " + token;
      origFetch("/api/portfolio/all", { headers: headers, credentials: "include" })
        .then(function (r) {
          return r.ok ? r.json() : [];
        })
        .then(function (list) {
          fetchingAll = false;
          if (Array.isArray(list)) {
            projectTypeByTitle = {};
            cacheList(list);
            runSafeEnhance();
          }
        })
        .catch(function () {
          fetchingAll = false;
        });
    } else {
      applyBadgesAndFilter(table);
    }
  }

  function applyBadgesAndFilter(table) {
    if (!document.getElementById("ta-admin-pt-filter-bar")) {
      var bar = document.createElement("div");
      bar.id = "ta-admin-pt-filter-bar";
      bar.style.display = "flex";
      bar.style.flexWrap = "wrap";
      bar.style.gap = "8px";
      bar.style.marginBottom = "14px";
      bar.style.alignItems = "center";

      var lbl = document.createElement("span");
      lbl.textContent = "Project Type:";
      lbl.style.fontSize = "13px";
      lbl.style.fontWeight = "600";
      lbl.style.color = "#475569";
      lbl.style.marginRight = "4px";
      bar.appendChild(lbl);

      [
        { id: "all", label: "All Projects" },
        { id: "website", label: "Website" },
        { id: "mobile_app", label: "Mobile Application" },
      ].forEach(function (item) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.ptFilter = item.id;
        btn.textContent = item.label;
        btn.style.padding = "6px 14px";
        btn.style.borderRadius = "999px";
        btn.style.fontSize = "13px";
        btn.style.fontWeight = "600";
        btn.style.cursor = "pointer";
        btn.style.border = "1px solid #e2e8f0";
        btn.style.transition = "all 0.15s ease";
        btn.addEventListener("click", function () {
          activeListFilter = item.id;
          runSafeEnhance();
        });
        bar.appendChild(btn);
      });

      var tableWrap = table.parentElement;
      if (tableWrap && tableWrap.parentElement) {
        tableWrap.parentElement.insertBefore(bar, tableWrap);
      }
    }

    var filterBtns = document.querySelectorAll("#ta-admin-pt-filter-bar button[data-pt-filter]");
    filterBtns.forEach(function (btn) {
      var isAct = btn.dataset.ptFilter === activeListFilter;
      if (btn.dataset.ptActive !== String(isAct)) {
        btn.dataset.ptActive = String(isAct);
        btn.style.background = isAct ? "#f97316" : "#ffffff";
        btn.style.color = isAct ? "#ffffff" : "#334155";
        btn.style.borderColor = isAct ? "#f97316" : "#cbd5e1";
      }
    });

    // Detect the "Title" column index dynamically from <thead> (fallback to 3)
    var titleColIdx = 3;
    var ths = table.querySelectorAll("thead th");
    for (var hi = 0; hi < ths.length; hi++) {
      if (/^\s*title\s*$/i.test(ths[hi].textContent || "")) {
        titleColIdx = hi;
        break;
      }
    }

    var seenTitleCount = {};
    var rows = table.querySelectorAll("tbody tr");
    rows.forEach(function (tr) {
      var rowType = "website";
      var editLink = tr.querySelector('a[href*="/admin/portfolio/"]');
      var idMatch = editLink && (editLink.getAttribute("href") || "").match(/(\d+)/);
      var cells = tr.querySelectorAll("td");
      var titleTd = cells[titleColIdx] || cells[3] || cells[2];

      if (idMatch && projectTypeById[idMatch[1]]) {
        rowType = projectTypeById[idMatch[1]];
      } else if (titleTd) {
        var clone = titleTd.cloneNode(true);
        var existingBadgeInClone = clone.querySelector(".ta-admin-pt-badge");
        if (existingBadgeInClone) existingBadgeInClone.remove();
        var titleKey = (clone.textContent || "").trim().toLowerCase();
        var typesForTitle = projectTypeByTitle[titleKey];
        if (typesForTitle && typesForTitle.length > 0) {
          var idx = seenTitleCount[titleKey] || 0;
          seenTitleCount[titleKey] = idx + 1;
          rowType = typesForTitle[Math.min(idx, typesForTitle.length - 1)];
        }
      }

      var targetDisplay =
        activeListFilter === "all" || activeListFilter === rowType ? "" : "none";
      if (tr.style.display !== targetDisplay) {
        tr.style.display = targetDisplay;
      }

      if (titleTd) {
        var badge = titleTd.querySelector(".ta-admin-pt-badge");
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "ta-admin-pt-badge";
          badge.style.display = "inline-flex";
          badge.style.alignItems = "center";
          badge.style.marginLeft = "8px";
          badge.style.padding = "2px 8px";
          badge.style.borderRadius = "999px";
          badge.style.fontSize = "11px";
          badge.style.fontWeight = "600";
          titleTd.appendChild(badge);
        }
        if (badge.dataset.ptApplied !== rowType) {
          badge.dataset.ptApplied = rowType;
          badge.textContent = rowType === "mobile_app" ? "Mobile App" : "Website";
          badge.style.background = rowType === "mobile_app" ? "#fff7ed" : "#eff6ff";
          badge.style.color = rowType === "mobile_app" ? "#ea580c" : "#1d4ed8";
          badge.style.border =
            rowType === "mobile_app" ? "1px solid #fed7aa" : "1px solid #bfdbfe";
        }
      }
    });
  }

  function runSafeEnhance() {
    if (isApplyingDom) return;
    isApplyingDom = true;
    observer.disconnect();
    try {
      injectEditorTypeDropdown();
      enhancePortfolioList();
    } finally {
      observer.observe(document.body, { childList: true, subtree: true });
      isApplyingDom = false;
    }
  }

  function scheduleEnhance() {
    if (scheduled || isApplyingDom) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      runSafeEnhance();
    });
  }

  var observer = new MutationObserver(function () {
    if (!isApplyingDom) {
      scheduleEnhance();
    }
  });

  function start() {
    observer.observe(document.body, { childList: true, subtree: true });
    runSafeEnhance();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
