# SOP Enterprises — Hardened iPhone & Samsung Storefront (Render Ready)

## Included Security Hardening
- **Zero npm dependencies**: Built on native Node.js (`>=18`) to eliminate third-party supply-chain risk.
- **Strict HTTP Security Headers**: `Content-Security-Policy` (no `unsafe-inline` for scripts or styles), `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, and `Cross-Origin-Resource-Policy`.
- **Server Protections**: GET/HEAD method allowlist, strict path-traversal & dotfile blocking, sliding-window IP rate limiter (120 req/min), Slowloris timeouts, and `/healthz` health check.
- **Client Protections**: Zero `innerHTML` (eliminating DOM XSS), `Object.freeze` catalog/config, strict input sanitization, locked WhatsApp checkout links (`+233 553 024 113`), honeypot field, and submission cooldown.

## Deploy Free on Render (3 Steps)
1. Unzip this folder and push its contents to a new GitHub repository.
2. Go to [Render](https://dashboard.render.com/), click **New + -> Blueprint**, and connect your GitHub repository.
3. Render automatically reads `render.yaml`, deploys the free Node.js service with HTTPS/TLS, and serves your site live.
