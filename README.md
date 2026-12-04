# UnitMesh Documentation Portal (`unitmesh.github.io`)

Official website and interactive developer documentation portal for **UnitMesh** — Global Virtual Banking & Open Payment Infrastructure, published at **[https://unitmesh.github.io](https://unitmesh.github.io)**.

## Features

- **Zero-Build Static Architecture**: Plain HTML5, CSS3, and ES2022 JavaScript served directly from the `main` branch via GitHub Pages (`.nojekyll` enabled).
- **Interactive Service Architecture Map**: Clickable SVG diagram detailing Identity (`:8081`), Payment (`:8082`), Platform (`:8083`), and Web (`:3000`) boundaries, isolated MySQL 8 schemas, Redis, RS256 JWKS trust links, and Transactional Outbox webhook flows.
- **Live Double-Entry Ledger Simulator**: Client-side fixed-point (`BigInt`) accounting simulator demonstrating `MINT`, `TRANSFER`, 4-leg `FX_POSITION` `CURRENCY_CONVERSION`, `BURN`, `SELECT ... FOR UPDATE` deterministic locking, and live `Σ DEBIT == Σ CREDIT` invariant checks.
- **Interactive API Reference Explorer**: Searchable and filterable REST endpoint catalog across Identity, Payment, and Platform services with `Idempotency-Key` indicators, auth badges, and expandable JSON request/response envelopes.
- **SDK & Webhook Verification Hub**: Copy-ready snippets for cURL, `@unitmesh/sdk` (TypeScript), `io.unitmesh:unitmesh-sdk` (Java 21), and HMAC-SHA256 webhook verification over `timestamp.eventId.rawBody`.
- **Self-Hosting Guide**: Docker Compose quickstart, reverse proxy routes, OCI image compatibility matrix, and runtime contract overview.
- **Light & Dark Themes**: Accessible high-contrast fintech color system with persisted theme preference.

## Local Preview

No build step is required. Serve the repository root with any static HTTP server:

```bash
python3 -m http.server 8000
# Open http://localhost:8000
```

## Disclaimer

All UnitMesh balances and currencies represent **virtual units only**. They have no real-world monetary value, cannot be redeemed for real money, and do not represent claims against real assets.

## License

Licensed under the [MIT License](https://opensource.org/licenses/MIT).
