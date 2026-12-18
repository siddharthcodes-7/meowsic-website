/**
 * Shared OWASP ASVS / Top 10 / API Security helpers used by Next.js config,
 * serverless routes, and client components. Keep runtime-agnostic (no node:* imports).
 */

export interface SecurityHeaderEntry {
  key: string;
  value: string;
}

/**
 * Builds the Content-Security-Policy header.
 * Note: Next.js static prerendered pages inject inline hydration scripts and
 * GlassStyles/Framer Motion use inline styles, while dom-snapshot converts DOM
 * nodes to SVG data URLs. 'unsafe-eval' stays omitted across all directives.
 */
export function buildCspHeader(): string {
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

export const SECURITY_HEADERS: SecurityHeaderEntry[] = [
  { key: "Content-Security-Policy", value: buildCspHeader() },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

const CONTROL_AND_BIDI_CHARS = /[\u0000-\u001F\u007F]/g;

/**
 * Strips ASCII control characters, collapses whitespace, and caps string length
 * before forwarding text parameters or building UPI/display strings.
 */
export function sanitizeTextParam(raw: unknown, maxLength = 160): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(CONTROL_AND_BIDI_CHARS, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Rejects loopback, private, link-local, metadata, single-label, and raw IP
 * hostnames to block SSRF via DNS-less numeric/IPv4-mapped/IPv6 bypasses.
 */
export function isPrivateOrReservedHostname(hostname: string): boolean {
  const host = hostname.trim().replace(/^\[|\]$/g, "").replace(/\.+$/, "").toLowerCase();
  if (!host) return true;

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localdomain")
  ) {
    return true;
  }

  // Raw IPv6 literals or IPv4-mapped IPv6
  if (host.includes(":")) return true;

  // Numeric/hex/octal/dotted IPv4 literals — external media & release hosts always use DNS names
  if (/^\d+$/.test(host) || /^0x[0-9a-f]+$/.test(host)) return true;
  if (/^\d+(?:\.\d+){1,3}$/.test(host)) return true;

  // Require at least one dot for a public domain name
  if (!host.includes(".")) return true;

  return false;
}

export interface SafeHttpsUrlOptions {
  allowedHosts?: readonly string[];
  maxLength?: number;
}

/**
 * Validates that a value is a clean HTTPS URL without embedded credentials,
 * non-443 ports, control characters, or internal/IP hosts.
 */
export function isSafeHttpsUrl(
  raw: unknown,
  options: SafeHttpsUrlOptions = {}
): raw is string {
  const maxLength = options.maxLength ?? 1024;
  if (typeof raw !== "string") return false;
  if (raw.length === 0 || raw.length > maxLength) return false;
  if (/[\u0000-\u001F\u007F\s]/.test(raw)) return false;

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return false;
  }

  if (parsed.protocol !== "https:") return false;
  if (parsed.username !== "" || parsed.password !== "") return false;
  if (parsed.port !== "" && parsed.port !== "443") return false;

  const host = parsed.hostname.toLowerCase();
  if (isPrivateOrReservedHostname(host)) return false;

  if (options.allowedHosts && options.allowedHosts.length > 0) {
    const matched = options.allowedHosts.some((allowed) => {
      const normalized = allowed.toLowerCase();
      return host === normalized || host.endsWith("." + normalized);
    });
    if (!matched) return false;
  }

  return true;
}

const ALLOWED_APK_PATH_PREFIX = "/siddharthcodes-7/meowsic/";
const LOCAL_APK_PATH_RE = /^\/[a-zA-Z0-9._-]+\.apk$/;

/**
 * Strictly allowlists APK download targets so tampered metadata cannot inject
 * javascript:/data:/arbitrary-origin URLs into download links or location.assign().
 */
export function sanitizeApkDownloadUrl(
  raw: unknown,
  fallback: string
): { href: string; isLocalApk: boolean } {
  if (typeof raw !== "string" || !raw || raw.includes("YOUR_USERNAME")) {
    return { href: fallback, isLocalApk: false };
  }

  const candidate = raw.trim();
  if (LOCAL_APK_PATH_RE.test(candidate) && !candidate.includes("..")) {
    return { href: candidate, isLocalApk: true };
  }

  if (
    isSafeHttpsUrl(candidate, {
      allowedHosts: ["github.com", "objects.githubusercontent.com"],
      maxLength: 512,
    })
  ) {
    const parsed = new URL(candidate);
    if (
      parsed.hostname.toLowerCase() === "github.com" &&
      !parsed.pathname.startsWith(ALLOWED_APK_PATH_PREFIX)
    ) {
      return { href: fallback, isLocalApk: false };
    }
    return { href: candidate, isLocalApk: false };
  }

  return { href: fallback, isLocalApk: false };
}

export function isValidYouTubeId(id: string): boolean {
  return /^[A-Za-z0-9_-]{11}$/.test(id);
}

export function isValidSpotifyTrackId(id: string): boolean {
  return /^[A-Za-z0-9]{22}$/.test(id);
}

export function isValidCountryCode(code: string): boolean {
  return /^[A-Z]{2}$/.test(code);
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  maxEntries?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Creates a bounded-memory fixed-window per-key rate limiter (OWASP API4).
 * shortcut: in-memory per serverless instance; replace with Upstash/Vercel Firewall
 * if strict cross-region global quotas are required under sustained abuse.
 */
export function createRateLimiter(config: RateLimitConfig) {
  const maxEntries = config.maxEntries ?? 2000;
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return function check(key: string, now = Date.now()): RateLimitResult {
    const existing = buckets.get(key);
    if (existing && now >= existing.resetAt) {
      buckets.delete(key);
    }

    const active = buckets.get(key);
    if (!active) {
      // Evict expired entries first, then oldest entry if full, capping memory growth
      if (buckets.size >= maxEntries) {
        for (const [entryKey, entryVal] of buckets) {
          if (now >= entryVal.resetAt) buckets.delete(entryKey);
        }
        if (buckets.size >= maxEntries) {
          const oldestKey = buckets.keys().next().value;
          if (oldestKey !== undefined) buckets.delete(oldestKey);
        }
      }
      buckets.set(key, { count: 1, resetAt: now + config.windowMs });
      return {
        allowed: true,
        remaining: Math.max(0, config.maxRequests - 1),
        retryAfterSeconds: Math.ceil(config.windowMs / 1000),
      };
    }

    if (active.count >= config.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((active.resetAt - now) / 1000)),
      };
    }

    active.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, config.maxRequests - active.count),
      retryAfterSeconds: Math.max(1, Math.ceil((active.resetAt - now) / 1000)),
    };
  };
}

/**
 * Extracts a bounded client IP key preferring Vercel's edge-populated headers.
 */
export function getClientIp(headers: Headers): string {
  const raw =
    headers.get("x-vercel-forwarded-for") ??
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for") ??
    "";
  const first = raw.split(",")[0]?.trim() ?? "";
  if (!first) return "anonymous";
  return first.replace(/[^a-fA-F0-9.:_-]/g, "").slice(0, 64) || "anonymous";
}
