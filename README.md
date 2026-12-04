# UnitMesh Documentation Portal (`unitmesh.github.io`)

Official website, centralized OpenAPI 3.0.1 hub, and service documentation portal for **UnitMesh** — Global Virtual Banking & Open Payment Infrastructure, published at **[https://unitmesh.github.io](https://unitmesh.github.io)**.

## Unified Multi-Page Architecture

All portal routes and per-repository GitHub Pages share ONE unified visual design system via [`styles.css`](./styles.css) and [`site-chrome.js`](./site-chrome.js) (identical sticky header, active-link highlighting, light/dark theme toggle, typography, and footer):

| Route | Purpose |
| :--- | :--- |
| [`/`](https://unitmesh.github.io/) | Overview, clickable Architecture Blueprint, live HTS Double-Entry Ledger Simulator, Quick API Explorer |
| [`/api/`](https://unitmesh.github.io/api/) | Centralized Unified OpenAPI 3.0.1 & Swagger UI Hub (87 unified paths, 150 schemas + per-service switchers & codegen CLI) |
| [`/identity/`](https://unitmesh.github.io/identity/) | Identity Service (`:8081`) — JWT/JWKS, OAuth2 PKCE, 14 tables, runtime contract & Swagger UI |
| [`/payment/`](https://unitmesh.github.io/payment/) | Payment Service (`:8082`) — HTS (`Hỗ Trợ Số`) virtual units, double-entry ledger, 14 tables, runtime contract & Swagger UI |
| [`/platform/`](https://unitmesh.github.io/platform/) | Platform Service (`:8083`) — Developer projects, Project JWKS, HMAC-SHA256 webhooks, 9 tables & Swagger UI |
| [`/web/`](https://unitmesh.github.io/web/) | Next.js Web Dashboard (`:3000`) — 20 routes across Auth, User Banking, Developer Portal & Admin Console |
| [`/compose/`](https://unitmesh.github.io/compose/) | Docker Compose & Self-Hosting — Quickstart, Sandbox overlay, Nginx routes & compatibility matrix |
| [`/sdks/`](https://unitmesh.github.io/sdks/) | Official OpenAPI-Generated SDKs — `@unitmesh/sdk` (TypeScript) & `io.unitmesh:unitmesh-sdk` (Java 21) |

## Local Preview

No build step is required. Serve the repository root with any static HTTP server:

```bash
python3 -m http.server 8000
# Open http://localhost:8000
```

## Virtual Units Disclaimer

UnitMesh does **not** use real-world fiat currencies. All balances and currencies — including `HTS` (*Hỗ Trợ Số*), `UMC`, `UMX`, `UMP`, `UMT`, and custom user-defined currencies — represent **non-redeemable virtual units only**. They have no real-world monetary value, cannot be redeemed for real money, and do not represent claims against real assets.

## License

Licensed under the [MIT License](https://opensource.org/licenses/MIT).
