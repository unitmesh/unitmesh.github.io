/* ==========================================================================
   UnitMesh Documentation Portal — Interactive Application Logic
   Pure Vanilla JS (ES2022) — Zero Build Step Required
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function highlightJson(obj) {
    const json = typeof obj === "string" ? obj : JSON.stringify(obj, null, 2);
    const escaped = escapeHtml(json);
    return escaped.replace(
      /(&quot;(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\&])*&quot;(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
      function (match) {
        if (/^&quot;/.test(match)) {
          if (/:$/.test(match)) {
            return '<span class="tok-key">' + match + "</span>";
          }
          return '<span class="tok-str">' + match + "</span>";
        }
        if (/true|false|null/.test(match)) {
          return '<span class="tok-bool">' + match + "</span>";
        }
        return '<span class="tok-num">' + match + "</span>";
      }
    );
  }

  function copyTextToClipboard(text, btn) {
    const done = function () {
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

  /* ------------------------------------------------------------------------
     1. Theme Toggle & Mobile Menu
     ------------------------------------------------------------------------ */
  function initThemeAndNav() {
    const root = document.documentElement;
    const toggleBtn = document.getElementById("themeToggle");
    const sunIcon = document.getElementById("themeIconSun");
    const moonIcon = document.getElementById("themeIconMoon");

    function syncThemeIcons(theme) {
      if (!sunIcon || !moonIcon) return;
      if (theme === "light") {
        sunIcon.style.display = "none";
        moonIcon.style.display = "block";
      } else {
        sunIcon.style.display = "block";
        moonIcon.style.display = "none";
      }
    }

    syncThemeIcons(root.getAttribute("data-theme") || "dark");

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
        const next = current === "light" ? "dark" : "light";
        root.setAttribute("data-theme", next);
        syncThemeIcons(next);
        try {
          localStorage.setItem("unitmesh-theme", next);
        } catch (_) {}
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

    // Active section scroll highlighting
    const navLinks = Array.from(document.querySelectorAll(".nav-links .nav-link"));
    const sections = navLinks
      .map(function (a) {
        const id = a.getAttribute("href");
        return id && id.startsWith("#") ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              const id = "#" + entry.target.id;
              navLinks.forEach(function (link) {
                link.classList.toggle("active", link.getAttribute("href") === id);
              });
            }
          });
        },
        { rootMargin: "-25% 0px -60% 0px" }
      );
      sections.forEach(function (sec) {
        observer.observe(sec);
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Interactive Architecture Blueprint Inspector
     ------------------------------------------------------------------------ */
  const SERVICES_META = {
    payment: {
      name: "Payment Service",
      repo: "unitmesh-payment-service",
      port: "8082",
      database: "unitmesh_payment (MySQL 8) + Payment Redis",
      image: "ghcr.io/unitmesh/unitmesh-payment-service:1.0.0",
      description:
        "Owns every balance-changing financial domain inside a single local ACID MySQL transaction boundary. Enforces double-entry bookkeeping, DECIMAL(38,18) precision, pessimistic ascending row locks, and transactional idempotency.",
      boundary:
        "Does NOT own user passwords, sessions, OAuth grants, raw API keys, or external webhook delivery workers.",
      tables: [
        "accounts",
        "account_balances",
        "currencies",
        "currency_exchange_rates",
        "currency_rate_versions",
        "ledger_accounts",
        "ledger_transactions",
        "ledger_entries",
        "idempotency_records",
        "minting_policies",
        "payment_audit_logs",
        "payment_outbox_events",
        "consumed_integration_events",
      ],
      endpoints: [
        "POST /api/v1/accounts  |  GET /api/v1/accounts/{id}",
        "POST /api/v1/mint  |  POST /api/v1/burn  (Idempotency-Key)",
        "POST /api/v1/transfers  |  POST /api/v1/conversions  (Idempotency-Key)",
        "GET  /api/v1/currencies  |  POST /api/v1/currencies",
        "POST /api/v1/admin/ledger/transactions/{id}/reverse",
        "POST /internal/v1/project-accounts  (X-Internal-Service-Token)",
      ],
    },
    identity: {
      name: "Identity Service",
      repo: "unitmesh-identity-service",
      port: "8081",
      database: "unitmesh_identity (MySQL 8) + Identity Redis",
      image: "ghcr.io/unitmesh/unitmesh-identity-service:1.0.0",
      description:
        "Manages global UnitMesh identities, Argon2id/BCrypt authentication, rotating refresh tokens with family reuse detection, RBAC (USER, DEVELOPER, ADMIN), Spring Authorization Server (OAuth2 + PKCE), and RS256 JWKS publication.",
      boundary:
        "Does NOT own accounts, currencies, balances, ledger entries, developer projects, or webhooks.",
      tables: [
        "users",
        "user_profiles",
        "user_sessions",
        "verification_tokens",
        "password_reset_tokens",
        "oauth_clients",
        "oauth_authorizations",
        "user_roles",
        "roles",
        "permissions",
        "identity_audit_logs",
        "identity_outbox_events",
      ],
      endpoints: [
        "GET  /.well-known/jwks.json  |  /.well-known/openid-configuration",
        "POST /api/v1/auth/register  |  /login  |  /refresh  |  /logout-all",
        "GET  /api/v1/users/me  |  GET /api/v1/users/lookup?username=...",
        "GET  /oauth2/authorize  |  POST /oauth2/token  |  POST /api/v1/oauth/consent",
        "POST /api/v1/admin/security/rotate-keys",
        "POST /internal/v1/oauth-clients  |  GET /internal/v1/users/lookup",
      ],
    },
    platform: {
      name: "Platform Service",
      repo: "unitmesh-platform-service",
      port: "8083",
      database: "unitmesh_platform (MySQL 8)",
      image: "ghcr.io/unitmesh/unitmesh-platform-service:1.0.0",
      description:
        "Powers the open developer platform: projects, scoped API keys (hashed at rest; raw secret shown once), short-lived RS256 Project JWT exchange (5 min TTL + JWKS), webhook subscriptions, retry delivery workers, and API request logs.",
      boundary:
        "Does NOT directly write balances or ledger tables, and never stores user credentials. Calls Payment/Identity via authenticated REST APIs.",
      tables: [
        "projects",
        "api_keys",
        "project_permissions",
        "webhooks",
        "webhook_deliveries",
        "api_request_logs",
        "platform_audit_logs",
        "consumed_integration_events",
      ],
      endpoints: [
        "GET  /.well-known/jwks.json  (Project JWT public keys)",
        "POST /api/v1/auth/api-key/token  (X-API-Key -> Project JWT)",
        "POST /api/v1/projects  |  POST /api/v1/projects/{id}/api-keys",
        "POST /api/v1/projects/{id}/accounts  (delegated via Payment internal API)",
        "POST /api/v1/projects/{id}/webhooks  |  .../deliveries/{deliveryId}/retry",
        "POST /internal/v1/events/{eventType}  (idempotent outbox consumer)",
      ],
    },
    web: {
      name: "UnitMesh Web",
      repo: "unitmesh-web",
      port: "3000",
      database: "None (Stateless Presentation Layer)",
      image: "ghcr.io/unitmesh/unitmesh-web:1.0.0",
      description:
        "Modern responsive Next.js + TypeScript + Tailwind CSS dashboard exposing User Banking (Overview, Accounts, Mint, Transfer, Conversions, Currencies, Profile), Developer Portal (Projects, Keys, OAuth, Webhooks, Logs), and Admin Console.",
      boundary:
        "Contains zero authoritative business logic and has zero direct database connections. Communicates exclusively through versioned /api/v1/** REST endpoints.",
      tables: ["No database — consumes REST APIs via Nginx proxy"],
      endpoints: [
        "/dashboard  (Overview, Accounts, Mint, Transfer, Transactions, Currencies)",
        "/developer  (Projects, API Keys, OAuth Clients, Webhooks, Request Logs)",
        "/admin      (Users, Accounts, Currencies, Policies, Ledger, Audit Logs)",
        "/oauth/consent  (PKCE Delegated Authorization Consent Flow)",
      ],
    },
    outbox: {
      name: "Transactional Outbox & Webhooks",
      repo: "unitmesh-platform-service",
      port: "Async Relay",
      database: "payment_outbox_events -> consumed_integration_events -> webhook_deliveries",
      image: "At-Least-Once Post-Commit Delivery",
      description:
        "Identity and Payment persist integration events in the exact same MySQL transaction as the originating state change. After commit, an outbox dispatcher delivers events via authenticated internal REST. Platform deduplicates by eventId and fans out HMAC-SHA256 signed webhooks.",
      boundary:
        "A Platform or external webhook outage NEVER rolls back or blocks a committed Payment ledger transaction.",
      tables: [
        "identity_outbox_events",
        "payment_outbox_events",
        "consumed_integration_events",
        "webhooks",
        "webhook_deliveries",
      ],
      endpoints: [
        "POST /internal/v1/events/identity.user.status_changed  (Identity -> Payment)",
        "POST /internal/v1/events/transfer.completed  (Payment -> Platform)",
        "POST /internal/v1/events/balance.minted  |  account.created  |  currency.rate.updated",
        "External Webhook: X-UnitMesh-Signature = HMAC_SHA256(timestamp.eventId.rawBody)",
        "Retry Backoff: 1m, 5m, 30m, 2h, 12h (max 10 attempts -> dead-letter)",
      ],
    },
  };

  function initArchitectureInspector() {
    const inspector = document.getElementById("archInspector");
    const svgNodes = Array.from(document.querySelectorAll(".svg-node[data-service]"));
    const pillBtns = Array.from(document.querySelectorAll("[data-service-btn]"));
    if (!inspector) return;

    function renderService(key) {
      const s = SERVICES_META[key] || SERVICES_META.payment;

      svgNodes.forEach(function (n) {
        n.classList.toggle("active", n.getAttribute("data-service") === key);
      });
      pillBtns.forEach(function (b) {
        const isActive = b.getAttribute("data-service-btn") === key;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", isActive ? "true" : "false");
      });

      const tablesHtml = s.tables
        .map(function (t) {
          return '<span class="table-tag">' + escapeHtml(t) + "</span>";
        })
        .join("");

      const endpointsHtml = s.endpoints
        .map(function (e) {
          return "<li>" + escapeHtml(e) + "</li>";
        })
        .join("");

      inspector.innerHTML =
        '<div class="inspector-top">' +
        "  <div>" +
        '    <h3 class="inspector-title">' + escapeHtml(s.name) + "</h3>" +
        '    <div class="inspector-meta">' +
        '      <span class="meta-chip cyan mono">Port: ' + escapeHtml(s.port) + "</span>" +
        '      <span class="meta-chip emerald mono">' + escapeHtml(s.database) + "</span>" +
        "    </div>" +
        "  </div>" +
        '  <a class="btn btn-secondary-dark" style="padding:7px 12px;font-size:0.78rem;background:var(--bg-surface-2);color:var(--text-primary);border-color:var(--border-strong);" href="https://github.com/unitmesh/' +
        encodeURIComponent(s.repo) +
        '" target="_blank" rel="noopener noreferrer">Repo &rarr;</a>' +
        "</div>" +
        '<p class="inspector-desc">' + escapeHtml(s.description) + "</p>" +
        '<div class="inspector-block">' +
        "  <h4>OCI Image / Runtime</h4>" +
        '  <span class="meta-chip indigo mono">' + escapeHtml(s.image) + "</span>" +
        "</div>" +
        '<div class="inspector-block">' +
        "  <h4>Owned Database Tables</h4>" +
        '  <div class="tag-list">' + tablesHtml + "</div>" +
        "</div>" +
        '<div class="inspector-block">' +
        "  <h4>Key Contracts &amp; Endpoints</h4>" +
        '  <ul class="endpoint-mini-list">' + endpointsHtml + "</ul>" +
        "</div>" +
        '<div class="inspector-boundary">' +
        "  <strong>Strict Boundary: </strong>" + escapeHtml(s.boundary) +
        "</div>";
    }

    svgNodes.forEach(function (node) {
      const key = node.getAttribute("data-service");
      node.addEventListener("click", function () {
        renderService(key);
      });
      node.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          renderService(key);
        }
      });
    });

    pillBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderService(btn.getAttribute("data-service-btn"));
      });
    });

    renderService("payment");
  }

  /* ------------------------------------------------------------------------
     3. Double-Entry Ledger Interactive Simulator (BigInt Fixed-Point Math)
     ------------------------------------------------------------------------ */
  function formatMinorUnits(minorBigInt) {
    const isNeg = minorBigInt < 0n;
    const abs = isNeg ? -minorBigInt : minorBigInt;
    const whole = abs / 100n;
    const frac = abs % 100n;
    const wholeFormatted = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const fracFormatted = frac.toString().padStart(2, "0");
    return (isNeg ? "-" : "") + wholeFormatted + "." + fracFormatted;
  }

  function initLedgerSimulator() {
    const userBalancesEl = document.getElementById("simUserBalances");
    const systemBalancesEl = document.getElementById("simSystemBalances");
    const journalEl = document.getElementById("simJournal");
    const invariantsEl = document.getElementById("simInvariantChecks");
    const txCountEl = document.getElementById("simTxCount");
    const errorToastEl = document.getElementById("simErrorToast");
    const errorTextEl = document.getElementById("simErrorText");
    const dismissBtn = document.getElementById("simErrorDismiss");

    if (!userBalancesEl || !systemBalancesEl || !journalEl) return;

    let state = null;
    let lastUpdatedAccounts = new Set();

    function createInitialState() {
      return {
        txSeq: 0,
        accounts: {
          alice_usd: {
            id: "018f0001-0000-7000-8000-000000000001",
            label: "Alice Personal (USD)",
            number: "UM4829103741",
            currency: "USD",
            kind: "USER",
            balance: 0n,
            version: 0,
          },
          alice_eur: {
            id: "018f0001-0000-7000-8000-000000000002",
            label: "Alice Personal (EUR)",
            number: "UM7391820465",
            currency: "EUR",
            kind: "USER",
            balance: 0n,
            version: 0,
          },
          alice_umc: {
            id: "018f0001-0000-7000-8000-000000000003",
            label: "Alice Personal (UMC)",
            number: "UM5519204832",
            currency: "UMC",
            kind: "USER",
            balance: 0n,
            version: 0,
          },
          bob_usd: {
            id: "018f0001-0000-7000-8000-000000000004",
            label: "Bob Personal (USD)",
            number: "UM9104827364",
            currency: "USD",
            kind: "USER",
            balance: 0n,
            version: 0,
          },
          sys_issuance_usd: {
            id: "00000000-0000-0000-0001-000000000001",
            label: "ISSUANCE (USD)",
            number: "SYS-ISSUANCE-USD",
            currency: "USD",
            kind: "SYSTEM",
            balance: 0n,
            version: 0,
          },
          sys_issuance_umc: {
            id: "00000000-0000-0000-0001-000000000002",
            label: "ISSUANCE (UMC)",
            number: "SYS-ISSUANCE-UMC",
            currency: "UMC",
            kind: "SYSTEM",
            balance: 0n,
            version: 0,
          },
          sys_fx_usd: {
            id: "00000000-0000-0000-0002-000000000001",
            label: "FX_POSITION (USD)",
            number: "SYS-FX-USD",
            currency: "USD",
            kind: "SYSTEM",
            balance: 0n,
            version: 0,
          },
          sys_fx_eur: {
            id: "00000000-0000-0000-0002-000000000002",
            label: "FX_POSITION (EUR)",
            number: "SYS-FX-EUR",
            currency: "EUR",
            kind: "SYSTEM",
            balance: 0n,
            version: 0,
          },
        },
        transactions: [],
      };
    }

    function showError(msg) {
      if (!errorToastEl || !errorTextEl) return;
      errorTextEl.textContent = msg;
      errorToastEl.classList.add("visible");
    }

    function clearError() {
      if (errorToastEl) errorToastEl.classList.remove("visible");
    }

    if (dismissBtn) {
      dismissBtn.addEventListener("click", clearError);
    }

    function postTransaction(spec) {
      clearError();

      // 1. Validate per-currency balance invariant before committing
      const totalsByCurrency = {};
      spec.entries.forEach(function (e) {
        if (e.amount <= 0n) {
          throw new Error("Entry amount must be strictly positive");
        }
        if (!totalsByCurrency[e.currency]) {
          totalsByCurrency[e.currency] = { debit: 0n, credit: 0n };
        }
        if (e.direction === "DEBIT") {
          totalsByCurrency[e.currency].debit += e.amount;
        } else {
          totalsByCurrency[e.currency].credit += e.amount;
        }
      });

      Object.keys(totalsByCurrency).forEach(function (ccy) {
        if (totalsByCurrency[ccy].debit !== totalsByCurrency[ccy].credit) {
          throw new Error("UNBALANCED_TRANSACTION for " + ccy);
        }
      });

      // 2. Simulate SELECT ... FOR UPDATE balance check on USER accounts
      const projectedDelta = {};
      spec.entries.forEach(function (e) {
        if (!projectedDelta[e.accountKey]) projectedDelta[e.accountKey] = 0n;
        // Credit-normal: CREDIT increases balance, DEBIT decreases balance
        projectedDelta[e.accountKey] += e.direction === "CREDIT" ? e.amount : -e.amount;
      });

      for (const acctKey of Object.keys(projectedDelta)) {
        const acct = state.accounts[acctKey];
        if (acct.kind === "USER" && acct.balance + projectedDelta[acctKey] < 0n) {
          showError(
            'HTTP 422 INSUFFICIENT_BALANCE — "' +
              acct.label +
              '" has ' +
              formatMinorUnits(acct.balance) +
              " " +
              acct.currency +
              " available (CHECK available_balance >= 0 prevented negative balance). Zero entries written."
          );
          return false;
        }
      }

      // 3. Apply atomically & increment projection versions
      lastUpdatedAccounts = new Set();
      Object.keys(projectedDelta).forEach(function (acctKey) {
        const acct = state.accounts[acctKey];
        acct.balance += projectedDelta[acctKey];
        acct.version += 1;
        lastUpdatedAccounts.add(acctKey);
      });

      state.txSeq += 1;
      const refNum = String(state.txSeq).padStart(4, "0");
      const lockOrder = Object.keys(projectedDelta)
        .map(function (k) {
          return state.accounts[k];
        })
        .filter(function (a) {
          return a.kind === "USER";
        })
        .sort(function (a, b) {
          return a.id.localeCompare(b.id);
        })
        .map(function (a) {
          return a.number;
        });

      state.transactions.unshift({
        reference: "TXN-20261204-" + refNum,
        type: spec.type,
        description: spec.description,
        idempotencyKey: "idem-" + spec.type.toLowerCase() + "-" + refNum,
        lockNote:
          lockOrder.length > 0
            ? "SELECT ... FOR UPDATE locked [" + lockOrder.join(", ") + "] in ascending account_id order"
            : "System posting",
        extraNote: spec.extraNote || "",
        entries: spec.entries.map(function (e) {
          return {
            accountLabel: state.accounts[e.accountKey].label,
            accountNumber: state.accounts[e.accountKey].number,
            direction: e.direction,
            currency: e.currency,
            amount: e.amount,
          };
        }),
      });

      return true;
    }

    function renderSimulator() {
      const accounts = Object.keys(state.accounts).map(function (k) {
        return { key: k, data: state.accounts[k] };
      });

      function renderAcctRow(item) {
        const a = item.data;
        const isUpdated = lastUpdatedAccounts.has(item.key);
        const isNeg = a.balance < 0n;
        return (
          '<div class="balance-row' +
          (isUpdated ? " updated" : "") +
          '">' +
          "  <div>" +
          '    <div class="balance-acct-name">' + escapeHtml(a.label) + "</div>" +
          '    <div class="balance-acct-meta">' +
          escapeHtml(a.number) +
          " &bull; v" +
          a.version +
          "</div>" +
          "  </div>" +
          '  <div class="balance-amount tabular' +
          (isNeg ? " negative" : "") +
          '">' +
          escapeHtml(formatMinorUnits(a.balance)) +
          " " +
          escapeHtml(a.currency) +
          "</div>" +
          "</div>"
        );
      }

      userBalancesEl.innerHTML = accounts
        .filter(function (i) {
          return i.data.kind === "USER";
        })
        .map(renderAcctRow)
        .join("");

      systemBalancesEl.innerHTML = accounts
        .filter(function (i) {
          return i.data.kind === "SYSTEM";
        })
        .map(renderAcctRow)
        .join("");

      // Compute global per-currency Σ DEBIT and Σ CREDIT across all immutable ledger_entries
      const sums = {
        USD: { debit: 0n, credit: 0n },
        EUR: { debit: 0n, credit: 0n },
        UMC: { debit: 0n, credit: 0n },
      };

      state.transactions.forEach(function (tx) {
        tx.entries.forEach(function (e) {
          if (!sums[e.currency]) sums[e.currency] = { debit: 0n, credit: 0n };
          if (e.direction === "DEBIT") sums[e.currency].debit += e.amount;
          else sums[e.currency].credit += e.amount;
        });
      });

      invariantsEl.innerHTML = Object.keys(sums)
        .map(function (ccy) {
          const d = sums[ccy].debit;
          const c = sums[ccy].credit;
          const ok = d === c;
          return (
            '<span class="invariant-pill tabular">' +
            escapeHtml(ccy) +
            ": &Sigma;D " +
            escapeHtml(formatMinorUnits(d)) +
            " == &Sigma;C " +
            escapeHtml(formatMinorUnits(c)) +
            (ok ? " &#10003;" : " &#10007;") +
            "</span>"
          );
        })
        .join("");

      txCountEl.textContent = state.transactions.length + " POSTED";

      if (state.transactions.length === 0) {
        journalEl.innerHTML =
          '<p style="color:var(--text-muted);font-size:0.86rem;margin:12px 0;">No ledger transactions posted yet. Click any action button above to post balanced entries.</p>';
      } else {
        journalEl.innerHTML = state.transactions
          .map(function (tx) {
            const rowsHtml = tx.entries
              .map(function (e) {
                return (
                  "<tr>" +
                  '  <td><span class="entry-dir ' + e.direction + '">' + e.direction + "</span></td>" +
                  "  <td>" +
                  escapeHtml(e.accountLabel) +
                  ' <span class="mono" style="color:var(--text-muted);font-size:0.72rem;">(' +
                  escapeHtml(e.accountNumber) +
                  ")</span></td>" +
                  '  <td class="mono tabular" style="text-align:right;font-weight:600;">"' +
                  escapeHtml(formatMinorUnits(e.amount)) +
                  '" ' +
                  escapeHtml(e.currency) +
                  "</td>" +
                  "</tr>"
                );
              })
              .join("");

            return (
              '<article class="tx-card">' +
              '  <div class="tx-header">' +
              '    <div class="tx-title-wrap">' +
              '      <span class="tx-type-badge ' + tx.type + '">' + tx.type + "</span>" +
              '      <span class="tx-ref">' + escapeHtml(tx.reference) + "</span>" +
              "    </div>" +
              '    <span class="tx-meta-line">Idempotency-Key: ' + escapeHtml(tx.idempotencyKey) + "</span>" +
              "  </div>" +
              '  <table class="tx-entries-table">' +
              "    <thead><tr><th>Type</th><th>Ledger Account</th><th style='text-align:right;'>Amount (String)</th></tr></thead>" +
              "    <tbody>" + rowsHtml + "</tbody>" +
              "  </table>" +
              '  <div class="tx-footer-note">' +
              escapeHtml(tx.lockNote) +
              (tx.extraNote ? " &bull; " + escapeHtml(tx.extraNote) : "") +
              "  </div>" +
              "</article>"
            );
          })
          .join("");
      }
    }

    function seedDefaults() {
      state = createInitialState();
      clearError();
      postTransaction({
        type: "MINT",
        description: "Initial seed mint USD",
        extraNote: "Policy: DEFAULT_USD_DAILY OK",
        entries: [
          { accountKey: "sys_issuance_usd", direction: "DEBIT", currency: "USD", amount: 1000000n },
          { accountKey: "alice_usd", direction: "CREDIT", currency: "USD", amount: 1000000n },
        ],
      });
      postTransaction({
        type: "MINT",
        description: "Initial seed mint UMC",
        extraNote: "Policy: DEFAULT_UMC_DAILY OK",
        entries: [
          { accountKey: "sys_issuance_umc", direction: "DEBIT", currency: "UMC", amount: 200000n },
          { accountKey: "alice_umc", direction: "CREDIT", currency: "UMC", amount: 200000n },
        ],
      });
      lastUpdatedAccounts = new Set();
      renderSimulator();
    }

    document.querySelectorAll("[data-sim-action]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const action = btn.getAttribute("data-sim-action");
        if (action === "mint") {
          postTransaction({
            type: "MINT",
            description: "Mint 10,000.00 USD into Alice account",
            extraNote: "Outbox: balance.minted",
            entries: [
              { accountKey: "sys_issuance_usd", direction: "DEBIT", currency: "USD", amount: 1000000n },
              { accountKey: "alice_usd", direction: "CREDIT", currency: "USD", amount: 1000000n },
            ],
          });
          renderSimulator();
        } else if (action === "transfer") {
          postTransaction({
            type: "TRANSFER",
            description: "Transfer 2,500.00 USD from Alice to Bob",
            extraNote: "Outbox: transfer.completed",
            entries: [
              { accountKey: "alice_usd", direction: "DEBIT", currency: "USD", amount: 250000n },
              { accountKey: "bob_usd", direction: "CREDIT", currency: "USD", amount: 250000n },
            ],
          });
          renderSimulator();
        } else if (action === "convert") {
          // 1,000.00 USD -> 920.00 EUR at rate 0.9200 (v1, HALF_UP) via 4-leg FX_POSITION
          postTransaction({
            type: "CURRENCY_CONVERSION",
            description: "Convert 1,000.00 USD -> 920.00 EUR",
            extraNote: "Rate 0.9200 (v1, HALF_UP) • 4-leg FX_POSITION balanced per currency",
            entries: [
              { accountKey: "alice_usd", direction: "DEBIT", currency: "USD", amount: 100000n },
              { accountKey: "sys_fx_usd", direction: "CREDIT", currency: "USD", amount: 100000n },
              { accountKey: "sys_fx_eur", direction: "DEBIT", currency: "EUR", amount: 92000n },
              { accountKey: "alice_eur", direction: "CREDIT", currency: "EUR", amount: 92000n },
            ],
          });
          renderSimulator();
        } else if (action === "burn") {
          postTransaction({
            type: "BURN",
            description: "Burn 500.00 UMC supply",
            extraNote: "Contra CREDIT ISSUANCE(UMC)",
            entries: [
              { accountKey: "alice_umc", direction: "DEBIT", currency: "UMC", amount: 50000n },
              { accountKey: "sys_issuance_umc", direction: "CREDIT", currency: "UMC", amount: 50000n },
            ],
          });
          renderSimulator();
        } else if (action === "reset") {
          seedDefaults();
        }
      });
    });

    seedDefaults();
  }

  /* ------------------------------------------------------------------------
     4. Interactive API Reference Explorer (CONTRACT.md v1.0.0)
     ------------------------------------------------------------------------ */
  const META_SAMPLE = {
    requestId: "7e41b2c0-4a8e-4e92-9f21-6c55d0a1f823",
    timestamp: "2026-12-04T07:00:00Z",
  };

  function okEnv(data, extraMeta) {
    return {
      success: true,
      data: data,
      meta: Object.assign({}, META_SAMPLE, extraMeta || {}),
      error: null,
    };
  }

  const API_ENDPOINTS = [
    // ================= IDENTITY SERVICE (:8081) =================
    {
      service: "identity",
      method: "GET",
      path: "/.well-known/jwks.json",
      summary: "Publish RS256 public signing keys for User & OAuth2 JWT verification",
      auth: "Public",
      idempotency: false,
      admin: false,
      response: {
        keys: [
          {
            kty: "RSA",
            kid: "um-identity-2026-12",
            use: "sig",
            alg: "RS256",
            n: "0vx7agoebGcQSuuPiLJXZptN9nndrQmbXEps2aiAFbWhM78LhWx...",
            e: "AQAB",
          },
        ],
      },
    },
    {
      service: "identity",
      method: "POST",
      path: "/api/v1/auth/register",
      summary: "Register a global UnitMesh identity (PENDING_VERIFICATION)",
      auth: "Public",
      idempotency: false,
      admin: false,
      request: {
        username: "alice",
        email: "alice@example.com",
        password: "StrongPassphrase!2026",
        displayName: "Alice Lin",
      },
      response: okEnv({
        id: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
        username: "alice",
        email: "alice@example.com",
        displayName: "Alice Lin",
        status: "PENDING_VERIFICATION",
        emailVerified: false,
        roles: ["USER"],
        createdAt: "2026-12-04T07:00:00Z",
      }),
    },
    {
      service: "identity",
      method: "POST",
      path: "/api/v1/auth/verify-email",
      summary: "Verify single-use email token (24h TTL) to activate account",
      auth: "Public",
      idempotency: false,
      admin: false,
      request: { token: "ver_9a7c2e1f4b8d6031a2f0e9c4" },
      response: okEnv({ status: "ACTIVE", emailVerified: true, verifiedAt: "2026-12-04T07:01:12Z" }),
    },
    {
      service: "identity",
      method: "POST",
      path: "/api/v1/auth/login",
      summary: "Authenticate and issue 15-min RS256 access token + 30-day rotating refresh token",
      auth: "Public",
      idempotency: false,
      admin: false,
      request: { emailOrUsername: "alice", password: "StrongPassphrase!2026" },
      response: okEnv({
        tokenType: "Bearer",
        accessToken: "eyJhbGciOiJSUzI1NiIsImtpZCI6InVtLWlkZW50aXR5LTIwMjYtMTIifQ...",
        expiresIn: 900,
        refreshToken: "rt_live_7f4c9a12d83e...",
        user: { id: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d", username: "alice", status: "ACTIVE", roles: ["USER"] },
      }),
    },
    {
      service: "identity",
      method: "POST",
      path: "/api/v1/auth/refresh",
      summary: "Rotate refresh token (reuse of rotated token revokes entire session family)",
      auth: "Public",
      idempotency: false,
      admin: false,
      request: { refreshToken: "rt_live_7f4c9a12d83e..." },
      response: okEnv({
        tokenType: "Bearer",
        accessToken: "eyJhbGciOiJSUzI1NiIs...",
        expiresIn: 900,
        refreshToken: "rt_live_9e2a4b61c0f8...",
      }),
    },
    {
      service: "identity",
      method: "POST",
      path: "/api/v1/auth/logout",
      summary: "Revoke current session (or POST /api/v1/auth/logout-all for all sessions)",
      auth: "User JWT",
      idempotency: false,
      admin: false,
      request: { refreshToken: "rt_live_9e2a4b61c0f8..." },
      response: okEnv({ revoked: true }),
    },
    {
      service: "identity",
      method: "POST",
      path: "/api/v1/auth/password/forgot",
      summary: "Request single-use password reset token (no user enumeration) & /reset",
      auth: "Public",
      idempotency: false,
      admin: false,
      request: { email: "alice@example.com" },
      response: okEnv({ message: "If an account exists for that email, a reset link has been sent." }),
    },
    {
      service: "identity",
      method: "GET",
      path: "/api/v1/users/me",
      summary: "Fetch current user profile (also PATCH /api/v1/users/me & GET /me/sessions)",
      auth: "User JWT",
      idempotency: false,
      admin: false,
      response: okEnv({
        id: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
        username: "alice",
        email: "alice@example.com",
        displayName: "Alice Lin",
        avatarUrl: "https://cdn.example.com/avatars/alice.png",
        status: "ACTIVE",
        roles: ["USER", "DEVELOPER"],
      }),
    },
    {
      service: "identity",
      method: "GET",
      path: "/api/v1/users/lookup",
      summary: "Public lookup by ?username=... (never exposes email or session data)",
      auth: "User / Project JWT",
      idempotency: false,
      admin: false,
      response: okEnv({
        id: "3f2504e0-4f89-41d3-9a0c-0305e82c3301",
        username: "bob",
        displayName: "Bob Chen",
        avatarUrl: null,
      }),
    },
    {
      service: "identity",
      method: "POST",
      path: "/api/v1/users/me/developer-role",
      summary: "Enable DEVELOPER role on the authenticated global identity",
      auth: "User JWT",
      idempotency: false,
      admin: false,
      request: {},
      response: okEnv({ roles: ["USER", "DEVELOPER"] }),
    },
    {
      service: "identity",
      method: "POST",
      path: "/oauth2/token",
      summary: "OAuth2 Authorization Code + PKCE token exchange (paired with /oauth2/authorize & /api/v1/oauth/consent)",
      auth: "OAuth2 Client",
      idempotency: false,
      admin: false,
      request: {
        grant_type: "authorization_code",
        code: "authz_code_xyz",
        redirect_uri: "https://app.example.com/callback",
        code_verifier: "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk",
      },
      response: {
        access_token: "eyJhbGciOiJSUzI1NiIs...",
        token_type: "Bearer",
        expires_in: 900,
        scope: "accounts:read balances:read transfers:create",
      },
    },
    {
      service: "identity",
      method: "POST",
      path: "/api/v1/admin/users/{id}/suspend",
      summary: "Suspend user, revoke all sessions, emit identity.user.status_changed (also /restore, /roles, /rotate-keys)",
      auth: "ADMIN",
      idempotency: false,
      admin: true,
      request: { reason: "Abuse investigation #402" },
      response: okEnv({ userId: "3f2504e0-4f89-41d3-9a0c-0305e82c3301", status: "SUSPENDED", sessionsRevoked: 3 }),
    },

    // ================= PAYMENT SERVICE (:8082) =================
    {
      service: "payment",
      method: "POST",
      path: "/api/v1/accounts",
      summary: "Create PERSONAL account (or APPLICATION account with Project JWT + accounts:create)",
      auth: "User / Project JWT",
      idempotency: false,
      admin: false,
      request: {
        currencyCode: "USD",
        accountName: "Primary Virtual USD",
      },
      response: okEnv({
        id: "018f0001-0000-7000-8000-000000000001",
        accountNumber: "UM4829103741",
        currencyCode: "USD",
        accountType: "PERSONAL",
        accountName: "Primary Virtual USD",
        status: "ACTIVE",
        availableBalance: "0.00",
        createdAt: "2026-12-04T07:00:00Z",
      }),
    },
    {
      service: "payment",
      method: "GET",
      path: "/api/v1/accounts",
      summary: "List owned accounts with filters (currency, status, type); detail at /accounts/{id} & /close",
      auth: "User / Project JWT",
      idempotency: false,
      admin: false,
      response: okEnv([
        {
          id: "018f0001-0000-7000-8000-000000000001",
          accountNumber: "UM4829103741",
          currencyCode: "USD",
          accountType: "PERSONAL",
          status: "ACTIVE",
          availableBalance: "7500.00",
        },
      ]),
    },
    {
      service: "payment",
      method: "GET",
      path: "/api/v1/currencies",
      summary: "List active SYSTEM or CUSTOM currencies (also GET /currencies/{code}/rate & /rates/history)",
      auth: "User / Project JWT",
      idempotency: false,
      admin: false,
      response: okEnv([
        { code: "USD", name: "Virtual US Dollar", symbol: "$", decimalPlaces: 2, currencyType: "SYSTEM", baseCurrency: true, rateToBase: "1.000000" },
        { code: "EUR", name: "Virtual Euro", symbol: "€", decimalPlaces: 2, currencyType: "SYSTEM", baseCurrency: false, rateToBase: "1.086957" },
        { code: "UMC", name: "UnitMesh Coin", symbol: "UMC", decimalPlaces: 4, currencyType: "SYSTEM", baseCurrency: false, rateToBase: "1.000000" },
      ]),
    },
    {
      service: "payment",
      method: "POST",
      path: "/api/v1/currencies",
      summary: "Create a custom user-defined virtual currency with rate relative to base (PATCH /currencies/{id})",
      auth: "User JWT",
      idempotency: false,
      admin: false,
      request: {
        code: "GAME_GOLD",
        name: "Realm Gold",
        symbol: "GLD",
        decimalPlaces: 2,
        conversionRateToBase: "0.01",
        maxSupply: "10000000.00",
        transfersEnabled: true,
      },
      response: okEnv({
        id: "c1a2b3c4-d5e6-4789-9012-34567890abcd",
        code: "GAME_GOLD",
        currencyType: "CUSTOM",
        conversionRateToBase: "0.01",
        rateVersion: 1,
        status: "ACTIVE",
      }),
    },
    {
      service: "payment",
      method: "POST",
      path: "/api/v1/mint",
      summary: "Mint virtual units into an owned account (DEBIT ISSUANCE, CREDIT user account)",
      auth: "User JWT",
      idempotency: true,
      admin: false,
      request: {
        accountId: "018f0001-0000-7000-8000-000000000001",
        amount: "10000.00",
        description: "Initial virtual balance",
      },
      response: okEnv({
        reference: "TXN-20261204-0001",
        transactionType: "MINT",
        status: "POSTED",
        currency: "USD",
        amount: "10000.00",
        accountBalanceAfter: "10000.00",
        postedAt: "2026-12-04T07:00:00Z",
      }),
    },
    {
      service: "payment",
      method: "GET",
      path: "/api/v1/mint/limits",
      summary: "Inspect applicable minting policy limits and UTC window usage (?accountId=...)",
      auth: "User JWT",
      idempotency: false,
      admin: false,
      response: okEnv({
        currencyCode: "USD",
        perTransactionLimit: "50000.00",
        dailyLimit: "100000.00",
        dailyUsed: "10000.00",
        dailyRemaining: "90000.00",
      }),
    },
    {
      service: "payment",
      method: "POST",
      path: "/api/v1/burn",
      summary: "Burn virtual units from owned account (DEBIT user account, CREDIT ISSUANCE)",
      auth: "User JWT",
      idempotency: true,
      admin: false,
      request: {
        accountId: "018f0001-0000-7000-8000-000000000003",
        amount: "500.00",
        description: "Supply retirement",
      },
      response: okEnv({
        reference: "TXN-20261204-0005",
        transactionType: "BURN",
        status: "POSTED",
        currency: "UMC",
        amount: "500.00",
        accountBalanceAfter: "1500.00",
      }),
    },
    {
      service: "payment",
      method: "POST",
      path: "/api/v1/transfers",
      summary: "Atomic same-currency transfer by accountNumber or username (SELECT ... FOR UPDATE ordered)",
      auth: "User / Project JWT",
      idempotency: true,
      admin: false,
      request: {
        fromAccountId: "018f0001-0000-7000-8000-000000000001",
        toAccountNumber: "UM9104827364",
        toUsername: null,
        amount: "2500.00",
        currency: "USD",
        description: "Payment",
      },
      response: okEnv({
        reference: "TXN-20261204-0003",
        transactionType: "TRANSFER",
        status: "POSTED",
        currency: "USD",
        amount: "2500.00",
        fromAccountNumber: "UM4829103741",
        toAccountNumber: "UM9104827364",
        postedAt: "2026-12-04T07:00:00Z",
      }),
    },
    {
      service: "payment",
      method: "POST",
      path: "/api/v1/conversions/quote",
      summary: "Preview conversion rate, rate version, and HALF_UP rounded target amount",
      auth: "User JWT",
      idempotency: false,
      admin: false,
      request: {
        sourceCurrency: "USD",
        targetCurrency: "EUR",
        sourceAmount: "1000.00",
      },
      response: okEnv({
        sourceCurrency: "USD",
        sourceAmount: "1000.00",
        targetCurrency: "EUR",
        targetAmount: "920.00",
        rate: "0.920000",
        rateVersion: 1,
        roundingMode: "HALF_UP",
      }),
    },
    {
      service: "payment",
      method: "POST",
      path: "/api/v1/conversions",
      summary: "Execute 4-leg CURRENCY_CONVERSION through per-currency FX_POSITION system accounts",
      auth: "User JWT",
      idempotency: true,
      admin: false,
      request: {
        sourceAccountId: "018f0001-0000-7000-8000-000000000001",
        targetAccountId: "018f0001-0000-7000-8000-000000000002",
        sourceAmount: "1000.00",
      },
      response: okEnv({
        reference: "TXN-20261204-0004",
        transactionType: "CURRENCY_CONVERSION",
        status: "POSTED",
        sourceCurrency: "USD",
        sourceAmount: "1000.00",
        targetCurrency: "EUR",
        targetAmount: "920.00",
        rate: "0.920000",
        rateVersion: 1,
        roundingMode: "HALF_UP",
      }),
    },
    {
      service: "payment",
      method: "GET",
      path: "/api/v1/transactions",
      summary: "Paginated transaction history (filters: from, to, currency, type, status, direction, page, size, sort)",
      auth: "User / Project JWT",
      idempotency: false,
      admin: false,
      response: okEnv(
        [
          {
            reference: "TXN-20261204-0003",
            transactionType: "TRANSFER",
            status: "POSTED",
            direction: "OUTGOING",
            amount: "2500.00",
            currency: "USD",
            counterparty: { username: "bob", accountNumber: "UM9104827364" },
            createdAt: "2026-12-04T07:00:00Z",
          },
        ],
        { page: 0, size: 20, totalElements: 42, totalPages: 3 }
      ),
    },
    {
      service: "payment",
      method: "POST",
      path: "/api/v1/admin/ledger/transactions/{id}/reverse",
      summary: "Post immutable inverse REVERSAL entries referencing original transaction (reason required)",
      auth: "ADMIN",
      idempotency: true,
      admin: true,
      request: { reason: "Duplicate payout reversal requested by operator #14" },
      response: okEnv({
        reversalReference: "TXN-20261204-0099",
        originalTransactionId: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
        transactionType: "REVERSAL",
        status: "POSTED",
      }),
    },
    {
      service: "payment",
      method: "POST",
      path: "/api/v1/admin/ledger/adjustments",
      summary: "Admin ADJUSTMENT transaction via system ADJUSTMENT contra account (reason required)",
      auth: "ADMIN",
      idempotency: true,
      admin: true,
      request: {
        accountId: "018f0001-0000-7000-8000-000000000001",
        direction: "CREDIT",
        amount: "150.00",
        reason: "Sandbox tournament reconciliation",
      },
      response: okEnv({
        reference: "TXN-20261204-0100",
        transactionType: "ADJUSTMENT",
        status: "POSTED",
        amount: "150.00",
      }),
    },
    {
      service: "payment",
      method: "POST",
      path: "/api/v1/admin/ledger/rebuild-projections",
      summary: "Recompute account_balances from ledger_entries (dry-run drift report or repair=true + reason)",
      auth: "ADMIN",
      idempotency: false,
      admin: true,
      request: { repair: false, reason: "Nightly integrity verification" },
      response: okEnv({ accountsScanned: 1284, driftedAccounts: 0, repaired: false }),
    },
    {
      service: "payment",
      method: "POST",
      path: "/api/v1/admin/currencies/rates",
      summary: "Configure new versioned exchange rate (also /admin/currencies, /admin/minting-policies, /admin/stats)",
      auth: "ADMIN",
      idempotency: false,
      admin: true,
      request: {
        sourceCurrencyCode: "USD",
        targetCurrencyCode: "EUR",
        rate: "0.925000",
        effectiveFrom: "2026-12-04T08:00:00Z",
      },
      response: okEnv({ sourceCurrency: "USD", targetCurrency: "EUR", rate: "0.925000", rateVersion: 2 }),
    },

    // ================= PLATFORM SERVICE (:8083) =================
    {
      service: "platform",
      method: "POST",
      path: "/api/v1/auth/api-key/token",
      summary: "Exchange raw project API key (X-API-Key) for a 5-minute RS256 scoped Project JWT",
      auth: "X-API-Key",
      idempotency: false,
      admin: false,
      request: { apiKey: "um_live_9f8a2b_YOUR_SECRET" },
      response: okEnv({
        tokenType: "Bearer",
        accessToken: "eyJhbGciOiJSUzI1NiIsImtpZCI6InVtLXBsYXRmb3JtLTIwMjYtMTIifQ...",
        expiresIn: 300,
        projectId: "550e8400-e29b-41d4-a716-446655440000",
        scopes: ["accounts:read", "accounts:create", "balances:read", "transfers:create"],
      }),
    },
    {
      service: "platform",
      method: "POST",
      path: "/api/v1/projects",
      summary: "Create a developer project (also GET /projects, GET/PATCH /projects/{id})",
      auth: "User JWT (DEVELOPER)",
      idempotency: false,
      admin: false,
      request: {
        name: "Starlight RPG Economy",
        slug: "starlight-rpg",
        description: "In-game virtual marketplace and guild treasury",
      },
      response: okEnv({
        id: "550e8400-e29b-41d4-a716-446655440000",
        slug: "starlight-rpg",
        name: "Starlight RPG Economy",
        status: "ACTIVE",
        createdAt: "2026-12-04T07:00:00Z",
      }),
    },
    {
      service: "platform",
      method: "POST",
      path: "/api/v1/projects/{id}/api-keys",
      summary: "Generate scoped project API key (raw secret returned ONCE; hashed at rest)",
      auth: "User JWT (DEVELOPER)",
      idempotency: false,
      admin: false,
      request: {
        name: "Production Payout Worker",
        scopes: ["accounts:read", "balances:read", "transfers:create", "transactions:read"],
        expiresAt: "2027-12-04T07:00:00Z",
      },
      response: okEnv({
        id: "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
        keyPrefix: "um_live_9f8a2b",
        rawSecret: "um_live_9f8a2b_k9P2mX7vQ1nR8sT4wZ6yB0cD",
        scopes: ["accounts:read", "balances:read", "transfers:create", "transactions:read"],
      }),
    },
    {
      service: "platform",
      method: "POST",
      path: "/api/v1/projects/{id}/accounts",
      summary: "Create isolated APPLICATION account for a project via Payment internal API",
      auth: "User JWT (DEVELOPER)",
      idempotency: false,
      admin: false,
      request: { currencyCode: "USD", accountName: "Marketplace Escrow" },
      response: okEnv({
        id: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
        accountNumber: "UM3028471925",
        accountType: "APPLICATION",
        projectId: "550e8400-e29b-41d4-a716-446655440000",
        currencyCode: "USD",
        status: "ACTIVE",
      }),
    },
    {
      service: "platform",
      method: "POST",
      path: "/api/v1/projects/{id}/oauth-clients",
      summary: "Register an OAuth2 PKCE client via Identity internal API (GET & DELETE supported)",
      auth: "User JWT (DEVELOPER)",
      idempotency: false,
      admin: false,
      request: {
        clientName: "Starlight Web App",
        redirectUris: ["https://starlight.example.com/auth/callback"],
        scopes: ["accounts:read", "balances:read", "transfers:create"],
      },
      response: okEnv({
        clientId: "um_oauth_starlight_91a2",
        redirectUris: ["https://starlight.example.com/auth/callback"],
        pkceRequired: true,
      }),
    },
    {
      service: "platform",
      method: "POST",
      path: "/api/v1/projects/{id}/webhooks",
      summary: "Subscribe endpoint to outbox events with HMAC-SHA256 signing secret (also /deliveries & /retry)",
      auth: "User JWT (DEVELOPER)",
      idempotency: false,
      admin: false,
      request: {
        url: "https://api.starlight.example.com/webhooks/unitmesh",
        events: ["transfer.completed", "transfer.failed", "balance.minted"],
      },
      response: okEnv({
        id: "2c1e8b44-1f90-4a8c-8d12-90ab34cd56ef",
        url: "https://api.starlight.example.com/webhooks/unitmesh",
        signingSecret: "whsec_8b1e4c9a2f7d0351...",
        events: ["transfer.completed", "transfer.failed", "balance.minted"],
        status: "ACTIVE",
      }),
    },
    {
      service: "platform",
      method: "GET",
      path: "/api/v1/projects/{id}/logs",
      summary: "Inspect per-project API request logs & latency telemetry",
      auth: "User JWT (DEVELOPER)",
      idempotency: false,
      admin: false,
      response: okEnv(
        [
          {
            requestId: "7e41b2c0-4a8e-4e92-9f21-6c55d0a1f823",
            method: "POST",
            path: "/api/v1/transfers",
            httpStatus: 200,
            durationMs: 24,
            createdAt: "2026-12-04T07:00:00Z",
          },
        ],
        { page: 0, size: 20, totalElements: 1, totalPages: 1 }
      ),
    },
    {
      service: "platform",
      method: "GET",
      path: "/api/v1/admin/webhooks/deliveries",
      summary: "Monitor cross-project webhook deliveries & dead-letter queue (also /admin/projects & /admin/api-keys)",
      auth: "ADMIN",
      idempotency: false,
      admin: true,
      response: okEnv(
        [
          {
            deliveryId: "d1e2f3a4-b5c6-4789-8012-3456789abcde",
            eventId: "e9a8b7c6-d5e4-4321-9876-543210fedcba",
            eventType: "transfer.completed",
            attemptCount: 1,
            status: "DELIVERED",
            responseStatus: 200,
          },
        ],
        { page: 0, size: 20, totalElements: 1, totalPages: 1 }
      ),
    },
  ];

  const ERROR_CODES = [
    "VALIDATION_ERROR",
    "UNAUTHENTICATED",
    "INVALID_CREDENTIALS",
    "TOKEN_REUSE_DETECTED",
    "EMAIL_NOT_VERIFIED",
    "FORBIDDEN",
    "ACCOUNT_NOT_FOUND",
    "ACCOUNT_FROZEN",
    "ACCOUNT_CLOSED",
    "ACCOUNT_NON_ZERO_BALANCE",
    "ACCOUNT_OWNER_SUSPENDED",
    "CURRENCY_NOT_FOUND",
    "CURRENCY_ALREADY_EXISTS",
    "CURRENCY_INACTIVE",
    "CURRENCY_TRANSFERS_DISABLED",
    "CURRENCY_MISMATCH",
    "SAME_ACCOUNT_TRANSFER",
    "AMBIGUOUS_RECIPIENT",
    "RECIPIENT_NOT_FOUND",
    "INSUFFICIENT_BALANCE",
    "INVALID_AMOUNT_PRECISION",
    "MINT_LIMIT_EXCEEDED",
    "MAX_SUPPLY_EXCEEDED",
    "IDEMPOTENCY_KEY_REQUIRED",
    "IDEMPOTENCY_KEY_REUSED",
    "BASE_CURRENCY_LOCKED",
    "NO_RATE_AVAILABLE",
    "TRANSACTION_NOT_FOUND",
    "TRANSACTION_ALREADY_REVERSED",
    "PROJECT_NOT_FOUND",
    "PROJECT_SLUG_TAKEN",
    "API_KEY_INVALID",
    "API_KEY_EXPIRED",
    "WEBHOOK_NOT_FOUND",
    "RATE_LIMITED",
    "USERNAME_TAKEN",
    "EMAIL_TAKEN",
    "INVALID_VERIFICATION_TOKEN",
    "INVALID_RESET_TOKEN",
    "INTERNAL_ERROR",
  ];

  function initApiExplorer() {
    const listEl = document.getElementById("apiList");
    const countEl = document.getElementById("apiCountLabel");
    const searchInput = document.getElementById("apiSearchInput");
    const idemCheckbox = document.getElementById("apiIdemOnly");
    const filterTabs = Array.from(document.querySelectorAll("[data-api-filter]"));
    const errorGrid = document.getElementById("errorCodeGrid");

    if (errorGrid) {
      errorGrid.innerHTML = ERROR_CODES.map(function (code) {
        return '<span class="error-code-chip">' + escapeHtml(code) + "</span>";
      }).join("");
    }

    if (!listEl) return;

    let activeFilter = "all";
    let searchQuery = "";
    let idemOnly = false;

    const SERVICE_LABELS = {
      identity: "Identity :8081",
      payment: "Payment :8082",
      platform: "Platform :8083",
    };

    function renderList() {
      const q = searchQuery.trim().toLowerCase();
      const filtered = API_ENDPOINTS.filter(function (ep) {
        if (activeFilter === "admin" && !ep.admin) return false;
        if (activeFilter !== "all" && activeFilter !== "admin" && ep.service !== activeFilter) return false;
        if (idemOnly && !ep.idempotency) return false;
        if (q) {
          const hay = (ep.method + " " + ep.path + " " + ep.summary + " " + ep.auth + " " + ep.service).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (countEl) {
        countEl.textContent = "Showing " + filtered.length + " of " + API_ENDPOINTS.length + " documented endpoints";
      }

      if (filtered.length === 0) {
        listEl.innerHTML =
          '<div class="card" style="padding:24px;text-align:center;color:var(--text-secondary);">No endpoints match your current filter. Try clearing the search box.</div>';
        return;
      }

      listEl.innerHTML = filtered
        .map(function (ep, idx) {
          const copyRespId = "api-resp-" + idx;
          const reqBlock = ep.request
            ? '<div class="code-box">' +
              '  <div class="code-box-header"><span>Request Body (JSON)</span></div>' +
              "  <pre><code>" + highlightJson(ep.request) + "</code></pre>" +
              "</div>"
            : "";

          const respBlock =
            '<div class="code-box">' +
            '  <div class="code-box-header">' +
            "    <span>Response Envelope (200 OK)</span>" +
            '    <button type="button" class="copy-btn" data-copy-json="' + copyRespId + '">Copy JSON</button>' +
            "  </div>" +
            '  <pre id="' + copyRespId + '"><code>' + highlightJson(ep.response) + "</code></pre>" +
            "</div>";

          const headersList = ["X-Request-Id: &lt;uuid&gt;"];
          if (ep.auth !== "Public") headersList.unshift("Authorization: Bearer &lt;JWT&gt;");
          if (ep.auth === "X-API-Key") headersList[0] = "X-API-Key: um_live_...";
          if (ep.idempotency) headersList.push("Idempotency-Key: &lt;client-unique-key&gt; (required)");

          return (
            '<div class="api-item">' +
            '  <button type="button" class="api-item-trigger" aria-expanded="false">' +
            '    <span class="method-badge ' + ep.method + '">' + ep.method + "</span>" +
            '    <span class="api-path">' + escapeHtml(ep.path) + "</span>" +
            '    <span class="api-summary">' + escapeHtml(ep.summary) + "</span>" +
            '    <span class="api-badges">' +
            (ep.idempotency ? '<span class="badge-idem">Idempotency-Key</span>' : "") +
            '      <span class="badge-auth">' + escapeHtml(ep.auth) + "</span>" +
            '      <span class="badge-service">' + escapeHtml(SERVICE_LABELS[ep.service] || ep.service) + "</span>" +
            "    </span>" +
            '    <svg class="api-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
            "  </button>" +
            '  <div class="api-details">' +
            '    <div class="api-detail-meta">' +
            "      <span><strong>Service:</strong> " + escapeHtml(SERVICE_LABELS[ep.service]) + "</span>" +
            "      <span><strong>Auth:</strong> " + escapeHtml(ep.auth) + "</span>" +
            "      <span><strong>Headers:</strong> <code>" + headersList.join("</code> &bull; <code>") + "</code></span>" +
            "    </div>" +
            '    <div class="api-json-grid">' + reqBlock + respBlock + "</div>" +
            "  </div>" +
            "</div>"
          );
        })
        .join("");

      listEl.querySelectorAll(".api-item-trigger").forEach(function (trigger) {
        trigger.addEventListener("click", function () {
          const item = trigger.closest(".api-item");
          const isOpen = item.classList.toggle("open");
          trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
        });
      });

      listEl.querySelectorAll("[data-copy-json]").forEach(function (btn) {
        btn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          const targetId = btn.getAttribute("data-copy-json");
          const pre = document.getElementById(targetId);
          if (pre) copyTextToClipboard(pre.textContent || "", btn);
        });
      });
    }

    filterTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activeFilter = tab.getAttribute("data-api-filter") || "all";
        filterTabs.forEach(function (t) {
          t.classList.toggle("active", t === tab);
        });
        renderList();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        searchQuery = searchInput.value;
        renderList();
      });
    }

    if (idemCheckbox) {
      idemCheckbox.addEventListener("change", function () {
        idemOnly = idemCheckbox.checked;
        renderList();
      });
    }

    renderList();
  }

  /* ------------------------------------------------------------------------
     5. Code Tabs & Static Copy Buttons
     ------------------------------------------------------------------------ */
  function initCodeTabsAndCopy() {
    const tabs = Array.from(document.querySelectorAll("[data-code-tab]"));
    const panels = Array.from(document.querySelectorAll("[data-code-panel]"));

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const key = tab.getAttribute("data-code-tab");
        tabs.forEach(function (t) {
          t.classList.toggle("active", t === tab);
        });
        panels.forEach(function (p) {
          p.classList.toggle("active", p.getAttribute("data-code-panel") === key);
        });
      });
    });

    document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const targetId = btn.getAttribute("data-copy-target");
        const el = document.getElementById(targetId);
        if (el) copyTextToClipboard(el.textContent || "", btn);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    initThemeAndNav();
    initArchitectureInspector();
    initLedgerSimulator();
    initApiExplorer();
    initCodeTabsAndCopy();
  });
})();
