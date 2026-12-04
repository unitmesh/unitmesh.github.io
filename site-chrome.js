/* ==========================================================================
   UnitMesh Shared Site Chrome (Header, Theme Toggle, Copy/Tabs, Footer, Swagger)
   Loaded by unitmesh.github.io (root & all subpages) AND per-repo /docs pages.
   ========================================================================== */

(function () {
  "use strict";

  const THEME_STORAGE_KEY = "unitmesh-theme";

  function getPortalBase() {
    if (typeof window === "undefined") return "";
    const host = window.location.hostname || "";
    const path = window.location.pathname || "/";
    const isRepoSubpath = /^\/unitmesh-[a-z0-9-]+(\/|$)/i.test(path);
    const isLocal = host === "localhost" || host === "127.0.0.1" || host === "";
    const isPortalHost = host === "unitmesh.github.io";
    if (isRepoSubpath || (!isLocal && !isPortalHost)) {
      return "https://unitmesh.github.io";
    }
    return "";
  }

  function detectActiveNav() {
    const explicit = document.body && document.body.getAttribute("data-active");
    if (explicit) return explicit.toLowerCase();
    const p = (window.location.pathname || "/").toLowerCase();
    if (p.includes("/unitmesh-identity-service") || p.startsWith("/identity")) return "identity";
    if (p.includes("/unitmesh-payment-service") || p.startsWith("/payment")) return "payment";
    if (p.includes("/unitmesh-platform-service") || p.startsWith("/platform")) return "platform";
    if (p.includes("/unitmesh-web") || p.startsWith("/web")) return "web";
    if (p.includes("/unitmesh-compose") || p.startsWith("/compose")) return "compose";
    if (p.includes("/unitmesh-sdk") || p.startsWith("/sdks")) return "sdks";
    if (p.startsWith("/api")) return "api";
    return "home";
  }

  function resolveTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (_) {}
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      return "light";
    }
    return "dark";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const sun = document.getElementById("themeIconSun");
    const moon = document.getElementById("themeIconMoon");
    if (sun && moon) {
      sun.style.display = theme === "light" ? "none" : "block";
      moon.style.display = theme === "light" ? "block" : "none";
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_) {}
  }

  // Apply saved theme immediately
  applyTheme(resolveTheme());

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {}
    document.body.removeChild(ta);
  }

  function copyText(text, btn) {
    const done = function () {
      if (!btn) return;
      const prev = btn.textContent;
      btn.textContent = "Copied!";
      btn.classList.add("copied");
      setTimeout(function () {
        btn.textContent = prev;
        btn.classList.remove("copied");
      }, 1600);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        fallbackCopy(text);
        done();
      });
    } else {
      fallbackCopy(text);
      done();
    }
  }

  function renderHeader() {
    const mount = document.getElementById("unitmesh-header");
    if (!mount) return;

    const base = getPortalBase();
    const active = detectActiveNav();
    const faviconSrc = base ? base + "/favicon.svg" : "/favicon.svg";

    const navItems = [
      { id: "home", label: "Home", href: base + "/" },
      { id: "api", label: "API Hub", href: base + "/api/" },
      { id: "identity", label: "Identity", href: base + "/identity/" },
      { id: "payment", label: "Payment", href: base + "/payment/" },
      { id: "platform", label: "Platform", href: base + "/platform/" },
      { id: "web", label: "Web", href: base + "/web/" },
      { id: "compose", label: "Compose", href: base + "/compose/" },
      { id: "sdks", label: "SDKs", href: base + "/sdks/" },
    ];

    const linksHtml = navItems
      .map(function (item) {
        const cls = item.id === active ? "nav-link active" : "nav-link";
        const aria = item.id === active ? ' aria-current="page"' : "";
        return '<a href="' + item.href + '" class="' + cls + '"' + aria + ">" + item.label + "</a>";
      })
      .join("");

    mount.innerHTML =
      '<header class="site-header">' +
      '  <div class="container nav-inner">' +
      '    <a href="' + base + '/" class="brand" aria-label="UnitMesh Home">' +
      '      <img src="' + faviconSrc + '" alt="" width="30" height="30">' +
      "      <span>UnitMesh</span>" +
      '      <span class="brand-badge mono">v1.0.0</span>' +
      "    </a>" +
      '    <nav class="nav-links" aria-label="Primary Navigation">' +
      linksHtml +
      "    </nav>" +
      '    <div class="nav-actions">' +
      '      <button id="themeToggle" class="icon-btn" type="button" aria-label="Toggle light or dark theme" title="Toggle theme">' +
      '        <svg id="themeIconSun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '          <circle cx="12" cy="12" r="4"></circle>' +
      '          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>' +
      "        </svg>" +
      '        <svg id="themeIconMoon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:none">' +
      '          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>' +
      "        </svg>" +
      "      </button>" +
      '      <a href="https://github.com/unitmesh" class="icon-btn" target="_blank" rel="noopener noreferrer" aria-label="UnitMesh on GitHub" title="GitHub Organization">' +
      '        <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/>' +
      "        </svg>" +
      "      </a>" +
      '      <button id="mobileMenuBtn" class="icon-btn mobile-menu-btn" type="button" aria-expanded="false" aria-controls="mobileDrawer" aria-label="Open menu">' +
      '        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
      '          <line x1="4" y1="7" x2="20" y2="7"></line>' +
      '          <line x1="4" y1="12" x2="20" y2="12"></line>' +
      '          <line x1="4" y1="17" x2="20" y2="17"></line>' +
      "        </svg>" +
      "      </button>" +
      "    </div>" +
      "  </div>" +
      '  <div id="mobileDrawer" class="mobile-drawer" aria-label="Mobile Navigation">' +
      linksHtml +
      "  </div>" +
      "</header>";

    applyTheme(document.documentElement.getAttribute("data-theme") || "dark");

    const toggleBtn = document.getElementById("themeToggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
        applyTheme(current === "light" ? "dark" : "light");
      });
    }

    const menuBtn = document.getElementById("mobileMenuBtn");
    const drawer = document.getElementById("mobileDrawer");
    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", function () {
        const open = drawer.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      drawer.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          drawer.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  function renderFooter() {
    const mount = document.getElementById("unitmesh-footer");
    if (!mount) return;

    const base = getPortalBase();
    const faviconSrc = base ? base + "/favicon.svg" : "/favicon.svg";

    mount.innerHTML =
      '<footer class="site-footer">' +
      '  <div class="container">' +
      '    <div class="disclaimer-banner" role="note">' +
      "      <h3>Important Legal &amp; Non-Cryptocurrency Disclaimer (Kh&ocirc;ng ph&#7843;i Coin / Crypto)</h3>" +
      "      <p>" +
      "        <strong>UnitMesh is NOT a cryptocurrency, coin, blockchain, token offering, bank, or licensed financial service.</strong> It is strictly open-source double-entry virtual accounting software provided &ldquo;AS IS&rdquo; under the MIT License for education, gaming economies, SaaS credits, loyalty points, and developer testing. All balances (<strong>UnitMesh HTS</strong>, <code>UMC</code>, <code>UMX</code>, <code>UMP</code>, <code>UMT</code>, and custom units) are closed-loop relational-database records with <strong>zero real-world monetary value</strong> &mdash; they cannot be bought, sold, traded, or redeemed for real money or crypto assets. <a href=\"https://github.com/unitmesh/.github/blob/main/DISCLAIMER.md\" target=\"_blank\" rel=\"noopener noreferrer\">Read full bilingual Legal Disclaimer (EN/VI) &nearr;</a>" +
      "      </p>" +
      "    </div>" +
      '    <div class="footer-grid">' +
      '      <div class="footer-col">' +
      '        <a href="' + base + '/" class="brand" style="margin-bottom:10px;">' +
      '          <img src="' + faviconSrc + '" alt="" width="26" height="26">' +
      "          <span>UnitMesh</span>" +
      "        </a>" +
      '        <p class="section-subtitle" style="font-size:0.84rem;max-width:300px;">' +
      "          Open-source global virtual banking &amp; payment infrastructure engineered for financial-grade ledger integrity on UnitMesh HTS." +
      "        </p>" +
      "      </div>" +
      '      <div class="footer-col">' +
      "        <h4>Services</h4>" +
      '        <ul class="footer-links">' +
      '          <li><a href="' + base + '/identity/">Identity Service (:8081)</a></li>' +
      '          <li><a href="' + base + '/payment/">Payment Service (:8082)</a></li>' +
      '          <li><a href="' + base + '/platform/">Platform Service (:8083)</a></li>' +
      '          <li><a href="' + base + '/web/">Next.js Web (:3000)</a></li>' +
      "        </ul>" +
      "      </div>" +
      '      <div class="footer-col">' +
      "        <h4>Platform &amp; SDKs</h4>" +
      '        <ul class="footer-links">' +
      '          <li><a href="' + base + '/api/">Unified API Hub (87 paths)</a></li>' +
      '          <li><a href="' + base + '/compose/">Docker Compose &amp; Self-Hosting</a></li>' +
      '          <li><a href="' + base + '/sdks/">Official SDKs (TS &amp; Java 21)</a></li>' +
      '          <li><a href="https://github.com/unitmesh" target="_blank" rel="noopener noreferrer">GitHub Organization</a></li>' +
      "        </ul>" +
      "      </div>" +
      '      <div class="footer-col">' +
      "        <h4>OpenAPI 3.0.1 Specs</h4>" +
      '        <ul class="footer-links">' +
      '          <li><a href="' + base + '/openapi/unitmesh-all-openapi.yaml" target="_blank" rel="noopener noreferrer">Unified Gateway YAML</a></li>' +
      '          <li><a href="' + base + '/openapi/identity-openapi.yaml" target="_blank" rel="noopener noreferrer">Identity OpenAPI YAML</a></li>' +
      '          <li><a href="' + base + '/openapi/payment-openapi.yaml" target="_blank" rel="noopener noreferrer">Payment OpenAPI YAML</a></li>' +
      '          <li><a href="' + base + '/openapi/platform-openapi.yaml" target="_blank" rel="noopener noreferrer">Platform OpenAPI YAML</a></li>' +
      "        </ul>" +
      "      </div>" +
      "    </div>" +
      '    <div class="footer-bottom">' +
      '      <span>&copy; 2026 UnitMesh Contributors &bull; Released under the <a href="https://opensource.org/licenses/MIT" target="_blank" rel="noopener noreferrer">MIT License</a>.</span>' +
      '      <span class="mono">Contract v1.0.0 &bull; Base Unit: HTS &bull; Java 21 &bull; MySQL 8</span>' +
      "    </div>" +
      "  </div>" +
      "</footer>";
  }

  function bindInteractiveHelpers() {
    document.querySelectorAll("[data-code-tab]").forEach(function (tab) {
      if (tab.dataset.chromeBound) return;
      tab.dataset.chromeBound = "1";
      tab.addEventListener("click", function () {
        const group = tab.getAttribute("data-tab-group") || "default";
        const key = tab.getAttribute("data-code-tab");
        document.querySelectorAll('[data-code-tab]').forEach(function (t) {
          if ((t.getAttribute("data-tab-group") || "default") === group) {
            t.classList.toggle("active", t === tab);
          }
        });
        document.querySelectorAll('[data-code-panel]').forEach(function (p) {
          if ((p.getAttribute("data-tab-group") || "default") === group) {
            p.classList.toggle("active", p.getAttribute("data-code-panel") === key);
          }
        });
      });
    });

    document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
      if (btn.dataset.chromeBound) return;
      btn.dataset.chromeBound = "1";
      btn.addEventListener("click", function () {
        const targetId = btn.getAttribute("data-copy-target");
        const el = document.getElementById(targetId);
        if (el) copyText(el.textContent || "", btn);
      });
    });

    document.querySelectorAll("[data-copy-text]").forEach(function (btn) {
      if (btn.dataset.chromeBound) return;
      btn.dataset.chromeBound = "1";
      btn.addEventListener("click", function () {
        copyText(btn.getAttribute("data-copy-text") || "", btn);
      });
    });
  }

  function mountSwagger(containerId, specUrl) {
    const el = document.getElementById(containerId);
    if (!el) return null;
    if (typeof window.SwaggerUIBundle !== "function") {
      el.innerHTML =
        '<div style="padding:24px;color:var(--text-secondary);">Swagger UI bundle failed to load. You can still inspect the raw OpenAPI spec directly at <a href="' +
        specUrl +
        '">' +
        specUrl +
        "</a>.</div>";
      return null;
    }
    el.innerHTML = "";
    return window.SwaggerUIBundle({
      url: specUrl,
      dom_id: "#" + containerId,
      deepLinking: true,
      displayRequestDuration: true,
      filter: true,
      persistAuthorization: true,
      docExpansion: "list",
      defaultModelsExpandDepth: 1,
      tryItOutEnabled: false,
      presets: [window.SwaggerUIBundle.presets.apis],
      layout: "BaseLayout",
    });
  }

  window.UnitMeshChrome = {
    getPortalBase: getPortalBase,
    copyText: copyText,
    mountSwagger: mountSwagger,
    bindInteractiveHelpers: bindInteractiveHelpers,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      renderHeader();
      renderFooter();
      bindInteractiveHelpers();
    });
  } else {
    renderHeader();
    renderFooter();
    bindInteractiveHelpers();
  }
})();
