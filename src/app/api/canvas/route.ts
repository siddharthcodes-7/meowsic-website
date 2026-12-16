import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export const runtime = "nodejs";

type VisualKind = "ANIMATED_ARTWORK" | "SPOTIFY_CANVAS";

interface CanvasResponse {
  found: boolean;
  kind?: VisualKind;
  videoUrl?: string;
  previewImageUrl?: string | null;
  spotifyTrackId?: string | null;
  source?: string;
}

interface OdesliInfo {
  spotifyTrackId: string | null;
  spotifyTitle: string | null;
  spotifyArtist: string | null;
  appleMusicUrl: string | null;
}

type JsonMap = Record<string, unknown>;

const UPSTREAM_TIMEOUT_MS = 3500;

const BRACKET_NOISE =
  /\s*[(\[](?:from\s+["']?[^)\]]*["']?|official\s*(?:music\s*)?video|official\s*audio|lyric(?:al|s)?(?:\s*video)?|full\s*(?:video|song|audio)|audio|hd|4k|visualizer|remastered|explicit|clean|slowed.*|reverb.*|sped\s*up.*|feat\.?[^)\]]*|ft\.?[^)\]]*|with\s+lyrics)[)\]]/gi;

const TRAILING_NOISE =
  /\s*[-–—]\s*(?:from\s+.*|official\s+.*|lyric.*|full\s+(?:song|video).*|single|audio)$/i;

const ARTIST_ROLE_NOISE = /\b(?:singer|music\s*director|composer|lyricist|official|vevo)\b/gi;

// In-memory Spotify access token cache (persists across warm Vercel invocations)
let cachedSpotifyToken: { token: string; expiresAt: number } | null = null;

function asJsonMap(val: unknown): JsonMap | null {
  return val !== null && typeof val === "object" && !Array.isArray(val) ? (val as JsonMap) : null;
}

function asString(val: unknown): string | null {
  return typeof val === "string" && val.length > 0 ? val : null;
}

function cleanTitle(raw: string): string {
  return raw
    .split("|")[0]
    .replace(BRACKET_NOISE, "")
    .replace(TRAILING_NOISE, "")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanArtist(raw: string): string {
  const parts = raw
    .replace(/ - Topic/gi, "")
    .split(/,|&|\bfeat\.|\bft\.|\bx\b|•/i)
    .map((p) => p.replace(ARTIST_ROLE_NOISE, "").trim())
    .filter(Boolean);
  return parts[0] ?? raw.trim();
}

function buildTitleVariants(rawTitle: string): string[] {
  const variants: string[] = [];
  const add = (s: string) => {
    const t = s.trim();
    if (t.length >= 2 && !variants.some((v) => v.toLowerCase() === t.toLowerCase())) {
      variants.push(t);
    }
  };

  const cleaned = cleanTitle(rawTitle);
  add(cleaned);

  // Split bilingual/dash titles (e.g., "死ぬのがいいわ - Shinunoga E-Wa") and prioritize Latin segments
  const segments = cleaned
    .split(/\s+[-–—/]\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2)
    .sort((a, b) => Number(/[a-zA-Z]/.test(b)) - Number(/[a-zA-Z]/.test(a)));
  segments.forEach(add);

  // Base title before any remaining parenthesis
  const bare = cleaned.split(/[(\[]/)[0].trim();
  add(bare);

  return variants;
}

async function fetchJsonSafe(
  url: string,
  init?: RequestInit,
  timeoutMs = UPSTREAM_TIMEOUT_MS,
): Promise<{ status: number; data: JsonMap | null }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    if (!res.ok) return { status: res.status, data: null };
    const parsed: unknown = await res.json().catch(() => null);
    return { status: res.status, data: asJsonMap(parsed) };
  } catch {
    return { status: 0, data: null };
  } finally {
    clearTimeout(timer);
  }
}

async function resolveViaOdesli(videoId: string, country: string): Promise<OdesliInfo | null> {
  if (!videoId) return null;
  const ytUrl = encodeURIComponent(`https://music.youtube.com/watch?v=${videoId}`);
  const { data } = await fetchJsonSafe(
    `https://api.song.link/v1-alpha.1/links?url=${ytUrl}&userCountry=${encodeURIComponent(country)}`,
    { headers: { "User-Agent": "Meowsic-API/1.0" } },
    UPSTREAM_TIMEOUT_MS,
  );
  const links = asJsonMap(data?.linksByPlatform);
  if (!links) return null;

  const spotifyLink = asJsonMap(links.spotify);
  const spotifyUrl = asString(spotifyLink?.url);
  const trackMatch = spotifyUrl?.match(/track\/([a-zA-Z0-9]{22})/);
  const spotifyTrackId = trackMatch ? trackMatch[1] : null;

  const entityId = asString(spotifyLink?.entityUniqueId);
  const entities = asJsonMap(data?.entitiesByUniqueId);
  const entity = entityId ? asJsonMap(entities?.[entityId]) : null;

  const appleMusicUrl = asString(asJsonMap(links.appleMusic)?.url);

  return {
    spotifyTrackId,
    spotifyTitle: asString(entity?.title),
    spotifyArtist: asString(entity?.artistName),
    appleMusicUrl,
  };
}

// --- Direct Spotify sp_dc Canvas Resolver (exact Track ID + IN/US market search) ---

function generateTotp(secretBytes: Buffer, timestampSec: number): string {
  const counter = Math.floor(timestampSec / 30);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const hmac = crypto.createHmac("sha1", secretBytes).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    (((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff)) %
    1_000_000;
  return code.toString().padStart(6, "0");
}

async function getSpotifyAccessToken(): Promise<string | null> {
  const spDc = process.env.SPOTIFY_SP_DC?.trim();
  if (!spDc) return null;

  if (cachedSpotifyToken && Date.now() < cachedSpotifyToken.expiresAt - 60_000) {
    return cachedSpotifyToken.token;
  }

  // Optional env-configured TOTP secret so rotating secrets can be updated in Vercel without code changes
  const totpSecretHex = process.env.SPOTIFY_TOTP_SECRET_HEX?.trim();
  const totpVer = process.env.SPOTIFY_TOTP_VER?.trim() || "5";

  let tokenUrl = "https://open.spotify.com/get_access_token?reason=transport&productType=web_player";
  if (totpSecretHex) {
    const serverTimeRes = await fetchJsonSafe(
      "https://open.spotify.com/api/server-time",
      undefined,
      UPSTREAM_TIMEOUT_MS,
    );
    const serverTime = Number(serverTimeRes.data?.serverTime);
    const sTime = Number.isFinite(serverTime) && serverTime > 0 ? serverTime : Math.floor(Date.now() / 1000);
    const totp = generateTotp(Buffer.from(totpSecretHex, "hex"), sTime);
    tokenUrl =
      `https://open.spotify.com/get_access_token?reason=init&productType=web-player` +
      `&totp=${totp}&totpServer=${totp}&totpVer=${encodeURIComponent(totpVer)}&sTime=${sTime}&cTime=${Date.now()}`;
  }

  const { data } = await fetchJsonSafe(
    tokenUrl,
    {
      headers: {
        Cookie: `sp_dc=${spDc}`,
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
        Accept: "application/json",
      },
    },
    UPSTREAM_TIMEOUT_MS,
  );

  const accessToken = asString(data?.accessToken);
  if (accessToken) {
    const exp = Number(data?.accessTokenExpirationTimestampMs);
    cachedSpotifyToken = {
      token: accessToken,
      expiresAt: Number.isFinite(exp) && exp > 0 ? exp : Date.now() + 30 * 60_000,
    };
    return cachedSpotifyToken.token;
  }
  return null;
}

async function searchSpotifyTrackId(
  token: string,
  title: string,
  artist: string,
  market: string,
): Promise<string | null> {
  const extractFirstId = (payload: JsonMap | null): string | null => {
    const tracks = asJsonMap(payload?.tracks);
    const items = Array.isArray(tracks?.items) ? tracks.items : [];
    const first = asJsonMap(items[0]);
    return asString(first?.id);
  };

  const q = encodeURIComponent(`track:${title} artist:${artist}`);
  const exactUrl = `https://api.spotify.com/v1/search?q=${q}&type=track&market=${encodeURIComponent(market)}&limit=5`;
  const broadQ = encodeURIComponent(`${title} ${artist}`);
  const broadUrl = `https://api.spotify.com/v1/search?q=${broadQ}&type=track&market=${encodeURIComponent(market)}&limit=5`;
  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  const [exact, broad] = await Promise.all([
    fetchJsonSafe(exactUrl, authHeaders, UPSTREAM_TIMEOUT_MS),
    fetchJsonSafe(broadUrl, authHeaders, UPSTREAM_TIMEOUT_MS),
  ]);

  return extractFirstId(exact.data) ?? extractFirstId(broad.data);
}

function encodeCanvasRequestProtobuf(trackUri: string): Uint8Array {
  // EntityCanvazRequest { repeated Entity entities = 1 { string entity_uri = 1; } }
  const uriBytes = Buffer.from(trackUri, "utf8");
  const entityMsg = Buffer.concat([Buffer.from([0x0a, uriBytes.length]), uriBytes]);
  return Buffer.concat([Buffer.from([0x0a, entityMsg.length]), entityMsg]);
}

async function fetchDirectSpotifyCanvasByTrackId(token: string, trackId: string): Promise<string | null> {
  const body = encodeCanvasRequestProtobuf(`spotify:track:${trackId}`);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const res = await fetch("https://spclient.wg.spotify.com/canvaz-cache/v0/canvases", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/x-protobuf",
        Accept: "application/x-protobuf",
        "User-Agent": "Spotify/8.9.0 Android/34",
      },
      body: Buffer.from(body),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const raw = Buffer.from(await res.arrayBuffer()).toString("utf8");
    const match = raw.match(/https:\/\/canvaz\.scdn\.co\/[^\x00-\x20"']+\.mp4/);
    return match ? match[0] : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// --- Parallel Boidu Providers ---

function pickAnimatedArtworkPayload(
  data: JsonMap | null,
): { videoUrl: string; previewImageUrl: string | null } | null {
  if (!data) return null;
  const candidate =
    asString(data.videoUrl) ||
    asString(data.animated) ||
    asString(data.videoUrlVertical) ||
    asString(data.animatedVertical);
  if (candidate && candidate.startsWith("https://")) {
    const preview = asString(data.static);
    return {
      videoUrl: candidate,
      previewImageUrl: preview && preview.startsWith("https://") ? preview : null,
    };
  }
  return null;
}

async function fetchBoiduAnimatedArtwork(
  appleMusicUrl: string | null,
  variants: string[],
  artist: string,
): Promise<{ videoUrl: string; previewImageUrl: string | null } | null> {
  const headers = { headers: { "User-Agent": "Meowsic-API/1.0" } };
  const topVariants = variants.slice(0, 2);

  const requests: Promise<{ videoUrl: string; previewImageUrl: string | null } | null>[] = [];
  if (appleMusicUrl && appleMusicUrl.startsWith("https://")) {
    requests.push(
      fetchJsonSafe(
        `https://artwork.boidu.dev/?url=${encodeURIComponent(appleMusicUrl)}`,
        headers,
        UPSTREAM_TIMEOUT_MS,
      ).then((r) => pickAnimatedArtworkPayload(r.data)),
    );
  }

  for (const title of topVariants) {
    requests.push(
      fetchJsonSafe(
        `https://artwork.boidu.dev/?s=${encodeURIComponent(title)}&a=${encodeURIComponent(artist)}`,
        headers,
        UPSTREAM_TIMEOUT_MS,
      ).then((r) => pickAnimatedArtworkPayload(r.data)),
    );
  }

  if (requests.length === 0) return null;
  const results = await Promise.all(requests);
  return results.find((item) => item !== null) ?? null;
}

async function fetchBoiduCanvas(variants: string[], artist: string): Promise<string | null> {
  const topVariants = variants.slice(0, 2);
  if (topVariants.length === 0) return null;

  const headers = { headers: { "User-Agent": "Meowsic-API/1.0" } };
  const results = await Promise.all(
    topVariants.map(async (title) => {
      const { data } = await fetchJsonSafe(
        `https://artwork.boidu.dev/canvas?s=${encodeURIComponent(title)}&a=${encodeURIComponent(artist)}`,
        headers,
        UPSTREAM_TIMEOUT_MS,
      );
      const videoUrl = asString(data?.videoUrl);
      return videoUrl && videoUrl.startsWith("https://") ? videoUrl : null;
    }),
  );

  return results.find((url) => url !== null) ?? null;
}

async function resolveSpotifyCanvas(
  fastCanvasUrl: string | null,
  fastQueryKey: string | null,
  odesli: OdesliInfo | null,
  variants: string[],
  artist: string,
  country: string,
): Promise<{ videoUrl: string; trackId: string | null; source: string } | null> {
  let resolvedTrackId = odesli?.spotifyTrackId ?? null;

  if (fastCanvasUrl) {
    return {
      videoUrl: fastCanvasUrl,
      trackId: resolvedTrackId,
      source: "spotify_canvas_fallback",
    };
  }

  const remainingVariants = variants
    .slice(0, 2)
    .filter((v) => `${v.toLowerCase()}|${artist.toLowerCase()}` !== fastQueryKey);

  const token = await getSpotifyAccessToken();
  const [directCanvasUrl, boiduFallbackUrl] = await Promise.all([
    (async () => {
      if (!token) return null;
      if (!resolvedTrackId && variants.length > 0) {
        resolvedTrackId =
          (await searchSpotifyTrackId(token, variants[0], artist, country)) ||
          (country !== "US" ? await searchSpotifyTrackId(token, variants[0], artist, "US") : null);
      }
      return resolvedTrackId ? fetchDirectSpotifyCanvasByTrackId(token, resolvedTrackId) : null;
    })(),
    remainingVariants.length > 0 ? fetchBoiduCanvas(remainingVariants, artist) : Promise.resolve(null),
  ]);

  const finalUrl = directCanvasUrl || boiduFallbackUrl;
  if (!finalUrl) return null;

  return {
    videoUrl: finalUrl,
    trackId: resolvedTrackId,
    source: directCanvasUrl ? "spotify_direct" : "spotify_canvas_fallback",
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get("videoId")?.trim() ?? "";
  const rawTitle = searchParams.get("title")?.trim() ?? "";
  const rawArtist = searchParams.get("artist")?.trim() ?? "";
  const mode = (searchParams.get("mode")?.trim() || "both").toLowerCase();
  const country = (searchParams.get("country")?.trim() || "IN").toUpperCase();

  if (!rawTitle && !videoId) {
    return NextResponse.json({ found: false }, { status: 400 });
  }

  const fastCleanTitle = cleanTitle(rawTitle);
  const fastCleanArtist = cleanArtist(rawArtist);
  const fastQueryKey =
    mode !== "artwork" && fastCleanTitle.length > 0
      ? `${fastCleanTitle.toLowerCase()}|${fastCleanArtist.toLowerCase()}`
      : null;

  // Start Odesli resolution and fast-path Canvas lookup in parallel
  const [odesli, fastCanvasUrl] = await Promise.all([
    videoId ? resolveViaOdesli(videoId, country) : Promise.resolve(null),
    mode !== "artwork" && fastCleanTitle.length > 0
      ? fetchBoiduCanvas([fastCleanTitle], fastCleanArtist)
      : Promise.resolve(null),
  ]);

  // Fast return when only Canvas was requested and fast-path already hit
  if (mode === "canvas" && fastCanvasUrl) {
    const payload: CanvasResponse = {
      found: true,
      kind: "SPOTIFY_CANVAS",
      videoUrl: fastCanvasUrl,
      spotifyTrackId: odesli?.spotifyTrackId ?? null,
      source: "spotify_canvas_fallback",
    };
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  }

  const artist = cleanArtist(odesli?.spotifyArtist || rawArtist);
  const variants = [
    ...(odesli?.spotifyTitle ? [odesli.spotifyTitle] : []),
    ...buildTitleVariants(rawTitle),
  ].filter((v, i, arr) => v && arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === i);

  // Run Animated Artwork and Spotify Canvas checks in parallel when mode === "both"
  const [artworkHit, canvasHit] = await Promise.all([
    mode === "artwork" || mode === "both"
      ? fetchBoiduAnimatedArtwork(odesli?.appleMusicUrl ?? null, variants, artist)
      : Promise.resolve(null),
    mode === "canvas" || mode === "both"
      ? resolveSpotifyCanvas(fastCanvasUrl, fastQueryKey, odesli, variants, artist, country)
      : Promise.resolve(null),
  ]);

  if (artworkHit) {
    const payload: CanvasResponse = {
      found: true,
      kind: "ANIMATED_ARTWORK",
      videoUrl: artworkHit.videoUrl,
      previewImageUrl: artworkHit.previewImageUrl,
      spotifyTrackId: odesli?.spotifyTrackId ?? null,
      source: "apple_music",
    };
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  }

  if (canvasHit) {
    const payload: CanvasResponse = {
      found: true,
      kind: "SPOTIFY_CANVAS",
      videoUrl: canvasHit.videoUrl,
      spotifyTrackId: canvasHit.trackId,
      source: canvasHit.source,
    };
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  }

  return NextResponse.json(
    { found: false, spotifyTrackId: odesli?.spotifyTrackId ?? null } satisfies CanvasResponse,
    { headers: { "Cache-Control": "no-store" } },
  );
}
