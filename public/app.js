(() => {
  "use strict";

  /* ================= helpers ================= */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const state = { user: null, categories: [], warnDays: 90, stores: [] };
  let routeToken = 0;

  const ICONS = {
    dashboard: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
    items: '<svg viewBox="0 0 24 24"><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>',
    in: '<svg viewBox="0 0 24 24"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/></svg>',
    out: '<svg viewBox="0 0 24 24"><path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M4 21h16"/></svg>',
    transfers: '<svg viewBox="0 0 24 24"><path d="M7 16V4m0 0L3 8m4-4l4 4m6 4v12m0 0l4-4m-4 4l-4-4"/></svg>',
    po: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>',
    reports: '<svg viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="M7 16l4-4 4 2 5-6"/></svg>',
    stocktake: '<svg viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    history: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    suppliers: '<svg viewBox="0 0 24 24"><path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    barcode: '<svg viewBox="0 0 24 24"><path d="M3 5v14M7 5v14M11 5v14M15 5v14M17 5v14M21 5v14"/></svg>',
    camera: '<svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    print: '<svg viewBox="0 0 24 24"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    indent: '<svg viewBox="0 0 24 24"><path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z"/><path d="m9 10 3-3 3 3"/><path d="M12 7v8"/><path d="M8 17h8"/></svg>',
    returns: '<svg viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>',
    data: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
    dashboards: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 16v-4"/><path d="M12 16V8"/><path d="M16 16v-6"/></svg>',
  };
  const LOGO = '<span class="logo"><svg viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="#fff"/></svg></span>';

  const fmtDay = (d) =>
    d ? new Date(d + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "—";
  const fmtTime = (s) =>
    s ? new Date(s.replace(" ", "T") + "Z").toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";
  const daysUntil = (d) => Math.round((new Date(d + "T00:00:00") - new Date(new Date().toDateString())) / 864e5);
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const fmtMoney = (n) => (n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function statusBadge(s) {
    const label = { ok: "In stock", low: "Low stock", out: "Out of stock" }[s] || s;
    return `<span class="badge ${s}">${label}</span>`;
  }
  function expiryBadge(d) {
    if (!d) return '<span class="muted">—</span>';
    const n = daysUntil(d);
    if (n < 0) return `<span class="badge expired">Expired ${fmtDay(d)}</span>`;
    if (n <= state.warnDays) return `<span class="badge soon" title="${fmtDay(d)}">${n === 0 ? "Expires today" : "In " + plural(n, "day")} · ${fmtDay(d)}</span>`;
    return fmtDay(d);
  }
  function typeBadge(t) {
    const m = {
      in: ["in", "Received"],
      out: ["outmv", "Issued"],
      adjust: ["adjust", "Adjusted"],
      writeoff: ["writeoff", "Written off"],
      transfer: ["transfer", "Transferred"],
      return: ["ok", "Ward Returned"],
    }[t] || ["adjust", t];
    return `<span class="badge ${m[0]}">${m[1]}</span>`;
  }
  function poBadge(s) {
    const label = { draft: "Draft", ordered: "Ordered", partially_received: "Partially received", received: "Received", cancelled: "Cancelled" }[s] || s;
    return `<span class="badge ${s}">${label}</span>`;
  }
  function indentPriorityBadge(p) {
    const m = {
      routine: ["adjust", "Routine"],
      urgent: ["urgent", "⚡ Urgent"],
      stat: ["stat", "🚨 STAT Emergency"],
    }[p] || ["adjust", p];
    return `<span class="badge ${m[0]}">${m[1]}</span>`;
  }
  function indentStatusBadge(s) {
    const m = {
      pending: ["soon", "Pending Central Pharmacy"],
      dispensed: ["ok", "Dispensed (FEFO)"],
      fulfilled: ["ok", "Fulfilled (FEFO)"],
      partially_dispensed: ["low", "Partially Dispensed (Shortage)"],
      cancelled: ["expired", "Cancelled"],
    }[s] || ["adjust", s];
    return `<span class="badge ${m[0]}">${m[1]}</span>`;
  }

  async function api(path, opts = {}) {
    const res = await fetch("/api" + path, {
      method: opts.method || "GET",
      headers: opts.body ? { "Content-Type": "application/json" } : undefined,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      credentials: "same-origin",
    });
    let data = null;
    try { data = await res.json(); } catch { /* no body */ }
    if (res.status === 401 && path !== "/login") {
      state.user = null;
      showLogin();
      throw new Error("Please sign in.");
    }
    if (!res.ok) throw new Error((data && data.error) || "Request failed.");
    return data;
  }

  function toast(msg, isError) {
    const el = document.createElement("div");
    el.className = "toast" + (isError ? " err" : "");
    el.textContent = msg;
    $("#toasts").appendChild(el);
    setTimeout(() => el.remove(), isError ? 5000 : 3000);
  }

  const formData = (form) => {
    const o = {};
    for (const el of form.elements) {
      if (!el.name) continue;
      o[el.name] = el.type === "checkbox" ? el.checked : el.value;
    }
    return o;
  };

  function bindForm(form, handler) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("button[type=submit]", form);
      const err = $(".form-error", form);
      if (err) err.textContent = "";
      btn.disabled = true;
      try {
        await handler(formData(form), form);
      } catch (ex) {
        if (err) err.textContent = ex.message;
        else toast(ex.message, true);
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ================= modal ================= */
  function closeModal() {
    const m = $("#modal");
    if (m) {
      if (m._scanner) {
        try {
          m._scanner.stop().then(() => m._scanner.clear()).catch(() => {});
        } catch {}
      }
      if (m._stream) m._stream.getTracks().forEach((t) => t.stop());
      m.remove();
    }
  }
  function openModal(title, body, onSubmit, submitLabel = "Save", isLarge = false) {
    closeModal();
    const el = document.createElement("div");
    el.className = "backdrop";
    el.id = "modal";
    el.innerHTML = `<div class="modal ${isLarge ? "large" : ""}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal-head"><h2>${esc(title)}</h2><button type="button" data-action="close-modal" aria-label="Close">×</button></div>
      <form novalidate><div class="form-error" role="alert"></div>${body}
        <div class="modal-foot">
          <button type="button" class="btn ghost" data-action="close-modal">Cancel</button>
          ${onSubmit ? `<button class="btn" type="submit">${esc(submitLabel)}</button>` : ""}
        </div></form></div>`;
    document.body.appendChild(el);
    const form = $("form", el);
    if (onSubmit) {
      bindForm(form, async (data, f) => {
        await onSubmit(data, f);
        closeModal();
      });
    }
    const first = $("input:not([type=checkbox]), select, textarea", form);
    if (first) first.focus();
    return el;
  }

  /* ================= barcode & QR scanner ================= */
  function playBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime); // 880 Hz beep
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {}
  }

  function openBarcodeScanner(onScanned) {
    const body = `
      <div id="scanner-reader" style="width:100%;max-width:440px;margin:0 auto 16px;border-radius:12px;overflow:hidden;background:#000;min-height:260px"></div>
      <label class="field">Or scan / type with handheld barcode scanner gun
        <div style="display:flex;gap:8px;margin-top:6px">
          <input type="text" id="manual-barcode-input" placeholder="Point barcode scanner or enter code…" autofocus>
          <button type="button" class="btn" id="manual-barcode-btn">Lookup</button>
        </div>
      </label>
      <p class="muted small">Supports all medicine 1D barcodes (EAN-13, UPC, Code-128) and 2D QR codes via camera or USB scanner gun.</p>
    `;
    const modal = openModal("Scan Barcode or QR Code", body, null, "", false);
    const manualInput = $("#manual-barcode-input", modal);
    const manualBtn = $("#manual-barcode-btn", modal);

    let html5QrCode = null;
    let isFinished = false;

    const finishScan = async (code) => {
      if (!code || isFinished) return;
      isFinished = true;
      playBeep();
      if (html5QrCode) {
        try {
          await html5QrCode.stop();
          html5QrCode.clear();
        } catch {}
      }
      closeModal();
      onScanned(code.trim());
    };

    manualBtn.addEventListener("click", () => finishScan(manualInput.value));
    manualInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        finishScan(manualInput.value);
      }
    });

    if (window.Html5Qrcode) {
      html5QrCode = new window.Html5Qrcode("scanner-reader");
      modal._scanner = html5QrCode;
      const config = {
        fps: 20,
        qrbox: (viewfinderWidth, viewfinderHeight) => ({
          width: Math.floor(viewfinderWidth * 0.94),
          height: Math.floor(viewfinderHeight * 0.78),
        }),
        aspectRatio: 1.33,
        experimentalFeatures: {
          useBarCodeDetectorIfSupported: true,
        },
        formatsToSupport: [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.QR_CODE,
          Html5QrcodeSupportedFormats.DATA_MATRIX,
        ],
      };
      html5QrCode
        .start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            finishScan(decodedText);
          },
          () => {
            /* decoding frame */
          }
        )
        .catch((err) => {
          console.warn("Camera start warning:", err);
          const reader = $("#scanner-reader");
          if (reader) {
            reader.innerHTML = `
              <div class="empty" style="background:#fee2e2;border:1px solid #fca5a5;border-radius:10px;padding:20px;color:var(--danger);min-height:200px;display:grid;place-items:center">
                <div>
                  <strong>Camera permission needed or camera unavailable.</strong><br>
                  <span class="small" style="color:#64748b;margin-top:6px;display:block">
                    Allow camera access in your browser or type / scan the code using a barcode gun below.
                  </span>
                </div>
              </div>
            `;
          }
        });
    } else {
      // Fallback if library not loaded
      const reader = $("#scanner-reader");
      if (reader) {
        reader.innerHTML = '<div class="empty" style="padding:20px;color:#fff">Barcode reader ready. Use barcode gun or type code below.</div>';
      }
    }
  }

  /* ================= custom portal login ================= */
  function showLogin() {
    document.title = "Sign in — Redora";
    $("#app").innerHTML = `
      <div class="portal-wrap">
        <div class="portal-card-clean">
          <div class="portal-brand-head">
            <span class="logo"><svg viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="#fff"/></svg></span>
            <div>
              <div class="portal-brand-title">Redora</div>
              <div class="small muted">Central Pharmacy Inventory · Select access level</div>
            </div>
          </div>
          <p class="portal-subhead">Role-verified sign in for Central Pharmacy operations and oversight.</p>

          <div class="quick-role-selector">
            <button type="button" class="role-card-btn role-admin active" id="chip-admin" data-role="admin">
              <div class="rc-top">
                <span class="rc-icon">🛡️</span>
                <span class="rc-badge">Admin</span>
              </div>
              <div class="rc-title">Administrator</div>
              <div class="rc-desc">Chief Pharmacist / Manager</div>
            </button>

            <button type="button" class="role-card-btn role-staff" id="chip-staff" data-role="staff">
              <div class="rc-top">
                <span class="rc-icon">💊</span>
                <span class="rc-badge">Staff</span>
              </div>
              <div class="rc-title">Pharmacy Staff</div>
              <div class="rc-desc">Dispensing & Ward Orders</div>
            </button>
          </div>

          <div class="portal-signing-badge" id="role-scope-desc">
            <span>Signing in as <strong>Administrator</strong></span>
            <span>Full Control</span>
          </div>

          <form id="login-form" novalidate>
            <div class="form-error" role="alert"></div>
            <input type="hidden" name="role" id="login-role" value="admin">
            <label class="field">Username or Email
              <input type="text" name="username" id="login-user" value="admin" autocomplete="username" autocapitalize="none" required placeholder="e.g. admin">
            </label>
            <label class="field">Password
              <input type="password" name="password" id="login-pass" value="Redora@123" autocomplete="current-password" required placeholder="••••••••">
            </label>
            <button class="btn block pill-cta" id="login-submit-btn" type="submit" style="margin-top:6px">Sign in</button>
            <div class="login-extra" style="display:flex;justify-content:space-between;align-items:center;margin-top:14px">
              <a href="#/forgot-password" class="muted small" data-action="forgot-password">Forgot password?</a>
              <span class="muted small">12h HttpOnly Session · Rate Limited</span>
            </div>
          </form>
        </div>
      </div>
    `;

    const form = $("#login-form");
    const uInput = $("#login-user");
    const pInput = $("#login-pass");
    const rInput = $("#login-role");
    const chipAdmin = $("#chip-admin");
    const chipStaff = $("#chip-staff");
    const pDesc = $("#role-scope-desc");
    const submitBtn = $("#login-submit-btn");

    chipAdmin.addEventListener("click", () => {
      chipAdmin.classList.add("active");
      chipStaff.classList.remove("active");
      rInput.value = "admin";
      pDesc.className = "portal-signing-badge";
      pDesc.innerHTML = '<span>Signing in as <strong>Administrator</strong></span><span>Full Control</span>';
      submitBtn.style.background = "";
      submitBtn.style.borderColor = "";
      uInput.placeholder = "e.g. admin";
      uInput.value = "admin";
      pInput.value = "Redora@123";
    });

    chipStaff.addEventListener("click", () => {
      chipStaff.classList.add("active");
      chipAdmin.classList.remove("active");
      rInput.value = "staff";
      pDesc.className = "portal-signing-badge staff";
      pDesc.innerHTML = '<span>Signing in as <strong>Pharmacy Staff</strong></span><span>Daily Operations</span>';
      submitBtn.style.background = "#0284c7";
      submitBtn.style.borderColor = "#0284c7";
      uInput.placeholder = "e.g. staff";
      uInput.value = "staff";
      pInput.value = "Redora@123";
    });

    bindForm(form, async (data) => {
      const res = await api("/login", { method: "POST", body: data });
      state.user = res.user;
      await bootstrap();
    });
  }

  function renderShell() {
    const u = state.user;
    const isAdmin = u.role === "admin";
    const primaryLinks = [
      ["dashboard", "Dashboard", "dashboard"],
      ["indents", "Ward Indents", "indent"],
      ["items", "Items & Stock", "items"],
      ["stock-in", "Receive", "in"],
      ["stock-out", "Issue", "out"],
    ];
    const opsLinks = [
      ["stock-out?mode=return", "Ward Returns", "returns"],
      ["transfers", "Transfers", "transfers"],
      ["history?type=writeoff", "Write-offs", "out"],
      ["purchase-orders", "Purchase Orders", "po"],
      ...(isAdmin ? [["stock-take", "Cycle Count", "stocktake"]] : []),
    ];
    const analyticsLinks = [
      ["reports", isAdmin ? "Reports & Valuation" : "Consumption Reports", "reports"],
      ["history", "History & Shifts", "history"],
      ...(isAdmin ? [
        ["data", "Data & SQL", "data"],
        ["dashboards", "Custom Dashboards", "dashboards"],
        ["suppliers", "Suppliers", "suppliers"],
        ["settings?tab=depts", "Departments & Stores", "settings"],
        ["settings?tab=users", "Users & Roles", "settings"],
        ["settings?tab=alerts", "Alert Settings", "settings"],
      ] : [
        ["settings", "Account Settings", "settings"],
      ]),
    ];

    const dropGroup = (label, groupKey, items) => `
      <div class="nav-drop" data-drop="${groupKey}">
        <button type="button" class="nav-drop-btn" data-toggle-drop="${groupKey}">${label} <span style="font-size:0.7rem">▾</span></button>
        <div class="nav-drop-menu">
          ${items.map(([h, l, icon]) => `<a href="#/${h}" data-nav="${h.split("?")[0]}">${ICONS[icon]}<span>${l}</span></a>`).join("")}
        </div>
      </div>`;

    $("#app").innerHTML = `<div class="shell">
      <div class="top-utility-bar">
        <div class="top-utility-inner">
          <div class="top-utility-left">
            <span class="top-utility-item">🏥 <strong>Redora</strong> — Central General Hospital · Central Pharmacy</span>
          </div>
          <div class="top-utility-right">
            <span class="top-utility-item"><strong>${esc(u.name)}</strong></span>
            <span class="role-pill-top ${isAdmin ? "admin" : "staff"}">${isAdmin ? "🛡️ Administrator" : "💊 Pharmacy Staff"}</span>
            <button type="button" class="top-signout-btn" data-action="logout">Sign out</button>
          </div>
        </div>
      </div>
      <header class="main-header">
        <div class="main-header-inner">
          <a class="brand" href="#/dashboard">${LOGO}<span>Redora</span></a>
          <button type="button" class="mobile-menu-toggle" id="mobile-nav-btn" aria-label="Menu">☰ Menu</button>
          <nav class="top-nav" id="top-nav" aria-label="Primary">
            ${primaryLinks.map(([h, label, icon]) => `<a href="#/${h}" data-nav="${h}">${ICONS[icon]}<span>${label}</span></a>`).join("")}
            ${dropGroup("Operations", "ops", opsLinks)}
            ${dropGroup(isAdmin ? "Analytics & System" : "Reports & System", "analytics", analyticsLinks)}
          </nav>
          <div class="header-cta">
            <button type="button" class="icon-circle-btn" data-action="open-barcode-scan" title="Scan Barcode or QR">${ICONS.barcode}</button>
            <button type="button" class="btn pill-cta" data-action="new-indent">+ Ward Indent</button>
          </div>
        </div>
      </header>
      <main id="view" tabindex="-1"></main>
    </div>`;

    $("#mobile-nav-btn")?.addEventListener("click", () => {
      $("#top-nav")?.classList.toggle("open");
    });
    document.querySelectorAll("[data-toggle-drop]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const drop = btn.closest(".nav-drop");
        document.querySelectorAll(".nav-drop").forEach((d) => { if (d !== drop) d.classList.remove("open"); });
        drop?.classList.toggle("open");
      });
    });
    document.addEventListener("click", () => {
      document.querySelectorAll(".nav-drop.open").forEach((d) => d.classList.remove("open"));
    });
  }

  async function bootstrap() {
    try {
      const me = await api("/me");
      state.user = me.user;
      state.categories = me.categories;
      state.warnDays = me.expiryWarnDays;
      state.stores = me.stores || [];
    } catch {
      return;
    }
    renderShell();
    if (!location.hash) location.hash = "#/dashboard";
    route();
  }

  /* ================= router ================= */
  const ROUTES = {
    dashboard: viewDashboard,
    indents: (arg, p) => (arg ? viewIndentDetail(Number(arg)) : viewIndents(p)),
    items: (arg, p) => (arg ? viewItem(Number(arg)) : viewItems(p)),
    "stock-in": (_a, p) => viewStockIn(p),
    "stock-out": (_a, p) => viewStockOut(p),
    transfers: viewTransfers,
    "purchase-orders": (arg, p) => (arg ? viewPurchaseOrderDetail(Number(arg)) : viewPurchaseOrders(p)),
    reports: (_a, p) => viewReports(p),
    data: (_a, p) => viewDataQuery(p),
    dashboards: (arg, p) => viewDashboards(arg, p),
    "stock-take": viewStockTake,
    history: (_a, p) => viewHistory(p),
    suppliers: viewSuppliers,
    settings: (_a, p) => viewSettings(p),
  };

  async function route() {
    if (!state.user) return;
    const raw = location.hash.replace(/^#\/?/, "") || "dashboard";
    const [path, qs] = raw.split("?");
    const [name, arg] = path.split("/");
    const params = new URLSearchParams(qs || "");
    const fn = ROUTES[name] || viewDashboard;
    const token = ++routeToken;
    document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === name));
    document.querySelectorAll(".nav-drop").forEach((drop) => {
      drop.classList.toggle("active", Boolean(drop.querySelector("[data-nav].active")));
      drop.classList.remove("open");
    });
    $("#top-nav")?.classList.remove("open");
    const view = $("#view");
    view.innerHTML = '<p class="muted">Loading…</p>';
    try {
      const html = await fn(arg, params, token);
      if (token !== routeToken) return;
      if (typeof html === "string") view.innerHTML = html;
      window.scrollTo(0, 0);
      view._after && view._after();
      view._after = null;
    } catch (e) {
      if (token === routeToken) view.innerHTML = `<div class="form-error">${esc(e.message)}</div>`;
    }
  }
  const view = () => $("#view");
  const after = (fn) => { view()._after = fn; };
  const reload = () => route();

  window.addEventListener("hashchange", route);

  /* ================= shared fragments ================= */
  function movementTable(rows, { showItem = true } = {}) {
    if (!rows.length) return '<div class="empty">No stock movements yet.</div>';
    return `<div class="table-wrap"><table><thead><tr><th>When</th><th>Type</th>${showItem ? "<th>Item</th>" : ""}<th>Batch</th><th class="right">Change</th><th>Details</th><th>By</th></tr></thead><tbody>${rows
      .map((m) => {
        const who =
          m.type === "out" ? (m.department ? "to " + esc(m.department) : "")
          : m.type === "in" ? (m.supplier ? "from " + esc(m.supplier) : "")
          : m.type === "transfer" ? (m.store && m.to_store ? `${esc(m.store)} → ${esc(m.to_store)}` : "")
          : "";
        const extra = [m.reference ? "Ref: " + esc(m.reference) : "", m.notes ? esc(m.notes) : ""].filter(Boolean).join(" · ");
        return `<tr><td class="small muted" style="white-space:nowrap">${fmtTime(m.created_at)}</td><td>${typeBadge(m.type)}</td>
          ${showItem ? `<td><a class="link" href="#/items/${m.item_id}">${esc(m.item_name)}</a></td>` : ""}
          <td>${esc(m.batch_no || "—")}${m.expiry_date ? `<span class="sub">exp ${fmtDay(m.expiry_date)}</span>` : ""}</td>
          <td class="right num"><span class="${m.quantity > 0 ? "pos" : "neg"}">${m.quantity > 0 ? "+" : ""}${m.quantity}</span> <span class="muted small">${esc(m.unit || "")}</span></td>
          <td>${who}${extra ? `<span class="sub">${extra}</span>` : ""}</td><td class="small">${esc(m.user_name || "")}</td></tr>`;
      })
      .join("")}</tbody></table></div>`;
  }

  const options = (rows, valueKey, labelFn, selected, placeholder) =>
    (placeholder !== undefined ? `<option value="">${esc(placeholder)}</option>` : "") +
    rows.map((r) => `<option value="${esc(r[valueKey])}"${String(r[valueKey]) === String(selected) ? " selected" : ""}>${esc(labelFn(r))}</option>`).join("");

  function pageHead(title, subtitle, actions = "") {
    return `<div class="page-head"><div><h1>${esc(title)}</h1>${subtitle ? `<p>${esc(subtitle)}</p>` : ""}</div><div class="actions">${actions}</div></div>`;
  }

  /* ================= dashboard ================= */
  function activityChart(rows) {
    const days = [];
    for (let i = 13; i >= 0; i--) days.push(new Date(Date.now() - i * 864e5).toISOString().slice(0, 10));
    const by = Object.fromEntries(rows.map((r) => [r.day, r]));
    const max = Math.max(1, ...days.map((d) => Math.max(by[d]?.in_qty || 0, by[d]?.out_qty || 0)));
    const W = 560, H = 190, padB = 26, padT = 8, bw = 13, gap = (W - 14 * bw * 2) / 15;
    let bars = "";
    days.forEach((d, i) => {
      const x = gap + i * (bw * 2 + gap);
      const hi = ((by[d]?.in_qty || 0) / max) * (H - padB - padT);
      const ho = ((by[d]?.out_qty || 0) / max) * (H - padB - padT);
      bars += `<rect x="${x}" y="${H - padB - hi}" width="${bw}" height="${hi}" rx="3" fill="#0f766e"><title>${d}: ${by[d]?.in_qty || 0} received</title></rect>`;
      bars += `<rect x="${x + bw + 1}" y="${H - padB - ho}" width="${bw}" height="${ho}" rx="3" fill="#e11d48"><title>${d}: ${by[d]?.out_qty || 0} issued</title></rect>`;
      if (i % 2 === 0) bars += `<text x="${x + bw}" y="${H - 8}" font-size="10" text-anchor="middle" fill="#62727c">${d.slice(8)}/${d.slice(5, 7)}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Units received and issued in the last 14 days"><line x1="0" x2="${W}" y1="${H - padB}" y2="${H - padB}" stroke="#e1e8eb"/>${bars}</svg>`;
  }

  async function viewDashboard() {
    document.title = "Dashboard — Redora";
    const [d, allItems] = await Promise.all([api("/dashboard"), api("/items")]);
    const t = d.totals;
    const isAdmin = state.user.role === "admin";

    const alertBanner = (t.low > 0 || t.expiring > 0)
      ? `<div class="alert-banner warn">
          <span>⚠️ <strong>Stock Alert:</strong> ${t.low} item(s) running low, ${t.expiring} batch(es) expiring within ${d.expiryWarnDays} days.</span>
          <button class="btn sm ghost" data-action="dispatch-alerts">Send Alert Notification</button>
        </div>`
      : "";

    const reorder = d.needsReorder.length
      ? `<div class="table-wrap"><table><thead><tr><th>Item</th><th class="right">Available</th><th class="right">Reorder at</th><th>Status</th></tr></thead><tbody>${d.needsReorder
          .map((i) => `<tr><td><a class="link" href="#/items/${i.id}">${esc(i.name)}</a><span class="sub">${esc(i.supplier_name || "No supplier set")}</span></td><td class="right num">${i.available_stock} <span class="muted small">${esc(i.unit)}</span></td><td class="right num">${i.reorder_level}</td><td>${statusBadge(i.status)}</td></tr>`)
          .join("")}</tbody></table></div>`
      : '<div class="empty">Nothing is running low. 🎉</div>';

    const batchList = (rows, empty) =>
      rows.length
        ? `<div class="table-wrap"><table><thead><tr><th>Item</th><th>Batch</th><th class="right">Qty</th><th>Expiry</th></tr></thead><tbody>${rows
            .map((b) => `<tr><td><a class="link" href="#/items/${b.item_id}">${esc(b.name)}</a></td><td>${esc(b.batch_no)}</td><td class="right num">${b.quantity} <span class="muted small">${esc(b.unit)}</span></td><td>${expiryBadge(b.expiry_date)}</td></tr>`)
            .join("")}</tbody></table></div>`
        : `<div class="empty">${empty}</div>`;

    const emptyDbBanner = t.items === 0
      ? `<div class="alert-banner" style="background:#fee2e2;border:1px solid #fca5a5;color:var(--brand-dark);margin-bottom:18px">
          <div>
            <strong>🏥 Welcome to Redora!</strong> Your hospital inventory is currently empty.
            <div class="small" style="color:#64748b;margin-top:2px">Load sample hospital medicines, batches & barcodes (including Indian & global pharma codes) to explore immediately.</div>
          </div>
          <button class="btn sm" data-action="seed-demo-catalog">+ Load Sample Medicines & Barcodes</button>
        </div>`
      : "";

    const approvalsBanner = isAdmin && d.pendingWriteOffs && d.pendingWriteOffs.length
      ? `<section class="approval-panel">
          <div class="approval-panel-head">
            <h2>🛡️ Pending Staff Write-Off Approvals (${d.pendingWriteOffs.length})</h2>
            <span class="small muted">Chief Pharmacist / Store Manager Authorization Required</span>
          </div>
          <div class="table-wrap"><table><thead><tr><th>Item</th><th>Batch</th><th>Store</th><th class="right">Qty</th><th>Reason</th><th>Requested By</th><th>Action</th></tr></thead><tbody>${d.pendingWriteOffs
            .map((r) => `<tr>
              <td><strong><a class="link" href="#/items/${r.item_id}">${esc(r.item_name)}</a></strong></td>
              <td><code>${esc(r.batch_no)}</code></td>
              <td>${esc(r.store_name || "Main")}</td>
              <td class="right num"><strong>${r.quantity}</strong> ${esc(r.unit)}</td>
              <td>${esc(r.reason)}</td>
              <td class="small">${esc(r.requested_by_name || "Staff")}<span class="sub">${fmtTime(r.requested_at)}</span></td>
              <td class="right" style="white-space:nowrap">
                <button class="btn sm" data-action="approve-writeoff" data-id="${r.id}">Approve & Deduct</button>
                <button class="btn sm danger" data-action="reject-writeoff" data-id="${r.id}">Reject</button>
              </td>
            </tr>`)
            .join("")}</tbody></table></div>
        </section>`
      : "";

    const shiftCard = !isAdmin && d.myShiftSummary
      ? `<section class="shift-card">
          <div class="shift-card-head">
            <h2>💊 My Shift Activity Today (${fmtDay(d.myShiftSummary.date)})</h2>
            <span class="small" style="color:#166534">Logged in as <strong>${esc(state.user.name)}</strong> · Individual Audit Record</span>
          </div>
          <div class="shift-stats-grid">
            <div class="shift-stat-box"><div class="num">${d.myShiftSummary.in_units} <span style="font-size:0.8rem;font-weight:normal">units</span></div><div class="lbl">Deliveries Received (${d.myShiftSummary.in_count})</div></div>
            <div class="shift-stat-box"><div class="num">${d.myShiftSummary.out_units} <span style="font-size:0.8rem;font-weight:normal">units</span></div><div class="lbl">Issued to Wards (${d.myShiftSummary.out_count})</div></div>
            <div class="shift-stat-box"><div class="num">${d.myShiftSummary.transfer_units} <span style="font-size:0.8rem;font-weight:normal">units</span></div><div class="lbl">Transfers Done (${d.myShiftSummary.transfer_count})</div></div>
            <div class="shift-stat-box"><div class="num">${(d.myShiftSummary.writeoff_requests || []).length}</div><div class="lbl">Write-Off Requests Logged</div></div>
          </div>
          ${(d.myShiftSummary.writeoff_requests || []).length ? `
            <div style="margin-top:14px;background:#fff;border-radius:8px;padding:10px 14px;border:1px solid #dcfce7">
              <div style="font-weight:600;font-size:0.85rem;margin-bottom:6px;color:#166534">My Write-off Requests Status:</div>
              <div class="table-wrap"><table><thead><tr><th>Item</th><th>Batch</th><th>Qty</th><th>Reason</th><th>Status</th></tr></thead><tbody>${d.myShiftSummary.writeoff_requests
                .map((wr) => `<tr><td>${esc(wr.item_name)}</td><td><code>${esc(wr.batch_no)}</code></td><td>${wr.quantity} ${esc(wr.unit)}</td><td>${esc(wr.reason)}</td><td><span class="badge ${wr.status}">${wr.status === "pending" ? "Pending Admin Approval" : wr.status}</span></td></tr>`)
                .join("")}</tbody></table></div>
            </div>
          ` : ""}
        </section>`
      : "";

    const indentsBanner = d.pendingIndents && d.pendingIndents.length
      ? `<section class="indent-panel">
          <div class="panel-head" style="background:#fff1f2;border-bottom:1px solid #fecdd3">
            <h2 style="color:#991b1b;display:flex;align-items:center;gap:8px">
              <span>🚨</span> Ward Indents Queue (${d.pendingIndents.length} Pending Central Pharmacy)
            </h2>
            <div style="display:flex;gap:8px;align-items:center">
              <span class="small muted">First Expiry First Out (FEFO) Protocol</span>
              <button class="btn sm ghost" data-action="new-indent">+ Raise Ward Indent</button>
              <a href="#/indents" class="btn sm ghost">View Queue</a>
            </div>
          </div>
          <div class="table-wrap"><table><thead><tr><th>Indent #</th><th>Ward / Dept</th><th>Priority</th><th>Items Requested</th><th>Requested By</th><th class="right">Action</th></tr></thead><tbody>${d.pendingIndents
            .map((ind) => `<tr>
              <td><strong><a class="link" href="#/indents/${ind.id}">${esc(ind.indent_number)}</a></strong></td>
              <td><strong>${esc(ind.department_name)}</strong></td>
              <td>${indentPriorityBadge(ind.priority)}</td>
              <td>${ind.items.map(it => `<div>${esc(it.item_name)}: <strong>${it.requested_qty}</strong> <span class="muted small">${esc(it.unit || "")}</span></div>`).join("")}</td>
              <td class="small">${esc(ind.requested_by_name)}<span class="sub">${fmtTime(ind.requested_at)}</span></td>
              <td class="right" style="white-space:nowrap">
                <button class="btn sm" data-action="dispense-indent" data-id="${ind.id}">⚡ Dispense via FEFO</button>
                <a href="#/indents/${ind.id}" class="btn sm ghost">View Slip</a>
              </td>
            </tr>`)
            .join("")}</tbody></table></div>
        </section>`
      : "";

    const catIcons = {
      Medicine: "💊",
      Consumable: "🩹",
      Surgical: "🩺",
      "Lab supplies": "🧪",
      PPE: "😷",
      Equipment: "🏥",
      Other: "📦",
    };
    const catMedallions = state.categories
      .map((c) => `<a class="cat-medallion" href="#/items?category=${encodeURIComponent(c)}"><div class="cat-circle">${catIcons[c] || "📦"}</div><span>${esc(c)}</span></a>`)
      .join("");

    const showcaseItems = (allItems || []).slice(0, 8);
    let dashShowcaseMode = "cards";
    const renderDashShowcase = () => {
      const container = $("#dash-showcase-body");
      if (!container) return;
      if (dashShowcaseMode === "table") {
        container.innerHTML = `<div class="panel"><div class="table-wrap"><table><thead><tr><th>Item</th><th>Category</th><th class="right">Available</th><th class="right">Reorder at</th><th>Status</th><th>Location</th></tr></thead><tbody>${showcaseItems.map((it) => `
          <tr><td><a class="link" href="#/items/${it.id}">${esc(it.name)}</a><span class="sub">${esc(it.code || "SKU")}</span></td><td>${esc(it.category)}</td><td class="right num"><strong>${it.available_stock}</strong> <span class="muted small">${esc(it.unit)}</span></td><td class="right num">${it.reorder_level}</td><td>${statusBadge(it.status)}</td><td>${esc(it.storage_location || "Main Central Pharmacy")}</td></tr>
        `).join("")}</tbody></table></div></div>`;
      } else {
        container.innerHTML = `<div class="product-grid">${showcaseItems.map((it) => `
          <div class="product-card">
            <div>
              <div class="product-card-top">
                <span style="font-size:1.7rem">${catIcons[it.category] || "💊"}</span>
                ${statusBadge(it.status)}
              </div>
              <div class="product-cat">${esc(it.category)} · ${esc(it.code || "SKU")}</div>
              <a class="product-name" href="#/items/${it.id}">${esc(it.name)}</a>
              <div class="product-meta">${esc(it.storage_location || "Main Central Pharmacy")}</div>
            </div>
            <div>
              <div class="product-stock-row">
                <span class="product-qty">${it.available_stock} <span class="small muted" style="font-weight:500">${esc(it.unit)}</span></span>
                <span class="small muted">Reorder: ${it.reorder_level}</span>
              </div>
              <div class="product-card-actions">
                <a href="#/items/${it.id}" class="btn sm ghost">Batches</a>
                <a href="#/stock-out?item=${it.id}" class="btn sm">Issue</a>
              </div>
            </div>
          </div>`).join("")}</div>`;
      }
    };
    const showcaseCards = showcaseItems.length
      ? `<div style="display:flex;justify-content:space-between;align-items:flex-end;margin:24px 0 14px;flex-wrap:wrap;gap:10px">
          <div>
            <div class="section-kicker">Our Pharmacy Inventory</div>
            <h2 class="section-title" style="margin:0">Active Hospital Stock & Supplies (${t.items})</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <button type="button" id="dash-v-cards" class="btn sm">Cards</button>
            <button type="button" id="dash-v-table" class="btn sm ghost">Table</button>
            <a href="#/items" class="btn sm ghost">View all →</a>
          </div>
        </div>
        <div id="dash-showcase-body"></div>`
      : "";

    after(() => {
      $("#hero-search-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const cat = $("#hero-cat").value;
        const q = $("#hero-q").value.trim();
        const p = new URLSearchParams();
        if (q) p.set("q", q);
        if (cat) p.set("category", cat);
        location.hash = "#/items" + (p.toString() ? "?" + p.toString() : "");
      });
      renderDashShowcase();
      $("#dash-v-cards")?.addEventListener("click", () => {
        dashShowcaseMode = "cards";
        $("#dash-v-cards").classList.remove("ghost");
        $("#dash-v-table").classList.add("ghost");
        renderDashShowcase();
      });
      $("#dash-v-table")?.addEventListener("click", () => {
        dashShowcaseMode = "table";
        $("#dash-v-table").classList.remove("ghost");
        $("#dash-v-cards").classList.add("ghost");
        renderDashShowcase();
      });
    });

    return `
      <section class="pharmacy-hero">
        <svg class="hero-decor-left" viewBox="0 0 24 24" fill="currentColor"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>
        <svg class="hero-decor-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10.5 20.5 3.5 13.5a4.95 4.95 0 1 1 7-7l7 7a4.95 4.95 0 1 1-7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>
        <div class="pharmacy-hero-inner">
          <span class="pharmacy-hero-kicker">Redora Central Hospital Pharmacy · ${isAdmin ? "Administrator Console" : "Staff Dispensing Mode"}</span>
          <h1>What are you looking for today?</h1>
          <form class="hero-search-pill" id="hero-search-form">
            <select id="hero-cat" aria-label="Category filter">
              <option value="">All categories</option>
              ${state.categories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}
            </select>
            <input type="search" id="hero-q" placeholder="Search for medicines by name, SKU, or barcode…">
            <button type="submit" class="hero-search-submit" aria-label="Search">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </button>
          </form>
          <div class="hero-cta-row">
            <a class="btn dark-pill" href="#/stock-in">Receive Stock</a>
            <a class="btn white-pill" href="#/indents">Ward Indents</a>
            <button type="button" class="btn white-pill" data-action="open-barcode-scan">${ICONS.barcode} Scan Barcode</button>
          </div>
        </div>
      </section>

      <section class="service-pillars">
        <div class="service-pillar"><div class="pillar-icon" style="background:#fee2e2;color:#dc2626">💊</div><div><div class="pillar-title">Central Medicine</div><div class="pillar-sub">Real-time batch & multi-store tracking</div></div></div>
        <div class="service-pillar"><div class="pillar-icon" style="background:#dcfce7;color:#16a34a">🏥</div><div><div class="pillar-title">Ward Indents</div><div class="pillar-sub">STAT Emergency & ICU requisitions</div></div></div>
        <div class="service-pillar"><div class="pillar-icon" style="background:#dbeafe;color:#2563eb">🧪</div><div><div class="pillar-title">FEFO Safety</div><div class="pillar-sub">Earliest expiry dispensed automatically</div></div></div>
        <div class="service-pillar"><div class="pillar-icon" style="background:#fef3c7;color:#d97706">📊</div><div><div class="pillar-title">${isAdmin ? "Gemini AI & SQL" : "Audit Ready"}</div><div class="pillar-sub">${isAdmin ? "Natural language queries & charts" : "Shift logs & stock traceability"}</div></div></div>
      </section>

      ${emptyDbBanner}
      ${approvalsBanner}
      ${shiftCard}
      ${indentsBanner}
      ${alertBanner}

      <section class="promo-cards">
        <a class="promo-card c1" href="#/indents">
          <div>
            <div class="promo-tag">Central Dispatch</div>
            <div class="promo-title">${t.pending_indents || 0} Pending Ward Indents</div>
            <div class="promo-sub">STAT & urgent ward requisitions</div>
          </div>
          <div class="promo-foot"><span class="promo-arrow">→</span> View Queue</div>
        </a>
        <a class="promo-card c2" href="#/items?status=expiring">
          <div>
            <div class="promo-tag">Shelf-Life Guard</div>
            <div class="promo-title">${t.expiring + t.expired} Expiring / Expired</div>
            <div class="promo-sub">${t.expiring} expiring (${d.expiryWarnDays}d) · ${t.expired} expired</div>
          </div>
          <div class="promo-foot"><span class="promo-arrow">→</span> Check Batches</div>
        </a>
        <a class="promo-card c3" href="#/items?status=low">
          <div>
            <div class="promo-tag">Stock Replenishment</div>
            <div class="promo-title">${t.low + t.out} Low / Out of Stock</div>
            <div class="promo-sub">${t.low} below reorder · ${t.out} out of stock</div>
          </div>
          <div class="promo-foot"><span class="promo-arrow">→</span> Review Items</div>
        </a>
        <a class="promo-card c4" href="#/purchase-orders">
          <div>
            <div class="promo-tag">Procurement</div>
            <div class="promo-title">${t.pending_pos || 0} Active Purchase Orders</div>
            <div class="promo-sub">${t.items} active catalogue items</div>
          </div>
          <div class="promo-foot"><span class="promo-arrow">→</span> Manage Orders</div>
        </a>
      </section>

      <div class="section-center-head">
        <div class="section-kicker">Our Categories</div>
        <h2 class="section-title">Popular Stock Categories</h2>
      </div>
      <div class="category-strip">${catMedallions}</div>

      ${showcaseCards}

      <div class="cols2">
        <section class="panel"><div class="panel-head"><h2>Needs reordering</h2><a href="#/purchase-orders" class="small">Create PO</a></div>${reorder}</section>
        <section class="panel"><div class="panel-head"><h2>Expiring within ${d.expiryWarnDays} days</h2></div>${batchList(d.expiringSoon, "No batches expiring soon.")}</section>
      </div>
      <div class="cols2">
        <section class="panel"><div class="panel-head"><h2>Expired — remove from shelves</h2></div>${batchList(d.expired, "No expired stock on hand.")}</section>
        <section class="panel"><div class="panel-head"><h2>Last 14 days</h2><div class="legend"><span><i style="background:#0f766e"></i>Received</span><span><i style="background:#e11d48"></i>Issued</span></div></div><div class="panel-body chart">${activityChart(d.activity)}</div></section>
      </div>
      <section class="panel"><div class="panel-head"><h2>Recent activity</h2><a href="#/history" class="small">View all</a></div>${movementTable(d.recent)}</section>`;
  }

  /* ================= items list ================= */
  async function viewItems(params) {
    document.title = "Items & stock — Redora";
    const [items, suppliers] = await Promise.all([api("/items"), api("/suppliers")]);
    const f = { q: params.get("q") || "", status: params.get("status") || "", category: params.get("category") || "", view: params.get("view") || "cards" };
    view()._suppliers = suppliers;
    const catIcons = { Medicine: "💊", Consumable: "🩹", Surgical: "🩺", "Lab supplies": "🧪", PPE: "😷", Equipment: "🏥", Other: "📦" };
    after(() => {
      const table = $("#items-table");
      const draw = () => {
        const q = f.q.trim().toLowerCase();
        const rows = items.filter((i) => {
          if (q && !(i.name.toLowerCase().includes(q) || (i.code || "").toLowerCase().includes(q) || (i.barcode || "").toLowerCase().includes(q))) return false;
          if (f.category && i.category !== f.category) return false;
          if (["ok", "low", "out"].includes(f.status) && i.status !== f.status) return false;
          if (f.status === "expiring" && !(i.next_expiry && daysUntil(i.next_expiry) <= state.warnDays)) return false;
          if (f.status === "expired" && !(i.expired_stock > 0)) return false;
          return true;
        });
        if (!rows.length) {
          table.innerHTML = `<div class="empty">${items.length ? "No items match these filters." : "No items yet. Add your first item to get started."}</div>`;
        } else if (f.view === "cards") {
          table.innerHTML = `<div class="product-grid" style="padding:16px;margin-bottom:0">${rows.map((i) => `
            <div class="product-card">
              <div>
                <div class="product-card-top">
                  <span style="font-size:1.7rem">${catIcons[i.category] || "💊"}</span>
                  ${statusBadge(i.status)}
                </div>
                <div class="product-cat">${esc(i.category)} · ${esc(i.code || "—")}</div>
                <a class="product-name" href="#/items/${i.id}">${esc(i.name)}</a>
                <div class="product-meta">${esc(i.storage_location || "—")} ${i.barcode ? `· 🏷️ ${esc(i.barcode)}` : ""}</div>
              </div>
              <div>
                <div class="product-stock-row">
                  <span class="product-qty">${i.available_stock} <span class="small muted" style="font-weight:500">${esc(i.unit)}</span></span>
                  <span class="small muted">${i.tracks_expiry && i.next_expiry ? expiryBadge(i.next_expiry) : `Reorder: ${i.reorder_level}`}</span>
                </div>
                <div class="product-card-actions">
                  <a href="#/items/${i.id}" class="btn sm ghost">Batches</a>
                  <a href="#/stock-out?item=${i.id}" class="btn sm">Issue</a>
                </div>
              </div>
            </div>`).join("")}</div>`;
        } else {
          table.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Item</th><th>Code / Barcode</th><th>Category</th><th class="right">Available</th><th class="right">Reorder at</th><th>Status</th><th>Next expiry</th><th>Supplier</th></tr></thead><tbody>${rows
            .map(
              (i) => `<tr><td><a class="link" href="#/items/${i.id}">${esc(i.name)}</a><span class="sub">${esc(i.storage_location || "—")}</span></td>
              <td><code>${esc(i.code || "—")}</code>${i.barcode ? `<span class="sub">🏷️ ${esc(i.barcode)}</span>` : ""}</td>
              <td>${esc(i.category)}</td><td class="right num"><strong>${i.available_stock}</strong> <span class="muted small">${esc(i.unit)}</span>${i.expired_stock ? `<span class="sub" style="color:var(--danger)">+${i.expired_stock} expired</span>` : ""}</td>
              <td class="right num">${i.reorder_level}</td><td>${statusBadge(i.status)}</td><td>${i.tracks_expiry ? expiryBadge(i.next_expiry) : '<span class="muted">n/a</span>'}</td><td>${esc(i.supplier_name || "—")}</td></tr>`
            )
            .join("")}</tbody></table></div>`;
        }
        $("#items-count").textContent = `${rows.length} of ${items.length} items`;
      };
      $("#f-q").addEventListener("input", (e) => { f.q = e.target.value; draw(); });
      $("#f-cat").addEventListener("change", (e) => { f.category = e.target.value; draw(); });
      $("#f-status").addEventListener("change", (e) => { f.status = e.target.value; draw(); });
      $("#v-cards").addEventListener("click", () => { f.view = "cards"; $("#v-cards").classList.remove("ghost"); $("#v-table").classList.add("ghost"); draw(); });
      $("#v-table").addEventListener("click", () => { f.view = "table"; $("#v-table").classList.remove("ghost"); $("#v-cards").classList.add("ghost"); draw(); });
      draw();
    });
    const isAdmin = state.user.role === "admin";
    const st = [["", "All statuses"], ["ok", "In stock"], ["low", "Low stock"], ["out", "Out of stock"], ["expiring", "Expiring soon"], ["expired", "Has expired stock"]];
    return `${pageHead("Items & stock", "Full catalogue of hospital medicines and supplies",
      `<button class="btn ghost" data-action="open-barcode-scan">${ICONS.barcode} Scan barcode</button><a class="btn ghost" href="/api/export/items.csv">Export CSV</a>${isAdmin ? '<button class="btn" data-action="new-item">+ Add item</button>' : ""}`)}
      <section class="panel"><div class="toolbar">
        <input type="search" id="f-q" placeholder="Search by name, code or barcode…" value="${esc(f.q)}" aria-label="Search items">
        <select id="f-cat" aria-label="Category"><option value="">All categories</option>${state.categories.map((c) => `<option${c === f.category ? " selected" : ""}>${esc(c)}</option>`).join("")}</select>
        <select id="f-status" aria-label="Status">${st.map(([v, l]) => `<option value="${v}"${v === f.status ? " selected" : ""}>${l}</option>`).join("")}</select>
        <button type="button" id="v-cards" class="btn sm ${f.view === "cards" ? "" : "ghost"}">Cards</button>
        <button type="button" id="v-table" class="btn sm ${f.view === "table" ? "" : "ghost"}">Table</button>
        <span class="muted small" id="items-count"></span></div>
        <div id="items-table"></div></section>`;
  }

  function itemFormHtml(it, suppliers) {
    it = it || { tracks_expiry: 1, unit: "units", reorder_level: 0, category: "Medicine" };
    return `<label class="field">Item name<input type="text" name="name" value="${esc(it.name || "")}" maxlength="120" required></label>
      <div class="grid3">
        <label class="field">Item code <span class="hint">(SKU)</span><input type="text" name="code" value="${esc(it.code || "")}" maxlength="40"></label>
        <label class="field">Barcode / EAN <span class="hint">(optional)</span><input type="text" name="barcode" value="${esc(it.barcode || "")}" maxlength="60"></label>
        <label class="field">Category<select name="category">${state.categories.map((c) => `<option${c === it.category ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
      </div>
      <div class="grid3"><label class="field">Unit<input type="text" name="unit" value="${esc(it.unit)}" maxlength="20" placeholder="strips, vials, pcs"></label>
      <label class="field">Reorder level<input type="number" name="reorder_level" min="0" step="1" value="${esc(it.reorder_level)}"></label>
      <label class="field">Storage location<input type="text" name="storage_location" value="${esc(it.storage_location || "")}" maxlength="80" placeholder="Rack B-2"></label></div>
      <label class="field">Default supplier<select name="supplier_id">${options(suppliers, "id", (s) => s.name, it.supplier_id ?? "", "— None —")}</select></label>
      <label class="check"><input type="checkbox" name="tracks_expiry"${it.tracks_expiry ? " checked" : ""}> Track batch expiry dates (medicines, reagents, sterile items)</label>
      <label class="field">Notes<textarea name="notes" maxlength="500">${esc(it.notes || "")}</textarea></label>`;
  }

  async function openItemModal(item) {
    const suppliers = await api("/suppliers");
    openModal(item ? "Edit item" : "Add item", itemFormHtml(item, suppliers), async (data) => {
      if (item) await api("/items/" + item.id, { method: "PUT", body: data });
      else await api("/items", { method: "POST", body: data });
      toast(item ? "Item updated." : "Item added.");
      reload();
    }, item ? "Save changes" : "Add item");
  }

  /* ================= item detail & audit log ================= */
  async function viewItem(id) {
    const { item, batches, movements, audits } = await api("/items/" + id);
    document.title = item.name + " — Redora";
    view()._item = item;
    const isAdmin = state.user.role === "admin";

    const batchRows = batches.length
      ? `<div class="table-wrap"><table><thead><tr><th>Batch</th><th>Store</th><th>Expiry</th><th class="right">In stock</th>${isAdmin ? '<th class="right">Unit cost</th>' : ""}<th>Received</th><th></th></tr></thead><tbody>${batches
          .map(
            (b) => `<tr><td><strong>${esc(b.batch_no)}</strong>${b.is_fefo_next ? ' <span class="badge fefo" title="First Expiry First Out - Dispense this batch next">★ FEFO: Next to Issue</span>' : ""}</td><td>Store #${b.store_id || 1}</td><td>${item.tracks_expiry ? expiryBadge(b.expiry_date) : "—"}</td><td class="right num"><strong>${b.quantity}</strong> <span class="muted small">${esc(item.unit)}</span></td>
            ${isAdmin ? `<td class="right num">${b.unit_cost != null ? fmtMoney(b.unit_cost) : "—"}</td>` : ""}
            <td class="small muted">${fmtTime(b.received_at)}</td>
            <td class="right" style="white-space:nowrap">${b.quantity > 0 ? `<button class="btn sm danger" data-action="writeoff" data-batch="${b.id}" data-batchno="${esc(b.batch_no)}" data-qty="${b.quantity}">${isAdmin ? "Write off" : "Request write-off"}</button>` : ""}
            ${isAdmin ? ` <button class="btn sm ghost" data-action="adjust" data-batch="${b.id}" data-batchno="${esc(b.batch_no)}" data-qty="${b.quantity}">Correct count</button>` : ""}</td></tr>`
          )
          .join("")}</tbody></table></div>`
      : '<div class="empty">No stock received yet.</div>';

    const auditRows = audits && audits.length
      ? `<div class="table-wrap"><table><thead><tr><th>Date & Time</th><th>User</th><th>Action</th><th>Changes Made</th></tr></thead><tbody>${audits
          .map((a) => {
            const chDesc = (a.changes || []).map((c) => `<strong>${esc(c.field)}</strong>: "${esc(c.old_value)}" → "${esc(c.new_value)}"`).join("; ");
            return `<tr><td class="small muted">${fmtTime(a.created_at)}</td><td>${esc(a.user_name || "System")}</td><td><span class="badge ${a.action === "create" ? "ok" : "adjust"}">${esc(a.action)}</span></td><td class="small">${chDesc}</td></tr>`;
          })
          .join("")}</tbody></table></div>`
      : '<div class="empty">No changes logged yet. Every edit made to item details will be recorded here.</div>';

    after(() => {
      $$(".tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          $$(".tab").forEach((t) => t.classList.remove("active"));
          $$(".tab-content").forEach((c) => c.classList.add("hidden"));
          tab.classList.add("active");
          const target = $("#" + tab.dataset.target);
          if (target) target.classList.remove("hidden");
        });
      });
    });

    return `<a class="back" href="#/items">← All items</a>
      ${pageHead(item.name, [item.code, item.barcode ? `Barcode: ${item.barcode}` : null, item.category].filter(Boolean).join(" · "),
        `<a class="btn" href="#/stock-in?item=${item.id}">Receive stock</a><a class="btn ghost" href="#/stock-out?item=${item.id}">Issue stock</a>${isAdmin ? '<button class="btn ghost" data-action="edit-item">Edit</button><button class="btn danger" data-action="deactivate-item">Deactivate</button>' : ""}`)}
      <div class="facts">
        <div class="fact"><div class="l">Available</div><div class="v">${item.available_stock} ${esc(item.unit)}</div><div>${statusBadge(item.status)}</div></div>
        <div class="fact"><div class="l">Reorder level</div><div class="v">${item.reorder_level}</div></div>
        <div class="fact"><div class="l">Supplier</div><div class="v" style="font-size:1.05rem">${esc(item.supplier_name || "—")}</div></div>
        <div class="fact"><div class="l">Location</div><div class="v" style="font-size:1.05rem">${esc(item.storage_location || "—")}</div></div>
      </div>
      ${item.expired_stock ? `<div class="form-error">${item.expired_stock} ${esc(item.unit)} of expired stock is on hand and can't be issued. Write it off below once it's removed from the shelf.</div>` : ""}
      ${item.notes ? `<p class="muted">${esc(item.notes)}</p>` : ""}

      <div class="tabs">
        <button class="tab active" data-target="tab-batches">Batches on hand (${batches.length})</button>
        <button class="tab" data-target="tab-movements">Stock movements</button>
        <button class="tab" data-target="tab-audit">Change log (${(audits || []).length})</button>
      </div>

      <div id="tab-batches" class="tab-content">
        <section class="panel"><div class="panel-head"><h2>Batch breakdown</h2></div>${batchRows}</section>
      </div>
      <div id="tab-movements" class="tab-content hidden">
        <section class="panel"><div class="panel-head"><h2>Movement history</h2></div>${movementTable(movements, { showItem: false })}</section>
      </div>
      <div id="tab-audit" class="tab-content hidden">
        <section class="panel"><div class="panel-head"><h2>Item change log</h2><span class="muted small">Full audit trail of all detail modifications</span></div>${auditRows}</section>
      </div>`;
  }

  function writeoffModal(batchId, batchNo, qty) {
    const isAdmin = state.user.role === "admin";
    const title = isAdmin ? `Write off batch ${batchNo}` : `Submit Write-off Request — Batch ${batchNo}`;
    const policyNotice = isAdmin
      ? '<p class="muted small">Administrator authorization: stock will be deducted immediately from this batch and logged permanently in audit movements.</p>'
      : '<p class="muted small" style="background:#fef3c7;border:1px solid #fde68a;padding:8px 10px;border-radius:6px;color:#92400e"><strong>Two-step Hospital Safeguard:</strong> Pharmacy staff can submit write-off requests for expired or damaged items. Stock will be deducted once reviewed and approved by an Administrator.</p>';

    openModal(title, `${policyNotice}
      <label class="field">Quantity to write off <span class="hint">(up to ${qty})</span><input type="number" name="quantity" min="1" max="${qty}" step="1" value="${qty}" required></label>
      <label class="field">Reason for write-off<input type="text" name="reason" maxlength="200" placeholder="Expired date passed, vial broken, cold-chain failure…" required></label>`,
      async (data) => {
        const res = await api("/stock/writeoff", { method: "POST", body: { batch_id: batchId, quantity: data.quantity, reason: data.reason } });
        toast(res.message || (isAdmin ? "Stock written off." : "Write-off request submitted for Admin approval."));
        reload();
      }, isAdmin ? "Write off stock" : "Submit Request for Approval");
  }
  function adjustModal(batchId, batchNo, qty) {
    openModal(`Correct count — batch ${batchNo}`, `<p class="muted">Recorded quantity: <strong>${qty}</strong>. Use this after a physical stock count. The correction is logged in history.</p>
      <label class="field">Actual quantity counted<input type="number" name="new_quantity" min="0" step="1" value="${qty}" required></label>
      <label class="field">Reason<input type="text" name="reason" maxlength="200" placeholder="Stock count, data entry error…" required></label>`,
      async (data) => {
        await api("/stock/adjust", { method: "POST", body: { batch_id: batchId, new_quantity: data.new_quantity, reason: data.reason } });
        toast("Stock count corrected.");
        reload();
      }, "Save correction");
  }

  /* ================= receive stock ================= */
  async function viewStockIn(params) {
    document.title = "Receive stock — Redora";
    const [items, suppliers, stores, recent] = await Promise.all([
      api("/items"),
      api("/suppliers"),
      api("/stores"),
      api("/movements?type=in&limit=8"),
    ]);
    const pre = params.get("item") || "";
    after(() => {
      const form = $("#in-form");
      const sel = $("[name=item_id]", form);
      const hint = $("#in-hint");
      const expiryField = $("#expiry-field");
      const update = () => {
        const it = items.find((i) => String(i.id) === sel.value);
        if (!it) { hint.classList.add("hidden"); return; }
        hint.classList.remove("hidden");
        hint.textContent = `Currently ${it.available_stock} ${it.unit} available${it.reorder_level ? ` · reorder at ${it.reorder_level}` : ""}.`;
        expiryField.classList.toggle("hidden", !it.tracks_expiry);
        $("[name=expiry_date]", form).required = !!it.tracks_expiry;
        if (it.supplier_id) $("[name=supplier_id]", form).value = it.supplier_id;
        $("[name=batch_no]", form).placeholder = it.tracks_expiry ? "From the pack label" : "Optional";
      };
      sel.addEventListener("change", update);
      update();
      bindForm(form, async (data) => {
        if (!data.item_id) throw new Error("Choose an item.");
        await api("/stock/in", { method: "POST", body: data });
        toast("Stock received.");
        reload();
      });
    });
    return `${pageHead("Receive stock", "Record a delivery from a supplier into a store", `<button class="btn ghost" data-action="open-barcode-scan">${ICONS.barcode} Scan item barcode</button>`)}
      <div class="cols2" style="align-items:start" id="settings-sec-depts">
        <section class="panel"><div class="panel-body"><form id="in-form" novalidate><div class="form-error" role="alert"></div>
          <div class="grid2">
            <label class="field">Store / Branch<select name="store_id">${options(stores, "id", (s) => s.name, 1)}</select></label>
            <label class="field">Item<select name="item_id" required>${options(items, "id", (i) => i.name + (i.code ? ` (${i.code})` : ""), pre, "Select an item…")}</select></label>
          </div>
          <div class="stock-hint hidden" id="in-hint"></div>
          <div class="grid2"><label class="field">Batch / lot number<input type="text" name="batch_no" maxlength="40"></label>
          <label class="field">Quantity received<input type="number" name="quantity" min="1" step="1" required></label></div>
          <div id="expiry-field"><label class="field">Expiry date<input type="date" name="expiry_date" min="${new Date().toISOString().slice(0, 10)}"></label></div>
          <div class="grid2">
            ${state.user.role === "admin"
              ? '<label class="field">Unit purchase cost (₹ / $)<input type="number" name="unit_cost" min="0" step="0.01" placeholder="Admin cost record"></label>'
              : '<input type="hidden" name="unit_cost" value="">'}
            <label class="field">Supplier<select name="supplier_id">${options(suppliers, "id", (s) => s.name, "", "— None —")}</select></label>
          </div>
          <label class="field">Invoice / PO number <span class="hint">(optional)</span><input type="text" name="reference" maxlength="80"></label>
          <label class="field">Notes <span class="hint">(optional)</span><input type="text" name="notes" maxlength="300"></label>
          <button class="btn" type="submit">Receive stock</button></form></div></section>
        <section class="panel"><div class="panel-head"><h2>Recently received</h2></div>${movementTable(recent)}</section>
      </div>`;
  }

  /* ================= issue stock ================= */
  async function viewStockOut(params) {
    document.title = "Issue stock — Redora";
    const [items, depts, stores, recent] = await Promise.all([
      api("/items"),
      api("/departments"),
      api("/stores"),
      api("/movements?type=out&limit=8"),
    ]);
    const pre = params.get("item") || "";
    after(() => {
      const form = $("#out-form");
      const sel = $("[name=item_id]", form);
      const hint = $("#out-hint");
      const qty = $("[name=quantity]", form);
      const update = () => {
        const it = items.find((i) => String(i.id) === sel.value);
        if (!it) { hint.classList.add("hidden"); qty.removeAttribute("max"); return; }
        hint.classList.remove("hidden");
        hint.classList.toggle("warn", it.available_stock <= 0);
        hint.textContent = it.available_stock <= 0
          ? `None available to issue${it.expired_stock ? ` (${it.expired_stock} ${it.unit} expired)` : ""}.`
          : `${it.available_stock} ${it.unit} available — oldest-expiry batches are issued first.${it.expired_stock ? ` ${it.expired_stock} expired ${it.unit} excluded.` : ""}`;
        qty.max = Math.max(it.available_stock, 1);
      };
      sel.addEventListener("change", update);
      update();
      bindForm(form, async (data) => {
        if (!data.item_id) throw new Error("Choose an item.");
        await api("/stock/out", { method: "POST", body: data });
        toast("Stock issued.");
        reload();
      });
      if (params.get("mode") === "return") {
        openStockReturnModal(items, depts, stores);
      }
    });
    return `${pageHead("Issue stock", "Dispense medicine or supplies to a hospital ward or clinic", `<button class="btn ghost" data-action="return-stock">↩ Return from Ward</button><button class="btn ghost" data-action="open-barcode-scan">${ICONS.barcode} Scan item barcode</button>`)}
      <div class="cols2" style="align-items:start" id="settings-sec-depts">
        <section class="panel"><div class="panel-body"><form id="out-form" novalidate><div class="form-error" role="alert"></div>
          <div class="grid2">
            <label class="field">From store<select name="store_id">${options(stores, "id", (s) => s.name, 1)}</select></label>
            <label class="field">Item<select name="item_id" required>${options(items, "id", (i) => `${i.name}${i.code ? ` (${i.code})` : ""} — ${i.available_stock} ${i.unit}`, pre, "Select an item…")}</select></label>
          </div>
          <div class="stock-hint hidden" id="out-hint"></div>
          <div class="grid2"><label class="field">Quantity<input type="number" name="quantity" min="1" step="1" required></label>
          <label class="field">Issue to department<select name="department_id" required>${options(depts, "id", (d) => d.name, "", "Select…")}</select></label></div>
          <label class="field">Requisition / indent number <span class="hint">(optional)</span><input type="text" name="reference" maxlength="80"></label>
          <label class="field">Notes <span class="hint">(optional)</span><input type="text" name="notes" maxlength="300"></label>
          <button class="btn" type="submit">Issue stock</button></form></div></section>
        <section class="panel"><div class="panel-head"><h2>Recently issued</h2></div>${movementTable(recent)}</section>
      </div>`;
  }

  /* ================= ward stock return ================= */
  async function openStockReturnModal(items, depts, stores) {
    if (!items || !depts || !stores) {
      [items, depts, stores] = await Promise.all([api("/items"), api("/departments"), api("/stores")]);
    }
    const html = `<label class="field">Medicine / Item<select name="item_id" required>
        ${options(items, "id", (i) => `${i.name}${i.code ? ` (${i.code})` : ""}`, "", "Select returned item…")}
      </select></label>
      <div class="grid2">
        <label class="field">Returning Department / Ward<select name="department_id" required>
          ${options(depts, "id", (d) => d.name, "", "Select ward…")}
        </select></label>
        <label class="field">Return to Store<select name="store_id" required>
          ${options(stores, "id", (s) => s.name, 1)}
        </select></label>
      </div>
      <div class="grid2">
        <label class="field">Batch No<input type="text" name="batch_no" maxlength="40" placeholder="e.g. BATCH-01" required></label>
        <label class="field">Quantity Returned<input type="number" name="quantity" min="1" step="1" required></label>
      </div>
      <label class="field">Expiry Date (if new/unrecorded batch)<input type="date" name="expiry_date"></label>
      <label class="field">Reason for Return<select name="notes" required>
        <option value="Unopened - Patient discharged">Unopened - Patient discharged</option>
        <option value="Procedure cancelled / rescheduled">Procedure cancelled / rescheduled</option>
        <option value="Excess ward indent returned">Excess ward indent returned</option>
        <option value="Incorrect ward requisition returned">Incorrect ward requisition returned</option>
        <option value="Other ward return">Other ward return</option>
      </select></label>`;

    openModal("Ward Stock Return (Put back into store)", html, async (data) => {
      await api("/stock/return", { method: "POST", body: data });
      toast("Stock successfully returned to store inventory.");
      reload();
    }, "Confirm Ward Return");
  }

  /* ================= ward indents & FEFO dispensing ================= */
  async function openNewIndentModal(depts, stores, items) {
    if (!depts || !stores || !items) {
      [depts, stores, items] = await Promise.all([api("/departments"), api("/stores"), api("/items")]);
    }
    const itemOptions = items.map((i) => `<option value="${i.id}">${esc(i.name)} (${esc(i.unit)}) — Avail: ${i.available_stock}</option>`).join("");
    const body = `
      <div class="grid2">
        <label class="field">Requesting Ward / Clinic<select name="department_id" required>
          ${options(depts, "id", (d) => d.name, "", "Select requesting ward…")}
        </select></label>
        <label class="field">Fulfilling Store<select name="store_id">${options(stores, "id", (s) => s.name, 1)}</select></label>
      </div>
      <label class="field">Priority / Urgency<select name="priority" required>
        <option value="routine">Routine Ward Restock (Standard shift replenishment)</option>
        <option value="urgent">⚡ Urgent (Required within 2 hours)</option>
        <option value="stat">🚨 STAT Emergency (Immediate bedside requirement)</option>
      </select></label>
      <div class="panel-head" style="padding:10px 0 6px"><h3>Requested Medicines & Items</h3><button type="button" class="btn sm ghost" id="indent-add-row">+ Add Item</button></div>
      <div id="indent-rows" style="display:flex;flex-direction:column;gap:10px;margin-bottom:14px">
        <div class="grid2 indent-item-row" style="grid-template-columns: 2fr 1fr">
          <select class="indent-item-sel" required><option value="">Select item…</option>${itemOptions}</select>
          <input type="number" class="indent-item-qty" placeholder="Quantity" min="1" required>
        </div>
      </div>
      <label class="field">Clinical Indication / Notes <span class="hint">(optional)</span><textarea name="notes" placeholder="e.g. Bed #14 emergency procedure, OT list..." maxlength="300"></textarea></label>
    `;
    const modal = openModal("Raise Ward Indent / Requisition", body, async (data, form) => {
      const rows = $$(".indent-item-row", form);
      const indentItems = [];
      for (const r of rows) {
        const itemId = $(".indent-item-sel", r).value;
        const qty = $(".indent-item-qty", r).value;
        if (itemId && qty) {
          indentItems.push({ item_id: Number(itemId), requested_qty: Number(qty) });
        }
      }
      if (!indentItems.length) throw new Error("Add at least one item.");
      const payload = {
        department_id: Number(data.department_id),
        store_id: Number(data.store_id || 1),
        priority: data.priority,
        notes: data.notes,
        items: indentItems,
      };
      const res = await api("/indents", { method: "POST", body: payload });
      toast(`Ward Indent ${res.indent_number} submitted.`);
      location.hash = `#/indents/${res.id}`;
    }, "Submit Ward Indent", true);

    $("#indent-add-row", modal).addEventListener("click", () => {
      const row = document.createElement("div");
      row.className = "grid2 indent-item-row";
      row.style.cssText = "grid-template-columns: 2fr 1fr";
      row.innerHTML = `
        <select class="indent-item-sel" required><option value="">Select item…</option>${itemOptions}</select>
        <input type="number" class="indent-item-qty" placeholder="Quantity" min="1" required>
      `;
      $("#indent-rows", modal).appendChild(row);
    });
  }

  async function viewIndents(params) {
    document.title = "Ward Indents — Redora";
    const statusFilter = params.get("status") || "";
    const priorityFilter = params.get("priority") || "";
    const [indents, depts] = await Promise.all([
      api(`/indents?status=${encodeURIComponent(statusFilter)}&priority=${encodeURIComponent(priorityFilter)}`),
      api("/departments"),
    ]);

    after(() => {
      $("#f-ind-status").addEventListener("change", (e) => {
        params.set("status", e.target.value);
        location.hash = "#/indents?" + params.toString();
      });
      $("#f-ind-priority").addEventListener("change", (e) => {
        params.set("priority", e.target.value);
        location.hash = "#/indents?" + params.toString();
      });
    });

    const rowsHtml = indents.length
      ? indents.map((ind) => `<tr>
          <td><strong><a class="link" href="#/indents/${ind.id}">${esc(ind.indent_number)}</a></strong></td>
          <td><strong>${esc(ind.department_name)}</strong></td>
          <td>${indentPriorityBadge(ind.priority)}</td>
          <td>${ind.items.map(it => `<div>${esc(it.item_name)}: <strong>${it.dispensed_qty || 0} / ${it.requested_qty}</strong> <span class="muted small">${esc(it.unit || "")}</span></div>`).join("")}</td>
          <td>${indentStatusBadge(ind.status)}</td>
          <td class="small">${esc(ind.requested_by_name)}<span class="sub">${fmtTime(ind.requested_at)}</span></td>
          <td class="right" style="white-space:nowrap">
            ${ind.status === "pending" ? `<button class="btn sm" data-action="dispense-indent" data-id="${ind.id}">⚡ Dispense (FEFO)</button> <button class="btn sm danger" data-action="cancel-indent" data-id="${ind.id}">Cancel</button> ` : ""}
            <a href="#/indents/${ind.id}" class="btn sm ghost">Dispense Slip</a>
          </td>
        </tr>`).join("")
      : '<tr><td colspan="7" class="empty">No ward indents found.</td></tr>';

    return `${pageHead("Ward Indents & Requisitions", "Central Pharmacy dispatch queue — Wards request medicines & Central Pharmacy dispenses via FEFO",
      `<button class="btn" data-action="new-indent">+ Raise Ward Indent</button><button class="btn ghost" data-action="return-stock">↩ Return from Ward</button>`)}
      <section class="panel">
        <div class="toolbar">
          <select id="f-ind-status" aria-label="Filter status">
            <option value=""${statusFilter === "" ? " selected" : ""}>All statuses</option>
            <option value="pending"${statusFilter === "pending" ? " selected" : ""}>Pending Dispensing</option>
            <option value="partially_dispensed"${statusFilter === "partially_dispensed" ? " selected" : ""}>Partially Dispensed (Shortage)</option>
            <option value="fulfilled"${statusFilter === "fulfilled" ? " selected" : ""}>Fulfilled (FEFO)</option>
            <option value="cancelled"${statusFilter === "cancelled" ? " selected" : ""}>Cancelled</option>
          </select>
          <select id="f-ind-priority" aria-label="Filter priority">
            <option value=""${priorityFilter === "" ? " selected" : ""}>All priorities</option>
            <option value="stat"${priorityFilter === "stat" ? " selected" : ""}>🚨 STAT Emergency</option>
            <option value="urgent"${priorityFilter === "urgent" ? " selected" : ""}>⚡ Urgent</option>
            <option value="routine"${priorityFilter === "routine" ? " selected" : ""}>Routine Ward Restock</option>
          </select>
          <span class="muted small" style="margin-left:auto">${indents.length} indent(s)</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Indent #</th>
                <th>Ward / Department</th>
                <th>Priority</th>
                <th>Items (Dispensed / Req)</th>
                <th>Status</th>
                <th>Requested By</th>
                <th class="right">Action</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </section>`;
  }

  async function viewIndentDetail(id) {
    const ind = await api("/indents/" + id);
    document.title = `${ind.indent_number} — Redora`;
    const isOpen = ind.status === "pending" || ind.status === "partially_dispensed";
    const shortageItems = (ind.items || []).filter((it) => it.shortage_qty > 0);
    const shortageBanner = shortageItems.length
      ? `<div class="alert-banner warn" style="margin-bottom:16px">
          <span>⚠️ <strong>Shortage Flagged:</strong> ${shortageItems.map((it) => `${esc(it.item_name)} (short ${it.shortage_qty} ${esc(it.unit || "")})`).join(", ")}. Indent stays open until fulfilled.</span>
        </div>`
      : "";

    return `<a class="back" href="#/indents">← All ward indents</a>
      ${pageHead(
        `Ward Indent ${ind.indent_number}`,
        `Requisition for ${esc(ind.department_name)} · Status: ${ind.status.toUpperCase()}`,
        `<button class="btn ghost" data-action="print-slip">${ICONS.print} Print Dispense Slip</button>` +
        (isOpen ? ` <button class="btn" data-action="dispense-indent" data-id="${ind.id}">⚡ Run FEFO Dispense</button> <button class="btn danger" data-action="cancel-indent" data-id="${ind.id}">Cancel</button>` : "")
      )}
      ${shortageBanner}
      <div class="indent-slip">
        <div class="indent-slip-header">
          <div>
            <div style="font-size:0.8rem;text-transform:uppercase;color:var(--muted);font-weight:700">Hospital Pharmacy Requisition & Dispense Voucher</div>
            <div class="indent-slip-title">REDORA CENTRAL PHARMACY</div>
            <div class="small muted">Dispense Protocol: First Expiry First Out (FEFO) Audited</div>
          </div>
          <div style="text-align:right">
            <div style="font-size:1.25rem;font-weight:800;color:#0f172a">${esc(ind.indent_number)}</div>
            <div>${indentPriorityBadge(ind.priority)}</div>
          </div>
        </div>

        <div class="indent-slip-meta">
          <div><span>Ward / Department:</span><strong>${esc(ind.department_name)}</strong></div>
          <div><span>Fulfilling Store:</span><strong>${esc(ind.store_name)}</strong></div>
          <div><span>Requisition Status:</span><div>${indentStatusBadge(ind.status)}</div></div>
          <div><span>Requested By:</span><strong>${esc(ind.requested_by_name)}</strong></div>
          <div><span>Request Time:</span><strong>${fmtTime(ind.requested_at)}</strong></div>
          <div><span>Clinical Notes:</span><strong>${esc(ind.notes || "None")}</strong></div>
          ${ind.dispensed_at ? `
            <div><span>Dispensed By:</span><strong>${esc(ind.dispensed_by_name)}</strong></div>
            <div><span>Dispensed Time:</span><strong>${fmtTime(ind.dispensed_at)}</strong></div>
            <div><span>Dispense Method:</span><strong>FEFO Algorithm (Batch Validated)</strong></div>
          ` : ""}
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Medicine / Item</th>
                <th class="right">Requested</th>
                <th class="right">Available</th>
                <th>FEFO Batch / Batches Issued</th>
                <th class="right">Dispensed</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${ind.items.map((it) => {
                const dispensed = it.dispensed_qty || 0;
                const remaining = Math.max(0, it.requested_qty - dispensed);
                const lineStatus = remaining === 0
                  ? '<span class="badge ok">Fulfilled</span>'
                  : (it.shortage_qty > 0 ? `<span class="badge low">Short ${it.shortage_qty}</span>` : '<span class="badge ordered">Ready</span>');
                const batchInfo = (it.batches_dispensed && it.batches_dispensed.length)
                  ? it.batches_dispensed.map((b) => `<span class="badge in">Batch <strong>${esc(b.batch_no)}</strong>: ${b.quantity} ${esc(it.unit || "")} (${b.expiry_date ? `Exp: ${fmtDay(b.expiry_date)}` : "No exp"})</span> `).join("")
                  : (it.fefo_batch
                      ? `<span class="badge fefo">★ ${esc(it.fefo_batch.batch_no)} (${it.fefo_batch.expiry_date ? `Exp: ${fmtDay(it.fefo_batch.expiry_date)}` : "No exp"})</span>`
                      : '<span class="badge expired">No valid stock</span>');
                return `<tr>
                  <td><strong>${esc(it.item_name)}</strong></td>
                  <td class="right num"><strong>${it.requested_qty}</strong> <span class="muted small">${esc(it.unit || "")}</span></td>
                  <td class="right num">${it.available_stock ?? "—"} <span class="muted small">${esc(it.unit || "")}</span></td>
                  <td>${batchInfo}</td>
                  <td class="right num" style="color:#16a34a"><strong>${dispensed}</strong> <span class="muted small">${esc(it.unit || "")}</span></td>
                  <td>${lineStatus}</td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>

        <div class="slip-signatures">
          <div class="slip-sign-box">
            <div class="slip-sign-line"></div>
            <div class="slip-sign-title">Pharmacist / Dispenser Signature</div>
            <div class="small muted">${ind.dispensed_by_name ? `Dispensed by: ${esc(ind.dispensed_by_name)}` : "Central Pharmacy Staff"}</div>
          </div>
          <div class="slip-sign-box">
            <div class="slip-sign-line"></div>
            <div class="slip-sign-title">Receiving Ward Nurse / Doctor Signature</div>
            <div class="small muted">${esc(ind.department_name)} Staff</div>
          </div>
        </div>
      </div>`;
  }

  /* ================= stock transfers between stores ================= */
  async function viewTransfers() {
    document.title = "Stock transfers — Redora";
    const [stores, items, recentTransfers] = await Promise.all([
      api("/stores"),
      api("/items"),
      api("/movements?type=transfer&limit=15"),
    ]);

    after(() => {
      const form = $("#transfer-form");
      const fromSel = $("[name=from_store_id]", form);
      const toSel = $("[name=to_store_id]", form);
      const itemSel = $("[name=item_id]", form);
      const batchSel = $("[name=batch_id]", form);
      const hint = $("#trf-hint");

      const loadBatches = async () => {
        const itemId = itemSel.value;
        const fromId = fromSel.value;
        batchSel.innerHTML = '<option value="">Loading batches…</option>';
        if (!itemId || !fromId) {
          batchSel.innerHTML = '<option value="">Select item & source store first</option>';
          hint.classList.add("hidden");
          return;
        }
        const itemData = await api("/items/" + itemId);
        const valid = (itemData.batches || []).filter((b) => Number(b.store_id || 1) === Number(fromId) && b.quantity > 0);
        batchSel.innerHTML = options(valid, "id", (b) => `Batch ${b.batch_no} (${b.quantity} on hand${b.expiry_date ? `, exp ${fmtDay(b.expiry_date)}` : ""})`, "", "Select a batch…");
      };

      fromSel.addEventListener("change", loadBatches);
      itemSel.addEventListener("change", loadBatches);
      batchSel.addEventListener("change", () => {
        const it = items.find((i) => String(i.id) === itemSel.value);
        hint.classList.remove("hidden");
        hint.textContent = `Transferring within ${it?.unit || "units"}. Ensure stock is physically moved to destination.`;
      });

      bindForm(form, async (data) => {
        if (!data.batch_id) throw new Error("Select a batch to transfer.");
        await api("/stock/transfer", { method: "POST", body: data });
        toast("Stock transferred successfully.");
        reload();
      });
    });

    return `${pageHead("Stock transfers", "Move stock between central stores, satellite pharmacies and surgical stores")}
      <div class="cols2" style="align-items:start" id="settings-sec-depts">
        <section class="panel"><div class="panel-body"><form id="transfer-form" novalidate><div class="form-error" role="alert"></div>
          <div class="grid2">
            <label class="field">Source store (Transfer from)<select name="from_store_id" required>${options(stores, "id", (s) => s.name, 1)}</select></label>
            <label class="field">Destination store (Transfer to)<select name="to_store_id" required>${options(stores, "id", (s) => s.name, stores[1]?.id || "")}</select></label>
          </div>
          <label class="field">Item to transfer<select name="item_id" required>${options(items, "id", (i) => i.name, "", "Select item…")}</select></label>
          <label class="field">Batch<select name="batch_id" required><option value="">Select source store & item first</option></select></label>
          <div class="stock-hint hidden" id="trf-hint"></div>
          <div class="grid2">
            <label class="field">Quantity to transfer<input type="number" name="quantity" min="1" step="1" required></label>
            <label class="field">Transfer reference <span class="hint">(optional)</span><input type="text" name="reference" placeholder="e.g. TRF-ER-01" maxlength="60"></label>
          </div>
          <label class="field">Notes <span class="hint">(optional)</span><input type="text" name="notes" placeholder="Requested by ER nursing incharge…" maxlength="250"></label>
          <button class="btn" type="submit">Transfer stock</button></form></div></section>
        <section class="panel"><div class="panel-head"><h2>Recent transfers</h2></div>${movementTable(recentTransfers)}</section>
      </div>`;
  }

  /* ================= purchase orders & supplier invoices ================= */
  async function viewPurchaseOrders(params) {
    document.title = "Purchase orders — Redora";
    const status = params.get("status") || "";
    const pos = await api("/purchase-orders" + (status ? "?status=" + status : ""));
    const suppliers = await api("/suppliers");
    view()._suppliers = suppliers;
    const isAdmin = state.user.role === "admin";

    const stOptions = [["", "All POs"], ["draft", "Drafts"], ["ordered", "Ordered"], ["partially_received", "Partially received"], ["received", "Received"], ["cancelled", "Cancelled"]];

    return `${pageHead("Purchase orders & supplier invoices", "Track supplier procurement from purchase order to delivery and invoice reconciliation",
      '<button class="btn" data-action="new-po">+ New purchase order</button>')}
      <section class="panel"><div class="toolbar">
        <select id="po-filter-status" aria-label="Status filter">${stOptions.map(([v, l]) => `<option value="${v}"${v === status ? " selected" : ""}>${l}</option>`).join("")}</select>
        <span class="muted small">${pos.length} order${pos.length === 1 ? "" : "s"}</span>
      </div>
      ${pos.length
        ? `<div class="table-wrap"><table><thead><tr><th>PO Number</th><th>Supplier</th><th>Store</th><th>Status</th><th>Invoice #</th>${isAdmin ? '<th class="right">Total</th>' : ""}<th>Date</th><th></th></tr></thead><tbody>${pos
            .map(
              (p) => `<tr><td><strong><a class="link" href="#/purchase-orders/${p.id}">${esc(p.po_number)}</a></strong></td>
              <td>${esc(p.supplier_name || "—")}</td><td>${esc(p.store_name || "Main")}</td><td>${poBadge(p.status)}</td>
              <td>${p.invoice_number ? `<code>${esc(p.invoice_number)}</code>` : '<span class="muted">—</span>'}</td>
              ${isAdmin ? `<td class="right num"><strong>${p.total_amount != null ? fmtMoney(p.total_amount) : "—"}</strong></td>` : ""}
              <td class="small muted">${p.ordered_at || p.created_at.slice(0, 10)}</td>
              <td class="right"><a class="btn sm ghost" href="#/purchase-orders/${p.id}">View order</a></td></tr>`
            )
            .join("")}</tbody></table></div>`
        : '<div class="empty">No purchase orders found.</div>'}</section>`;
  }

  async function viewPurchaseOrderDetail(id) {
    const po = await api("/purchase-orders/" + id);
    document.title = `${po.po_number} — Redora`;
    view()._po = po;
    const isReceived = po.status === "received";
    const isAdmin = state.user.role === "admin";

    const itemRows = (po.items || [])
      .map(
        (it) => `<tr>
          <td><strong>${esc(it.item_name)}</strong></td>
          <td class="right num">${it.quantity} ${esc(it.unit)}</td>
          ${isAdmin ? `<td class="right num">${it.unit_cost != null ? fmtMoney(it.unit_cost) : "—"}</td>` : ""}
          ${isAdmin ? `<td class="right num"><strong>${it.unit_cost != null ? fmtMoney(it.quantity * it.unit_cost) : "—"}</strong></td>` : ""}
          <td class="right num"><span class="${it.received_qty >= it.quantity ? "pos" : "neg"}">${it.received_qty || 0}</span> / ${it.quantity}</td>
        </tr>`
      )
      .join("");

    return `<a class="back" href="#/purchase-orders">← All purchase orders</a>
      ${pageHead(po.po_number, `Order status: ${po.status.toUpperCase()} · Destination: ${po.store_name || "Main Central Pharmacy"}`,
        `<button class="btn ghost" onclick="window.print()">${ICONS.print} Print PO</button>
        ${po.status === "draft" ? `<button class="btn" data-action="order-po" data-id="${po.id}">Mark as Ordered</button>` : ""}
        ${!isReceived && po.status !== "cancelled" ? `<button class="btn" data-action="receive-po-modal" data-id="${po.id}">Receive goods & invoice</button>` : ""}
        ${!isReceived && po.status !== "cancelled" ? `<button class="btn danger" data-action="cancel-po" data-id="${po.id}">Cancel</button>` : ""}`)}
      <div class="cols2">
        <section class="panel"><div class="panel-head"><h2>Supplier information</h2></div><div class="panel-body">
          <p><strong>${esc(po.supplier_name)}</strong></p>
          <p class="muted small">${po.supplier_phone ? `Phone: ${esc(po.supplier_phone)} · ` : ""}${po.supplier_email ? `Email: ${esc(po.supplier_email)}` : ""}</p>
          ${po.notes ? `<p class="small"><strong>Notes:</strong> ${esc(po.notes)}</p>` : ""}
        </div></section>
        <section class="panel"><div class="panel-head"><h2>Invoice & Delivery details</h2></div><div class="panel-body">
          <p>Status: ${poBadge(po.status)}</p>
          <p>Invoice number: ${po.invoice_number ? `<code>${esc(po.invoice_number)}</code>` : '<span class="muted">Pending supplier invoice</span>'}</p>
          <p class="muted small">Ordered on: ${po.ordered_at || "Not sent"} · Received on: ${po.received_at || "Pending"}</p>
        </div></section>
      </div>
      <section class="panel"><div class="panel-head"><h2>Line items</h2>${isAdmin ? `<span class="muted">Grand total: <strong>${fmtMoney(po.total_amount)}</strong></span>` : ""}</div>
        <div class="table-wrap"><table><thead><tr><th>Item</th><th class="right">Ordered qty</th>${isAdmin ? '<th class="right">Unit price</th><th class="right">Total</th>' : ""}<th class="right">Received so far</th></tr></thead><tbody>${itemRows}</tbody></table></div>
      </section>`;
  }

  function openNewPOModal(suppliers, items, stores) {
    const itemOptions = items.map((i) => `<option value="${i.id}">${esc(i.name)} (${esc(i.unit)})</option>`).join("");
    const body = `
      <div class="grid2">
        <label class="field">Supplier<select name="supplier_id" required>${options(suppliers, "id", (s) => s.name, "", "Choose supplier…")}</select></label>
        <label class="field">Deliver to store<select name="store_id">${options(stores, "id", (s) => s.name, 1)}</select></label>
      </div>
      <label class="field">Supplier Invoice / Ref # <span class="hint">(optional if known)</span><input type="text" name="invoice_number" maxlength="60"></label>
      <label class="field">Order notes<textarea name="notes" placeholder="Delivery instructions or urgency details…" maxlength="300"></textarea></label>
      <div class="panel-head" style="padding:10px 0 6px"><h3>Order Items</h3><button type="button" class="btn sm ghost" id="po-add-row">+ Add Item</button></div>
      <div id="po-rows" style="display:flex;flex-direction:column;gap:10px;margin-bottom:14px">
        <div class="grid3 po-item-row">
          <select class="po-item-sel" required><option value="">Select item…</option>${itemOptions}</select>
          <input type="number" class="po-item-qty" placeholder="Quantity" min="1" required>
          <input type="number" class="po-item-cost" placeholder="Unit cost" min="0" step="0.01" required>
        </div>
      </div>
    `;
    const modal = openModal("Create Purchase Order", body, async (data, form) => {
      const rows = $$(".po-item-row", form);
      const poItems = [];
      for (const r of rows) {
        const itemId = $(".po-item-sel", r).value;
        const qty = $(".po-item-qty", r).value;
        const cost = $(".po-item-cost", r).value;
        if (itemId && qty) {
          poItems.push({ item_id: Number(itemId), quantity: Number(qty), unit_cost: Number(cost) || 0 });
        }
      }
      if (!poItems.length) throw new Error("Add at least one item.");
      const payload = { ...data, items: poItems, status: "ordered" };
      const res = await api("/purchase-orders", { method: "POST", body: payload });
      toast(`PO ${res.po_number} created.`);
      location.hash = `#/purchase-orders/${res.id}`;
    }, "Create & Send PO", true);

    $("#po-add-row", modal).addEventListener("click", () => {
      const row = document.createElement("div");
      row.className = "grid3 po-item-row";
      row.innerHTML = `
        <select class="po-item-sel" required><option value="">Select item…</option>${itemOptions}</select>
        <input type="number" class="po-item-qty" placeholder="Quantity" min="1" required>
        <input type="number" class="po-item-cost" placeholder="Unit cost" min="0" step="0.01" required>
      `;
      $("#po-rows", modal).appendChild(row);
    });
  }

  function openReceivePOModal(po) {
    const todayStr = new Date().toISOString().slice(0, 10);
    const itemInputs = po.items
      .map(
        (it) => `
        <div style="border:1px solid var(--line);border-radius:8px;padding:12px;margin-bottom:10px">
          <p style="margin:0 0 6px"><strong>${esc(it.item_name)}</strong> · Ordered: ${it.quantity} ${esc(it.unit)} (Received: ${it.received_qty || 0})</p>
          <div class="grid3">
            <label class="field">Batch number<input type="text" name="batch_${it.item_id}" placeholder="Batch on pack" required></label>
            <label class="field">Expiry date<input type="date" name="expiry_${it.item_id}" min="${todayStr}" required></label>
            <label class="field">Quantity receiving now<input type="number" name="qty_${it.item_id}" value="${Math.max(0, it.quantity - (it.received_qty || 0))}" min="0" max="${it.quantity}"></label>
          </div>
        </div>
      `
      )
      .join("");

    const body = `
      <label class="field">Supplier Invoice Number<input type="text" name="invoice_number" value="${esc(po.invoice_number || "")}" placeholder="e.g. INV-2026-904" required></label>
      <div class="panel-head" style="padding:6px 0"><h3>Batch details received</h3></div>
      ${itemInputs}
    `;

    openModal(`Receive goods for ${po.po_number}`, body, async (data) => {
      const receipts = [];
      for (const it of po.items) {
        const qty = Number(data[`qty_${it.item_id}`]);
        if (qty > 0) {
          receipts.push({
            item_id: it.item_id,
            quantity: qty,
            batch_no: data[`batch_${it.item_id}`],
            expiry_date: data[`expiry_${it.item_id}`],
          });
        }
      }
      if (!receipts.length) throw new Error("Enter quantity and batch for at least one item.");
      await api(`/purchase-orders/${po.id}/receive`, {
        method: "POST",
        body: { invoice_number: data.invoice_number, receipts },
      });
      toast("Stock received into inventory & invoice linked.");
      reload();
    }, "Confirm goods receipt", true);
  }

  /* ================= reports & valuation ================= */
  async function viewReports(params) {
    const isAdmin = state.user.role === "admin";
    let type = params.get("type") || (isAdmin ? "valuation" : "consumption");
    if (!isAdmin && type === "valuation") type = "consumption";
    document.title = (isAdmin ? "Reports & Valuation" : "Monthly Consumption Reports") + " — Redora";
    const month = params.get("month") || new Date().toISOString().slice(0, 7);

    let contentHtml = "";
    if (type === "valuation" && isAdmin) {
      const data = await api("/reports/valuation");
      const rows = data.items
        .map(
          (it) => `<tr>
            <td><strong>${esc(it.name)}</strong><span class="sub">${esc(it.code || "—")}</span></td>
            <td>${esc(it.category)}</td>
            <td class="right num">${it.available_stock} <span class="muted small">${esc(it.unit)}</span></td>
            <td class="right num">${(it.batches || []).map((b) => `${b.batch_no}: ${b.quantity} @ ${fmtMoney(b.unit_cost)}`).join("<br>")}</td>
            <td class="right num"><strong>${fmtMoney(it.total_value)}</strong></td>
          </tr>`
        )
        .join("");

      contentHtml = `
        <div class="facts" style="margin-bottom:16px">
          <div class="fact"><div class="l">Total inventory valuation</div><div class="v" style="color:var(--brand)">${fmtMoney(data.grand_total_value)}</div></div>
          <div class="fact"><div class="l">Total units on hand</div><div class="v">${data.grand_total_items}</div></div>
          <div class="fact"><div class="l">Report date</div><div class="v" style="font-size:1.05rem">${fmtDay(data.date)}</div></div>
        </div>
        <div class="table-wrap"><table><thead><tr><th>Item</th><th>Category</th><th class="right">Total Qty</th><th class="right">Batch breakdown</th><th class="right">Stock Value</th></tr></thead><tbody>${rows}</tbody></table></div>
      `;
    } else {
      const data = await api("/reports/consumption?month=" + month);
      const rows = data.items
        .map((it) => {
          const deptBreakdown = Object.entries(it.departments || {})
            .map(([d, q]) => `${esc(d)}: ${q}`)
            .join(", ") || "—";
          return `<tr>
            <td><strong>${esc(it.name)}</strong></td>
            <td>${esc(it.category)}</td>
            <td class="right num"><strong>${it.issued_qty}</strong> <span class="muted small">${esc(it.unit)}</span></td>
            <td class="right num" style="color:var(--danger)">${it.written_off_qty || 0}</td>
            <td class="small">${deptBreakdown}</td>
            ${isAdmin ? `<td class="right num"><strong>${fmtMoney(it.total_cost)}</strong></td>` : ""}
          </tr>`;
        })
        .join("");

      contentHtml = `
        <div class="toolbar">
          <label class="small muted">Report month: <input type="month" id="rep-month" value="${esc(month)}"></label>
        </div>
        <div class="table-wrap"><table><thead><tr><th>Item</th><th>Category</th><th class="right">Units Issued</th><th class="right">Written Off</th><th>Departments Consumed</th>${isAdmin ? '<th class="right">Valuation</th>' : ""}</tr></thead><tbody>${rows.length ? rows : '<tr><td colspan="6" class="empty">No consumption recorded in this month.</td></tr>'}</tbody></table></div>
      `;
    }

    after(() => {
      const mInput = $("#rep-month");
      if (mInput) {
        mInput.addEventListener("change", (e) => {
          location.hash = `#/reports?type=consumption&month=${e.target.value}`;
        });
      }
    });

    return `
      <div class="print-header" style="display:none">
        <h1>Redora Hospital Inventory Report</h1>
        <p>Report type: ${type.toUpperCase()} · Generated: ${new Date().toLocaleString()}</p>
      </div>
      ${pageHead("Audit reports & consumption", "Hospital monthly ward consumption and audit statements",
        `<button class="btn ghost" onclick="window.print()">${ICONS.print} Print report</button>`)}
      <div class="tabs">
        ${isAdmin ? `<a class="tab ${type === "valuation" ? "active" : ""}" href="#/reports?type=valuation">Stock Valuation Report</a>` : ""}
        <a class="tab ${type === "consumption" || !isAdmin ? "active" : ""}" href="#/reports?type=consumption">Monthly Consumption Report</a>
      </div>
      <section class="panel">${contentHtml}</section>`;
  }

  /* ================= data & SQL workspace (DataPilot port) ================= */
  async function viewDataQuery() {
    document.title = "Data & SQL Workspace — Redora";
    const [schema, saved, dashList] = await Promise.all([api("/query/schema"), api("/queries"), api("/dashboards")]);
    const firstDash = dashList[0]?.id ? await api(`/dashboards/${dashList[0].id}/render`).catch(() => null) : null;

    function renderResult(r) {
      const cols = r.columns || [];
      const $out = $("#sqlresult");
      if (!$out) return;
      $out.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0;flex-wrap:wrap;gap:8px">
          <div class="muted small"><strong>Results · ${r.row_count} row(s)</strong>${r.truncated ? " (capped at 1,000)" : ""}</div>
          <div style="display:flex;gap:8px">
            ${cols.length ? '<button type="button" class="btn sm ghost" id="export-sql-csv">Export CSV</button>' : ""}
          </div>
        </div>
        <div class="table-wrap"><table><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
        <tbody>${(r.rows || []).map((row) => `<tr>${row.map((v) => `<td>${esc(String(v ?? ""))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        ${cols.length ? `<div class="row" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)">
          <span class="small muted">Pin as Chart:</span>
          <select id="chart-type">${["bar", "line", "scatter", "pie"].map((c) => `<option value="${c}">${c}</option>`).join("")}</select>
          <span class="small muted">x</span> <select id="chart-x">${cols.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}</select>
          <span class="small muted">y</span> <select id="chart-y">${cols.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}</select>
          <button type="button" class="btn sm pill-cta" id="add-widget-btn">+ Add Widget</button>
        </div>` : ""}`;

      $("#export-sql-csv")?.addEventListener("click", () => {
        const csvEsc = (v) => {
          const s = v == null ? "" : String(v);
          return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        };
        const lines = [cols.map(csvEsc).join(","), ...(r.rows || []).map((row) => row.map(csvEsc).join(","))];
        const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `redora-query-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
      });

      $("#add-widget-btn")?.addEventListener("click", async () => {
        const dashName = prompt("Add to which dashboard?", dashList[0]?.name || "Inventory overview");
        if (!dashName) return;
        const chart = $("#chart-type").value;
        const x = $("#chart-x").value;
        const y = $("#chart-y").value;
        try {
          await api("/dashboards/add-widget", {
            method: "POST",
            body: {
              dashboard_name: dashName,
              widget: { title: `${chart}: ${y} by ${x}`, sql: $("#sqlbox").value, chart, x, y },
            },
          });
          toast(`Added to "${dashName}".`);
          reload();
        } catch (e) {
          toast(e.message, true);
        }
      });
    }

    after(() => {
      const $sql = $("#sqlbox"), $out = $("#sqlresult"), $q = $("#nlquestion"), $ai = $("#nlresult");

      $("#tab-mode-ai")?.addEventListener("click", () => {
        $("#tab-mode-ai").classList.remove("ghost");
        $("#tab-mode-sql").classList.add("ghost");
        $("#nlquestion").focus();
      });
      $("#tab-mode-sql")?.addEventListener("click", () => {
        $("#tab-mode-sql").classList.remove("ghost");
        $("#tab-mode-ai").classList.add("ghost");
        $sql.focus();
      });

      $("#run-sql").addEventListener("click", async () => {
        $out.innerHTML = '<p class="muted">Running…</p>';
        try {
          renderResult(await api("/query/run", { method: "POST", body: { sql: $sql.value } }));
        } catch (e) {
          $out.innerHTML = `<div class="form-error">${esc(e.message)}</div>`;
        }
      });

      $("#ask-ai").addEventListener("click", async () => {
        $ai.innerHTML = '<p class="muted">Thinking…</p>';
        try {
          const r = await api("/query/ask", { method: "POST", body: { question: $q.value } });
          if (r.sql) $sql.value = r.sql;
          $ai.innerHTML = (r.explanation ? `<div style="margin:8px 0"><strong>Explanation:</strong> ${esc(r.explanation)}</div>` : "") +
            `<div class="small muted">Self-correction attempts: ${(r.attempts || []).length}</div>` +
            (r.attempts || []).map((a, i) => `<div><b>Attempt ${i + 1}:</b> ${a.error ? `<span class="form-error" style="display:inline-block;padding:2px 8px;margin:2px 0">${esc(a.error)}</span>` : "ok"}</div>`).join("");
          if (!r.error) renderResult(r);
        } catch (e) {
          $ai.innerHTML = `<div class="form-error">${esc(e.message)}</div>`;
        }
      });

      $("#save-query").addEventListener("click", async () => {
        const name = prompt("Name this query");
        if (name) {
          try {
            await api("/queries", { method: "POST", body: { name, sql: $sql.value } });
            toast("Query saved.");
            reload();
          } catch (e) {
            toast(e.message, true);
          }
        }
      });

      document.querySelectorAll("[data-load-query]").forEach((el) =>
        el.addEventListener("click", () => {
          $sql.value = el.dataset.loadQuery;
          $("#run-sql").click();
        })
      );

      document.querySelectorAll("[data-del-query]").forEach((el) =>
        el.addEventListener("click", async () => {
          if (!confirm("Delete this saved query?")) return;
          try {
            await api(`/queries/${el.dataset.delQuery}`, { method: "DELETE" });
            toast("Saved query deleted.");
            reload();
          } catch (e) {
            toast(e.message, true);
          }
        })
      );

      (firstDash?.widgets || []).slice(0, 3).forEach((w, i) => {
        if (w.error || !w.result) return;
        const el = document.getElementById(`preview-widget-${i}`);
        if (el) drawChart(el, w);
      });
    });

    return `${pageHead("Data & SQL Workspace", "Read-only queries over inventory snapshots · credentials & user tables excluded · 1,000 row cap · 8s timeout", '<a class="btn ghost" href="#/dashboards">Open Custom Dashboards →</a>')}
      <div class="row" style="margin-bottom:14px">
        <button type="button" id="tab-mode-ai" class="btn sm pill-cta">Ask in Plain English</button>
        <button type="button" id="tab-mode-sql" class="btn sm ghost pill-cta">Write SQL</button>
      </div>
      <section class="panel"><div class="panel-body">
        <div class="ai-prompt-bar">
          <span style="background:#dc2626;color:#fff;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:800;flex:none">+</span>
          <input type="text" id="nlquestion" placeholder="Ask Gemini in plain English — e.g. Which items are below reorder level?">
          <button id="ask-ai" class="btn sm" type="button">Ask Gemini</button>
        </div>
        <div id="nlresult" class="small" style="margin-top:8px"></div>
      </div></section>
      <section class="panel"><div class="panel-head"><h2>SQL Workspace</h2><span class="small muted">Single SELECT / CTE only · Read-only AlaSQL</span></div><div class="panel-body">
        <textarea id="sqlbox" rows="5" class="mono sql-editor-box" spellcheck="false">SELECT category, COUNT(*) AS item_count FROM items GROUP BY category</textarea>
        <div class="row"><button id="run-sql" class="btn pill-cta" type="button">Run SQL</button><button id="save-query" class="btn ghost pill-cta" type="button">Save Query</button></div>
        <div id="sqlresult"></div>
      </div></section>
      <section class="panel"><div class="panel-head"><h2>Saved Queries & Schema</h2></div><div class="panel-body small">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
          ${saved.map((q) => `<span class="saved-chip"><span data-load-query="${esc(q.sql)}" style="cursor:pointer">${esc(q.name)}</span><button type="button" class="chip-del" data-del-query="${q.id}" title="Delete">×</button></span>`).join("") || '<span class="muted">No saved queries yet.</span>'}
        </div>
        <details>
          <summary style="cursor:pointer;font-weight:600;color:var(--brand-deep)">View Queryable Tables (${schema.length})</summary>
          <div style="margin-top:8px;line-height:1.6">${schema.map((t) => `<b>${esc(t.table)}</b> (${t.row_count}): ${t.columns.map((c) => esc(c.name)).join(", ")}`).join("<br>")}</div>
        </details>
      </div></section>
      ${(firstDash?.widgets || []).length ? `<div style="display:flex;justify-content:space-between;align-items:center;margin:20px 0 12px">
        <h2 style="margin:0">Custom Dashboards (${esc(firstDash.name)})</h2>
        <a href="#/dashboards" class="btn sm pill-cta">View All Widgets →</a>
      </div>
      <div class="dash-grid-3">
        ${firstDash.widgets.slice(0, 3).map((w, i) => `<section class="panel" style="margin-top:0"><div class="panel-head"><h2>${esc(w.title)}</h2><span class="badge ok">LIVE</span></div><div class="panel-body">${w.error ? `<div class="form-error">${esc(w.error)}</div>` : `<div class="chart-wrap"><canvas id="preview-widget-${i}"></canvas></div>`}</div></section>`).join("")}
      </div>` : ""}`;
  }

  /* ================= custom dashboards & Chart.js (DataPilot port) ================= */
  const chartInstances = {};
  function drawChart(canvas, w) {
    if (typeof Chart === "undefined") return;
    if (chartInstances[canvas.id]) chartInstances[canvas.id].destroy();
    const { columns, rows } = w.result;
    const xi = columns.indexOf(w.x);
    const yi = columns.indexOf(w.y);
    if (xi === -1 || yi === -1) return;
    const labels = rows.map((r) => r[xi]);
    const data = rows.map((r) => r[yi]);
    const type = w.chart === "scatter" ? "scatter" : w.chart === "line" ? "line" : w.chart === "pie" ? "pie" : "bar";
    const palette = ["#dc2626", "#0f766e", "#2563eb", "#d97706", "#9333ea", "#e11d48", "#16a34a", "#0891b2"];
    const dataset = type === "scatter"
      ? { data: rows.map((r) => ({ x: r[xi], y: r[yi] })), label: w.y, backgroundColor: "#dc2626" }
      : type === "pie"
        ? { data, label: w.y, backgroundColor: rows.map((_, i) => palette[i % palette.length]) }
        : { data, label: w.y, backgroundColor: w.color || "#dc2626", borderColor: w.color || "#dc2626" };
    chartInstances[canvas.id] = new Chart(canvas.getContext("2d"), {
      type,
      data: { labels, datasets: [dataset] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: type === "pie" } },
      },
    });
  }

  async function viewDashboards(arg) {
    document.title = "Custom Dashboards — Redora";
    const list = await api("/dashboards");
    const sel = arg || list[0]?.id || "";
    const dashView = sel ? await api(`/dashboards/${sel}/render`) : null;

    after(() => {
      $("#dash-select")?.addEventListener("change", (e) => {
        location.hash = `#/dashboards/${e.target.value}`;
      });
      $("#dash-delete")?.addEventListener("click", async () => {
        if (!confirm("Delete this dashboard?")) return;
        await api(`/dashboards/${sel}`, { method: "DELETE" });
        toast("Dashboard deleted.");
        location.hash = "#/dashboards";
      });
      (dashView?.widgets || []).forEach((w, i) => {
        if (w.error || !w.result) return;
        const el = document.getElementById(`widget-${i}`);
        if (el) drawChart(el, w);
      });
    });

    return `${pageHead("Custom Dashboards", "Charts pinned from the Data & SQL workspace.", '<a class="btn ghost" href="#/data">+ New Query / Chart</a>')}
      <div class="row" style="margin-bottom:16px">
        <select id="dash-select">${!list.length ? '<option value="">None yet — add charts from Data & SQL</option>' : ""}
          ${list.map((d) => `<option value="${d.id}" ${String(d.id) === String(sel) ? "selected" : ""}>${esc(d.name)} (${d.widgets})</option>`).join("")}</select>
        ${sel ? '<button id="dash-delete" type="button" class="btn sm danger">Delete</button>' : ""}
      </div>
      <div class="dash-grid-3">${(dashView?.widgets || []).map((w, i) => `
        <section class="panel" style="margin-top:0"><div class="panel-head"><h2>${esc(w.title)}</h2><span class="badge ok">LIVE</span></div><div class="panel-body">
          ${w.error ? `<div class="form-error">${esc(w.error)}</div>` : `<div class="chart-wrap"><canvas id="widget-${i}"></canvas></div>`}
        </div></section>`).join("")}</div>
      ${!(dashView?.widgets || []).length ? (list.length ? '<div class="empty">This dashboard has no widgets.</div>' : '<div class="empty">No custom dashboards yet. Run a query in <a href="#/data">Data & SQL</a> and click "Add to dashboard".</div>') : ""}`;
  }

  /* ================= stock-take (cycle count) sheets ================= */
  async function viewStockTake() {
    document.title = "Cycle counts — Redora";
    const sheet = await api("/stock-take/sheet");
    const isAdmin = state.user.role === "admin";

    const rows = sheet.items
      .map(
        (it, idx) => `<tr>
          <td><strong>${esc(it.item_name)}</strong></td>
          <td>${esc(it.storage_location)}</td>
          <td><code>${esc(it.batch_no)}</code>${it.expiry_date ? `<span class="sub">exp ${fmtDay(it.expiry_date)}</span>` : ""}</td>
          <td class="right num"><strong>${it.recorded_qty}</strong> <span class="muted small">${esc(it.unit)}</span></td>
          <td style="max-width:130px"><input type="number" class="st-counted" data-idx="${idx}" data-batch="${it.batch_id || ""}" data-rec="${it.recorded_qty}" min="0" value="${it.recorded_qty}" style="margin:0;padding:5px 8px"></td>
          <td class="num diff-cell" id="diff-${idx}">0</td>
          <td><input type="text" class="st-notes" data-idx="${idx}" placeholder="Optional note…" style="margin:0;padding:5px 8px"></td>
        </tr>`
      )
      .join("");

    after(() => {
      $$(".st-counted").forEach((input) => {
        input.addEventListener("input", (e) => {
          const rec = Number(e.target.dataset.rec);
          const val = Number(e.target.value);
          const diffCell = $("#diff-" + e.target.dataset.idx);
          if (diffCell) {
            const diff = val - rec;
            diffCell.textContent = (diff > 0 ? "+" : "") + diff;
            diffCell.style.color = diff === 0 ? "inherit" : diff > 0 ? "var(--ok)" : "var(--danger)";
            diffCell.style.fontWeight = diff !== 0 ? "bold" : "normal";
          }
        });
      });

      const reconcileBtn = $("#reconcile-btn");
      if (reconcileBtn) {
        reconcileBtn.addEventListener("click", async () => {
          if (!confirm("Reconcile stock count? Discrepancies will automatically create adjusted movement records with an audit trail.")) return;
          reconcileBtn.disabled = true;
          try {
            const counts = [];
            $$(".st-counted").forEach((input) => {
              const batchId = input.dataset.batch;
              if (batchId) {
                const noteInput = $(`.st-notes[data-idx="${input.dataset.idx}"]`);
                counts.push({
                  batch_id: Number(batchId),
                  counted_qty: Number(input.value),
                  notes: noteInput ? noteInput.value : "",
                });
              }
            });
            const res = await api("/stock-take/reconcile", { method: "POST", body: { counts } });
            toast(`Stock reconciled! ${res.discrepancies_count} discrepancy movements logged.`);
            reload();
          } catch (e) {
            toast(e.message, true);
            reconcileBtn.disabled = false;
          }
        });
      }
    });

    return `
      <div class="print-header" style="display:none">
        <h1>Physical Stock-Take Count Sheet</h1>
        <p>Sheet #: ${sheet.sheet_number} · Store: ${sheet.store_name} · Date: ${fmtDay(sheet.date)}</p>
      </div>
      ${pageHead("Physical stock-take count sheets", "Conduct cycle counts and reconcile shelf quantities with the system log",
        `<button class="btn ghost" onclick="window.print()">${ICONS.print} Print count sheet</button>
        ${isAdmin ? '<button class="btn" id="reconcile-btn">Reconcile counts</button>' : ""}`)}
      <section class="panel">
        <div class="panel-head">
          <div><h2>Sheet ${sheet.sheet_number}</h2><span class="muted small">${sheet.store_name} · ${fmtDay(sheet.date)}</span></div>
          <span class="muted small">${sheet.items.length} batches to count</span>
        </div>
        <div class="table-wrap"><table><thead><tr><th>Item</th><th>Location</th><th>Batch / Expiry</th><th class="right">Recorded</th><th style="width:120px">Physical Count</th><th>Difference</th><th>Remarks</th></tr></thead><tbody>${rows}</tbody></table></div>
      </section>`;
  }

  /* ================= history ================= */
  async function viewHistory(params) {
    document.title = "History — Redora";
    const initType = params?.get("type") || "";
    const [stores, users] = await Promise.all([
      api("/stores"),
      api("/users/list").catch(() => []),
    ]);

    after(() => {
      let rows = [];
      const q = $("#h-q"),
        type = $("#h-type"),
        storeSel = $("#h-store"),
        userSel = $("#h-user"),
        from = $("#h-from"),
        to = $("#h-to"),
        out = $("#h-table"),
        exp = $("#h-export");

      const draw = () => {
        const term = q.value.trim().toLowerCase();
        const shown = term
          ? rows.filter((r) =>
              (
                r.item_name +
                " " +
                (r.batch_no || "") +
                " " +
                (r.reference || "") +
                " " +
                (r.department || "") +
                " " +
                (r.store || "") +
                " " +
                (r.user_name || "")
              ).toLowerCase().includes(term)
            )
          : rows;
        out.innerHTML = movementTable(shown);
        $("#h-count").textContent = `${shown.length} record${shown.length === 1 ? "" : "s"}${rows.length >= 500 ? " (latest 500)" : ""}`;
      };

      const load = async () => {
        const qs = new URLSearchParams({ limit: 500 });
        if (type.value) qs.set("type", type.value);
        if (storeSel && storeSel.value) qs.set("store_id", storeSel.value);
        if (userSel && userSel.value) qs.set("user_id", userSel.value);
        if (from.value) qs.set("from", from.value);
        if (to.value) qs.set("to", to.value);
        out.innerHTML = '<div class="empty">Loading…</div>';
        try {
          rows = await api("/movements?" + qs);
          const ex = new URLSearchParams(qs);
          ex.delete("limit");
          exp.href = "/api/export/movements.csv?" + ex;
          draw();
        } catch (e) {
          out.innerHTML = `<div class="form-error">${esc(e.message)}</div>`;
        }
      };

      [type, storeSel, userSel, from, to].filter(Boolean).forEach((el) => el.addEventListener("change", load));
      q.addEventListener("input", draw);
      load();
    });

    return `${pageHead("Stock history & shift audit", "Permanent audit log of every receipt, issue, transfer, write-off and correction", '<a class="btn ghost" id="h-export" href="/api/export/movements.csv">Export CSV</a>')}
      <section class="panel"><div class="toolbar">
        <input type="search" id="h-q" placeholder="Search item, batch, reference, department, staff…" aria-label="Search history">
        <select id="h-type" aria-label="Type">
          <option value=""${initType === "" ? " selected" : ""}>All movement types</option>
          <option value="in"${initType === "in" ? " selected" : ""}>Received</option>
          <option value="out"${initType === "out" ? " selected" : ""}>Issued to wards</option>
          <option value="return"${initType === "return" ? " selected" : ""}>Ward returned</option>
          <option value="transfer"${initType === "transfer" ? " selected" : ""}>Transferred</option>
          <option value="writeoff"${initType === "writeoff" ? " selected" : ""}>Written off</option>
          <option value="adjust"${initType === "adjust" ? " selected" : ""}>Corrections</option>
        </select>
        <select id="h-store"><option value="">All stores</option>${options(stores, "id", (s) => s.name)}</select>
        <select id="h-user"><option value="">All staff members</option>${options(users, "id", (u) => `${u.name} (${u.role})`)}</select>
        <label class="small muted">From <input type="date" id="h-from"></label><label class="small muted">To <input type="date" id="h-to"></label>
        <span class="muted small" id="h-count"></span></div><div id="h-table"></div></section>`;
  }

  /* ================= suppliers ================= */
  function supplierFormHtml(s = {}) {
    return `<label class="field">Supplier name<input type="text" name="name" value="${esc(s.name || "")}" maxlength="120" required></label>
      <div class="grid2"><label class="field">Contact person<input type="text" name="contact_person" value="${esc(s.contact_person || "")}" maxlength="100"></label>
      <label class="field">Phone<input type="text" name="phone" value="${esc(s.phone || "")}" maxlength="40"></label></div>
      <label class="field">Email<input type="email" name="email" value="${esc(s.email || "")}" maxlength="120"></label>
      <label class="field">Address<textarea name="address" maxlength="250">${esc(s.address || "")}</textarea></label>`;
  }
  async function viewSuppliers() {
    document.title = "Suppliers — Redora";
    const suppliers = await api("/suppliers");
    view()._suppliers = suppliers;
    const isAdmin = state.user.role === "admin";
    return `${pageHead("Suppliers", "Vendors you buy medicines and supplies from", isAdmin ? '<button class="btn" data-action="new-supplier">+ Add supplier</button>' : "")}
      <section class="panel">${suppliers.length
        ? `<div class="table-wrap"><table><thead><tr><th>Supplier</th><th>Contact</th><th>Phone</th><th>Email</th><th class="right">Items</th><th></th></tr></thead><tbody>${suppliers
            .map(
              (s) => `<tr><td><strong>${esc(s.name)}</strong>${s.address ? `<span class="sub">${esc(s.address)}</span>` : ""}</td><td>${esc(s.contact_person || "—")}</td>
              <td>${s.phone ? `<a href="tel:${esc(s.phone)}">${esc(s.phone)}</a>` : "—"}</td><td>${s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : "—"}</td><td class="right num">${s.item_count}</td>
              <td class="right" style="white-space:nowrap">${isAdmin ? `<button class="btn sm ghost" data-action="edit-supplier" data-id="${s.id}">Edit</button> <button class="btn sm danger" data-action="delete-supplier" data-id="${s.id}">Remove</button>` : ""}</td></tr>`
            )
            .join("")}</tbody></table></div>`
        : '<div class="empty">No suppliers yet.</div>'}</section>`;
  }
  function openSupplierModal(s) {
    openModal(s ? "Edit supplier" : "Add supplier", supplierFormHtml(s), async (data) => {
      if (s) await api("/suppliers/" + s.id, { method: "PUT", body: data });
      else await api("/suppliers", { method: "POST", body: data });
      toast(s ? "Supplier updated." : "Supplier added.");
      reload();
    }, s ? "Save changes" : "Add supplier");
  }

  /* ================= settings ================= */
  async function viewSettings(params) {
    document.title = "Settings — Redora";
    const isAdmin = state.user.role === "admin";
    const tab = params?.get("tab") || "";
    const [depts, stores, alerts, users] = await Promise.all([
      api("/departments"),
      api("/stores"),
      isAdmin ? api("/alerts/config") : Promise.resolve({}),
      isAdmin ? api("/users") : Promise.resolve([]),
    ]);
    view()._users = users;
    view()._stores = stores;

    after(() => {
      if (tab) {
        const target = $(`#settings-sec-${tab}`);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      const pw = $("#pw-form");
      bindForm(pw, async (data, f) => {
        await api("/me/password", { method: "POST", body: data });
        f.reset();
        toast("Password changed.");
      });

      const alertForm = $("#alert-config-form");
      if (alertForm) {
        bindForm(alertForm, async (data) => {
          await api("/alerts/config", { method: "PUT", body: data });
          toast("Alert configuration saved.");
        });
      }

      const dep = $("#dept-form");
      if (dep) bindForm(dep, async (data, f) => {
        await api("/departments", { method: "POST", body: { name: data.name } });
        toast("Department added.");
        reload();
      });

      const stForm = $("#store-form");
      if (stForm) bindForm(stForm, async (data, f) => {
        await api("/stores", { method: "POST", body: data });
        toast("Store added.");
        reload();
      });
    });

    return `${pageHead("Settings", `Signed in as ${state.user.name} (${state.user.username})`)}
      <div class="cols2" style="align-items:start" id="settings-sec-depts">
        <section class="panel"><div class="panel-head"><h2>Change password</h2></div><div class="panel-body"><form id="pw-form" novalidate><div class="form-error" role="alert"></div>
          <label class="field">Current password<input type="password" name="current_password" autocomplete="current-password" required></label>
          <label class="field">New password <span class="hint">(8+ characters)</span><input type="password" name="new_password" autocomplete="new-password" minlength="8" required></label>
          <button class="btn" type="submit">Update password</button></form></div></section>

        ${isAdmin ? `<section class="panel" id="settings-sec-alerts"><div class="panel-head"><h2>Email & SMS Alert Notifications</h2></div><div class="panel-body"><form id="alert-config-form" novalidate><div class="form-error" role="alert"></div>
          <label class="field">Notification Email<input type="email" name="alert_email" value="${esc(alerts.alert_email || "")}" placeholder="pharmacy-alerts@hospital.org" required></label>
          <label class="field">Emergency SMS Number <span class="hint">(optional)</span><input type="text" name="sms_number" value="${esc(alerts.sms_number || "")}" placeholder="+91 98400..."></label>
          <label class="check"><input type="checkbox" name="notify_low_stock"${alerts.notify_low_stock ? " checked" : ""}> Notify on Low Stock</label>
          <label class="check"><input type="checkbox" name="notify_expiring"${alerts.notify_expiring ? " checked" : ""}> Notify on Expiring Batches</label>
          <div style="display:flex;gap:10px;margin-top:14px">
            <button class="btn" type="submit">Save alert settings</button>
            <button type="button" class="btn ghost" data-action="dispatch-alerts">Test Send Alert Now</button>
          </div>
        </form></div></section>` : ""}
      </div>

      <div class="cols2" style="align-items:start" id="settings-sec-depts">
        <section class="panel"><div class="panel-head"><h2>Hospital stores & branches</h2></div><div class="panel-body">
          <p class="muted small" style="margin-top:0">Stock is received, held and transferred across these store locations.</p>
          <ul style="list-style:none;padding:0;margin:0 0 14px">${stores
            .map((s) => `<li style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)">
              <span><strong>${esc(s.name)}</strong> ${s.code ? `<code>${esc(s.code)}</code>` : ""}${s.is_default ? ' <span class="badge ok">Default</span>' : ""}</span>
              ${isAdmin && !s.is_default ? `<button class="btn sm danger" data-action="del-store" data-id="${s.id}">Remove</button>` : ""}
            </li>`)
            .join("")}</ul>
          ${isAdmin ? `<form id="store-form" novalidate><div class="form-error" role="alert"></div>
            <div class="grid2"><input type="text" name="name" placeholder="Store name (e.g. ICU Sub-Store)" maxlength="100" required>
            <input type="text" name="code" placeholder="Code (e.g. ICU)" maxlength="20"></div>
            <button class="btn" type="submit" style="margin-top:8px">+ Add Store</button></form>` : ""}
        </div></section>

        <section class="panel"><div class="panel-head"><h2>Departments</h2></div><div class="panel-body">
          <p class="muted small" style="margin-top:0">Stock is issued to these hospital departments.</p>
          <ul style="list-style:none;padding:0;margin:0 0 14px">${depts
            .map((d) => `<li style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)">${esc(d.name)}${isAdmin ? `<button class="btn sm danger" data-action="del-dept" data-id="${d.id}">Remove</button>` : ""}</li>`)
            .join("")}</ul>
          ${isAdmin ? `<form id="dept-form" novalidate><div class="form-error" role="alert"></div><div style="display:flex;gap:8px"><input type="text" name="name" placeholder="New department name" maxlength="80" required style="margin:0"><button class="btn" type="submit">Add</button></div></form>` : ""}</div></section>
      </div>

      ${isAdmin ? `<section class="panel" id="settings-sec-users"><div class="panel-head"><h2>Users</h2><button class="btn sm" data-action="new-user">+ Add user</button></div>
        <div class="table-wrap"><table><thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>${users
          .map((u) => `<tr><td>${esc(u.name)}</td><td>${esc(u.username)}</td><td>${esc(u.email || "—")}</td><td>${u.role === "admin" ? "Administrator" : "Staff"}</td><td>${u.active ? '<span class="badge ok">Active</span>' : '<span class="badge adjust">Disabled</span>'}</td>
            <td class="right"><button class="btn sm ghost" data-action="edit-user" data-id="${u.id}">Edit</button></td></tr>`)
          .join("")}</tbody></table></div></section>` : ""}`;
  }

  function openUserModal(u) {
    const body = u
      ? `<p><strong>${esc(u.name)}</strong> <span class="muted">(${esc(u.username)})</span></p>
         <label class="field">Email<input type="email" name="email" value="${esc(u.email || "")}" maxlength="120"></label>
         <label class="field">Role<select name="role"><option value="staff"${u.role === "staff" ? " selected" : ""}>Staff</option><option value="admin"${u.role === "admin" ? " selected" : ""}>Administrator</option></select></label>
         <label class="check"><input type="checkbox" name="active"${u.active ? " checked" : ""}> Account is active</label>
         <label class="field">Reset password <span class="hint">(leave blank to keep current)</span><input type="password" name="password" autocomplete="new-password" minlength="8"></label>`
      : `<div class="grid2"><label class="field">Full name<input type="text" name="name" maxlength="80" required></label>
         <label class="field">Username<input type="text" name="username" maxlength="40" autocapitalize="none" required></label></div>
         <label class="field">Email address<input type="email" name="email" maxlength="120"></label>
         <div class="grid2"><label class="field">Role<select name="role"><option value="staff">Staff</option><option value="admin">Administrator</option></select></label>
         <label class="field">Temporary password <span class="hint">(8+ chars)</span><input type="password" name="password" autocomplete="new-password" minlength="8" required></label></div>`;
    openModal(u ? "Edit user" : "Add user", body, async (data) => {
      if (u) {
        const payload = { role: data.role, active: data.active, email: data.email };
        if (data.password) payload.password = data.password;
        await api("/users/" + u.id, { method: "PUT", body: payload });
      } else {
        await api("/users", { method: "POST", body: data });
      }
      toast(u ? "User updated." : "User added.");
      reload();
    }, u ? "Save changes" : "Add user");
  }

  /* ================= forgot password modal ================= */
  function openForgotPasswordModal() {
    const body = `
      <p class="muted">Enter your registered username or email address. We will generate secure reset credentials.</p>
      <label class="field">Username or email<input type="text" name="identifier" required autofocus></label>
    `;
    openModal("Reset your password", body, async (data) => {
      const res = await api("/forgot-password", { method: "POST", body: { username: data.identifier } });
      if (res.reset_token) {
        // Direct reset step
        openModal("Enter new password", `
          <p class="muted">A reset token was verified for your account.</p>
          <input type="hidden" name="token" value="${esc(res.reset_token)}">
          <label class="field">New password (8+ characters)<input type="password" name="new_password" minlength="8" required autofocus></label>
        `, async (d2) => {
          await api("/reset-password", { method: "POST", body: d2 });
          toast("Password has been reset. Please sign in.");
          showLogin();
        }, "Set new password");
      } else {
        toast(res.message);
      }
    }, "Send reset link");
  }

  /* ================= actions (event delegation) ================= */
  const actions = {
    "close-modal": () => closeModal(),
    logout: async () => {
      try { await api("/logout", { method: "POST" }); } catch {}
      state.user = null;
      location.hash = "";
      showLogin();
    },
    "forgot-password": (el, e) => {
      e.preventDefault();
      openForgotPasswordModal();
    },
    "open-barcode-scan": () => {
      openBarcodeScanner(async (code) => {
        try {
          const item = await api("/items/barcode/" + encodeURIComponent(code));
          toast(`Found item: ${item.name}`);
          location.hash = `#/items/${item.id}`;
        } catch (e) {
          openModal("Unregistered Barcode Scanned", `
            <div style="text-align:center;padding:12px 0">
              <span style="font-size:2.8rem">🏷️</span>
              <p style="font-size:1.15rem;margin:10px 0 4px"><strong>Scanned Code: <code>${esc(code)}</code></strong></p>
              <p class="muted">No item in your inventory currently has this barcode (${esc(code)}).</p>
            </div>
            <p>Would you like to register this medicine in your inventory now?</p>
          `, () => {
            openItemModal({ barcode: code, name: "", unit: "units", category: "Medicine", tracks_expiry: 1, reorder_level: 10 });
          }, "+ Register New Item with this Barcode");
        }
      });
    },
    "seed-demo-catalog": async (btn) => {
      btn.disabled = true;
      btn.textContent = "Loading medicines…";
      try {
        await api("/demo/seed", { method: "POST" });
        toast("Sample hospital catalog loaded successfully!");
        reload();
      } catch (e) {
        toast(e.message, true);
        btn.disabled = false;
        btn.textContent = "+ Load Sample Medicines & Barcodes";
      }
    },
    "new-item": () => openItemModal(null),
    "edit-item": () => openItemModal(view()._item),
    "deactivate-item": async () => {
      const it = view()._item;
      if (!confirm(`Deactivate "${it.name}"? Its history is kept, but it will be hidden from lists.`)) return;
      try { await api("/items/" + it.id, { method: "DELETE" }); toast("Item deactivated."); location.hash = "#/items"; }
      catch (e) { toast(e.message, true); }
    },
    writeoff: (el) => writeoffModal(Number(el.dataset.batch), el.dataset.batchno, Number(el.dataset.qty)),
    "approve-writeoff": async (el) => {
      if (!confirm("Approve this write-off request? Stock will be permanently deducted.")) return;
      try {
        await api(`/writeoff-requests/${el.dataset.id}/approve`, { method: "POST" });
        toast("Write-off request approved and stock deducted.");
        reload();
      } catch (e) {
        toast(e.message, true);
      }
    },
    "reject-writeoff": async (el) => {
      const notes = prompt("Enter reason for rejection (optional):", "Rejected by administrator");
      if (notes === null) return;
      try {
        await api(`/writeoff-requests/${el.dataset.id}/reject`, { method: "POST", body: { notes } });
        toast("Write-off request rejected.");
        reload();
      } catch (e) {
        toast(e.message, true);
      }
    },
    adjust: (el) => adjustModal(Number(el.dataset.batch), el.dataset.batchno, Number(el.dataset.qty)),
    "new-supplier": () => openSupplierModal(null),
    "edit-supplier": (el) => openSupplierModal(view()._suppliers.find((s) => s.id === Number(el.dataset.id))),
    "delete-supplier": async (el) => {
      const s = view()._suppliers.find((x) => x.id === Number(el.dataset.id));
      if (!confirm(`Remove supplier "${s.name}"? Items using it will have no default supplier.`)) return;
      try { await api("/suppliers/" + s.id, { method: "DELETE" }); toast("Supplier removed."); reload(); }
      catch (e) { toast(e.message, true); }
    },
    "del-dept": async (el) => {
      if (!confirm("Remove this department?")) return;
      try { await api("/departments/" + el.dataset.id, { method: "DELETE" }); toast("Department removed."); reload(); }
      catch (e) { toast(e.message, true); }
    },
    "del-store": async (el) => {
      if (!confirm("Remove this store branch?")) return;
      try { await api("/stores/" + el.dataset.id, { method: "DELETE" }); toast("Store removed."); reload(); }
      catch (e) { toast(e.message, true); }
    },
    "new-user": () => openUserModal(null),
    "edit-user": (el) => openUserModal(view()._users.find((u) => u.id === Number(el.dataset.id))),
    "new-po": async () => {
      const [suppliers, items, stores] = await Promise.all([api("/suppliers"), api("/items"), api("/stores")]);
      openNewPOModal(suppliers, items, stores);
    },
    "order-po": async (el) => {
      await api(`/purchase-orders/${el.dataset.id}/status`, { method: "POST", body: { status: "ordered" } });
      toast("Purchase order marked as ordered.");
      reload();
    },
    "cancel-po": async (el) => {
      if (!confirm("Cancel this purchase order?")) return;
      await api(`/purchase-orders/${el.dataset.id}/status`, { method: "POST", body: { status: "cancelled" } });
      toast("Purchase order cancelled.");
      reload();
    },
    "receive-po-modal": () => openReceivePOModal(view()._po),
    "dispatch-alerts": async () => {
      try {
        const res = await api("/alerts/trigger", { method: "POST" });
        toast(res.message);
      } catch (e) {
        toast(e.message, true);
      }
    },
    "new-indent": async () => {
      const [depts, stores, items] = await Promise.all([api("/departments"), api("/stores"), api("/items")]);
      openNewIndentModal(depts, stores, items);
    },
    "return-stock": async () => {
      const [items, depts, stores] = await Promise.all([api("/items"), api("/departments"), api("/stores")]);
      openStockReturnModal(items, depts, stores);
    },
    "dispense-indent": async (el) => {
      if (!confirm("Dispense this indent now? Redora will automatically select and deduct batches according to First-Expiry-First-Out (FEFO).")) return;
      try {
        const res = await api(`/indents/${el.dataset.id}/dispense`, { method: "POST" });
        toast(res.message || "Indent dispensed via FEFO.");
        reload();
      } catch (e) {
        toast(e.message, true);
      }
    },
    "cancel-indent": async (el) => {
      if (!confirm("Cancel this ward indent?")) return;
      try {
        await api(`/indents/${el.dataset.id}/cancel`, { method: "POST" });
        toast("Ward indent cancelled.");
        reload();
      } catch (e) {
        toast(e.message, true);
      }
    },
    "print-slip": () => {
      window.print();
    },
  };

  document.addEventListener("click", (e) => {
    if (e.target.id === "modal") return closeModal();
    const el = e.target.closest("[data-action]");
    if (el && actions[el.dataset.action]) actions[el.dataset.action](el, e);
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  /* ================= start ================= */
  bootstrap().then(() => { if (!state.user) showLogin(); });
})();
