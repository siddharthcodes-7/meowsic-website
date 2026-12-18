import test from "node:test";
import assert from "node:assert/strict";
import {
  SECURITY_HEADERS,
  buildCspHeader,
  createRateLimiter,
  getClientIp,
  isPrivateOrReservedHostname,
  isSafeHttpsUrl,
  isValidCountryCode,
  isValidSpotifyTrackId,
  isValidYouTubeId,
  sanitizeApkDownloadUrl,
  sanitizeTextParam,
} from "../src/lib/security.ts";

test("CSP and baseline security headers meet OWASP requirements", () => {
  const csp = buildCspHeader();
  assert.ok(csp.includes("default-src 'self'"));
  assert.ok(csp.includes("object-src 'none'"));
  assert.ok(csp.includes("frame-ancestors 'none'"));
  assert.ok(!csp.includes("'unsafe-eval'"));

  const headerMap = new Map(SECURITY_HEADERS.map((h) => [h.key, h.value]));
  assert.equal(headerMap.get("X-Frame-Options"), "DENY");
  assert.equal(headerMap.get("X-Content-Type-Options"), "nosniff");
  assert.equal(headerMap.get("Cross-Origin-Opener-Policy"), "same-origin");
  assert.ok((headerMap.get("Strict-Transport-Security") ?? "").includes("max-age=63072000"));
});

test("isSafeHttpsUrl blocks SSRF, credentials, non-HTTPS, and internal hosts", () => {
  const unsafeUrls = [
    "http://example.com/a.mp4",
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "https://127.0.0.1/secret",
    "https://169.254.169.254/latest/meta-data/",
    "https://10.0.0.5/internal",
    "https://2130706433/secret",
    "https://0x7f000001/secret",
    "https://[::1]/secret",
    "https://[::ffff:127.0.0.1]/secret",
    "https://localhost/admin",
    "https://service.internal/token",
    "https://nas.local/media",
    "https://github.com@evil.com/Meowsic.apk",
    "https://canvaz.scdn.co:8443/video.mp4",
    "https://canvaz.scdn.co/video.mp4\nInjected: 1",
    "https://evil.com/video.mp4",
  ];

  for (const url of unsafeUrls) {
    assert.equal(
      isSafeHttpsUrl(url, { allowedHosts: ["canvaz.scdn.co", "music.apple.com"] }),
      false,
      `Expected unsafe URL rejected: ${url}`,
    );
  }

  assert.equal(isPrivateOrReservedHostname("canvaz.scdn.co"), false);
  assert.equal(
    isSafeHttpsUrl("https://canvaz.scdn.co/mp4/abc.mp4", { allowedHosts: ["canvaz.scdn.co"] }),
    true,
  );
  assert.equal(
    isSafeHttpsUrl("https://is1-ssl.mzstatic.com/image/thumb/cover.webp"),
    true,
  );
});

test("sanitizeApkDownloadUrl strictly allowlists Meowsic releases and clean local APKs", () => {
  const fallback = "https://github.com/siddharthcodes-7/meowsic/releases/latest/download/Meowsic-release.apk";

  assert.deepEqual(sanitizeApkDownloadUrl(fallback, fallback), {
    href: fallback,
    isLocalApk: false,
  });
  assert.deepEqual(sanitizeApkDownloadUrl("/Meowsic-release.apk", fallback), {
    href: "/Meowsic-release.apk",
    isLocalApk: true,
  });

  const rejected = [
    "javascript:alert(document.domain)",
    "https://github.com/attacker/meowsic/releases/download/v1/bad.apk",
    "https://evil.com/Meowsic-release.apk",
    "//evil.com/Meowsic-release.apk",
    "/nested/path/Meowsic.apk",
    "/../Meowsic.apk",
    "https://github.com/YOUR_USERNAME/meowsic/releases/latest/download/Meowsic-release.apk",
  ];

  for (const candidate of rejected) {
    assert.deepEqual(sanitizeApkDownloadUrl(candidate, fallback), {
      href: fallback,
      isLocalApk: false,
    });
  }
});

test("sanitizeTextParam strips control chars and truncates safely", () => {
  assert.equal(sanitizeTextParam("  Hello\r\n\x00  World  ", 20), "Hello World");
  assert.equal(sanitizeTextParam("a".repeat(200), 40).length, 40);
  assert.equal(sanitizeTextParam(null, 40), "");
});

test("ID and country validators reject malformed inputs", () => {
  assert.equal(isValidYouTubeId("dQw4w9WgXcQ"), true);
  assert.equal(isValidYouTubeId("dQw4w9WgXcQ&evil=1"), false);
  assert.equal(isValidSpotifyTrackId("4cOdK2wGLETKBW3PvgPWqT"), true);
  assert.equal(isValidSpotifyTrackId("../tracks"), false);
  assert.equal(isValidCountryCode("IN"), true);
  assert.equal(isValidCountryCode("in"), false);
  assert.equal(isValidCountryCode("IN&x=1"), false);
});

test("createRateLimiter enforces per-IP quota, resets after window, and bounds memory", () => {
  const limit = createRateLimiter({ windowMs: 1000, maxRequests: 2, maxEntries: 2 });

  assert.equal(limit("1.2.3.4", 100).allowed, true);
  assert.equal(limit("1.2.3.4", 200).allowed, true);
  const blocked = limit("1.2.3.4", 300);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);

  // Window reset
  assert.equal(limit("1.2.3.4", 1101).allowed, true);

  // Evicts oldest when exceeding maxEntries=2
  assert.equal(limit("5.6.7.8", 1150).allowed, true);
  assert.equal(limit("9.10.11.12", 1160).allowed, true);
});

test("getClientIp prioritizes x-vercel-forwarded-for and strips unsafe chars", () => {
  const headers = new Headers({
    "x-vercel-forwarded-for": "203.0.113.5, 10.0.0.1",
    "x-forwarded-for": "198.51.100.99",
  });
  assert.equal(getClientIp(headers), "203.0.113.5");
  assert.equal(getClientIp(new Headers()), "anonymous");
});
