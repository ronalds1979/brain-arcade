## 2026-12-15 - Unrate-Limited AI Endpoint, Cross-Origin Abuse & Error Leakage
**Vulnerability:** `POST /api/ai/generate-questions` (`src/app/api/ai/generate-questions/route.ts`) lacked rate limiting and same-origin/Fetch-Metadata checks, returned raw `err.message` strings on HTTP 500, and exposed the `GEMINI_API_KEY` env var name on HTTP 503.
**Learning:** Server-side AI generation routes backed by a paid `GEMINI_API_KEY` are vulnerable to cross-site quota exhaustion and internal SDK error disclosure if they omit per-client rate limits, `Origin`/`Sec-Fetch-Site` enforcement, and generic error responses.
**Prevention:** Enforce same-origin/Fetch-Metadata checks, bounded per-IP rate limiting, `Cache-Control: private, no-store`, and generic client error messages across all Next.js API routes that invoke external paid services.

## 2026-12-16 - Missing HTTP Security Headers and X-Powered-By Disclosure
**Vulnerability:** `next.config.ts` did not disable `X-Powered-By` or emit baseline HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`).
**Learning:** Without app-wide response headers in `next.config.ts`, auth callback/reset flows and live game pages are exposed to clickjacking, MIME-type sniffing, and referrer URL leakage.
**Prevention:** Set `poweredByHeader: false` and configure `headers()` for `/:path*` in `next.config.ts` with `nosniff`, `DENY`, `strict-origin-when-cross-origin`, `Permissions-Policy`, and HSTS.
