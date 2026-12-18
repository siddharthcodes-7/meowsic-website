# Security Hardening Finish Summary

Date: 2026-12-18
Workspace: `C:\Users\surya\Pictures\meowsic website`

## Changes Implemented
- `src/lib/security.ts`: Added shared OWASP ASVS / API Security helpers:
  - `buildCspHeader()` & `SECURITY_HEADERS` (CSP without `'unsafe-eval'`, HSTS preload, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP, CORP, `X-DNS-Prefetch-Control: off`).
  - `isPrivateOrReservedHostname()` & `isSafeHttpsUrl()` (blocks `http:`, `javascript:`, `data:`, userinfo credentials, non-443 ports, IPv4/IPv6/numeric/hex literals, `.local`/`.internal`).
  - `sanitizeApkDownloadUrl()` (allowlists `https://github.com/siddharthcodes-7/meowsic/...` and clean single-segment `/...apk` paths).
  - `sanitizeTextParam()`, `isValidYouTubeId()`, `isValidSpotifyTrackId()`, `isValidCountryCode()`.
  - `createRateLimiter()` (bounded-memory fixed-window limiter) & `getClientIp()`.
- `next.config.ts`: Disabled `poweredByHeader` and applied `SECURITY_HEADERS` across `/:path*`.
- `src/app/api/canvas/route.ts`: Enforced per-IP rate limiting (`429` + `Retry-After`), strict query parameter validation (`400`, `Cache-Control: no-store`), `redirect: "error"`, `readBodyLimited` response caps (`512KB` JSON / `128KB` protobuf), `SPOTIFY_TOTP_SECRET_HEX` / `SPOTIFY_TOTP_VER` / `sp_dc` header injection validation, `trackId` format validation prior to protobuf encoding, and `isSafeHttpsUrl` validation on upstream Apple Music, animated artwork, and Spotify Canvas URLs.
- `src/lib/version.ts`: Enforced `sanitizeApkDownloadUrl` in `resolveDownloadTarget` and sanitized `/version.json` fields in `useVersionInfo`.
- `src/components/UpiCheckoutCard.tsx`, `src/components/PhonePreview.tsx`, `src/components/Stage.tsx`, `src/components/HomeClient.tsx`: Enforced `isSafeHttpsUrl` on `internationalSupportUrl`, sanitized UPI note control characters, capped numeric/search input lengths, and added `rel="noopener noreferrer"` on external anchors.
- `tests/security.test.mjs`: Added 7 Node test cases covering CSP/security headers, SSRF URL blocking, APK URL allowlisting, control-char sanitization, ID/country validators, rate limiting/memory eviction, and client IP extraction.
- `package-lock.json`: Upgraded `cross-spawn` (critical fix), `minimatch`, and `next` (`15.5.29` -> `15.5.31`) via `npm audit fix`.

## Verification Ledger
- `node --test tests/security.test.mjs`: 7 passed, 0 failed, exit `0`.
- `npx tsc --noEmit`: exit `0`.
- `npm run lint`: 0 warnings/errors, exit `0`.
- `npm run build`: exit `0`.
- Live HTTP test (`npx next start -H 127.0.0.1 -p <port>`): verified security headers on `/`, `/support`, `/version.json`, `400` validation on `/api/canvas`, and `429` throttling after 60 requests.

## Follow-up for Vercel
- Authenticate Vercel (`vercel-plugin`) or confirm Git-connected Vercel auto-deployment for `siddharthcodes-7/meowsic-website` (`main`) and run an end-to-end live check against `/api/canvas` with valid environment variables (`SPOTIFY_SP_DC`, optional `SPOTIFY_TOTP_SECRET_HEX`).
