# Security Hardening Code Review

Date: 2026-12-18
Scope: OWASP Top 10 / OWASP API Security Top 10 / OWASP ASVS / SCA hardening applied from `secure-agent-playbook-main.zip` to `C:\Users\surya\Pictures\meowsic website`.

## Severity Summary

### Blocker
- None.

### Major
- None in runtime application code. Note that `npm audit` retains a build-time advisory on `postcss <=8.5.22` bundled transitively under `next@15.5.31` (`node_modules/next/node_modules/postcss`, 1 moderate / 1 high) whose only npm resolution is `npm audit fix --force` -> breaking major `next@16.5.3`. Residual runtime risk is low because PostCSS compiles only trusted local stylesheets during `next build`.

### Minor
1. **Per-instance serverless rate limiter**: `canvasRateLimiter` in `src/app/api/canvas/route.ts` uses a bounded in-memory `Map` (`maxEntries: 2000`, `60` req/min/IP) via `createRateLimiter` in `src/lib/security.ts`. This mitigates single-instance bursts and memory exhaustion, but does not enforce global cross-region quotas under distributed traffic (upgrade to Vercel Firewall / Upstash Redis if needed).
2. **Upstream network paths & redirect blocking**: Live calls from `/api/canvas` to `api.song.link`, `open.spotify.com`, `api.spotify.com`, `spclient.wg.spotify.com`, and `artwork.boidu.dev` were not tested against external hosts during local offline verification. `fetchJsonSafe` sets `redirect: "error"` to block redirect-based SSRF, assuming none of those fixed HTTPS endpoints rely on HTTP 3xx redirects.
3. **Vercel authentication**: `vercel-plugin` has no signed-in Vercel account and local `npx vercel whoami` returned `Logged out`, so direct Vercel CLI/plugin deployment could not be executed in this session.

### Nit
1. `node --test tests/security.test.mjs` prints `[MODULE_TYPELESS_PACKAGE_JSON]` because `package.json` omits `"type": "module"`, left untouched to avoid altering Next.js/tooling module resolution.
2. `HomeClient.tsx` invokes `location.assign(href)` inside the changelog dialog; safe today because `resolveDownloadTarget` delegates to `sanitizeApkDownloadUrl`, and future changes must preserve that gate.

## Verification Checks Reviewed
- `npm audit fix` resolved critical `cross-spawn` (7.0.6 -> 7.1.2), `minimatch` (11.0.9 -> 11.0.18), and updated `next` (15.5.29 -> 15.5.31).
- `node --test tests/security.test.mjs`: 7/7 passed.
- `npx tsc --noEmit`: passed (exit 0).
- `npm run lint`: passed with zero ESLint warnings or errors (exit 0).
- `npm run build`: passed cleanly (`next@15.5.31`, exit 0).
- Ephemeral `npx next start` HTTP check: verified `200`, zero `x-powered-by`, single security header set (`Content-Security-Policy` without `'unsafe-eval'`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`) across `/`, `/support`, `/version.json`, `400` validation errors on `/api/canvas`, and `429` + `Retry-After` after 60 requests.
