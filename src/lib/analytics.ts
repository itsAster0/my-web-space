/**
 * Cloudflare Workers Analytics Engine schema and helpers.
 *
 * Dataset: `my_web_space` (binding `ANALYTICS` in wrangler.jsonc)
 *
 * Columns written per data point:
 *   index1  : normalized pathname (UTF-8 truncated to 96 bytes)
 *   blob1   : event ("pageview" | "error")
 *   blob2   : normalized pathname (max 256 chars)
 *   blob3   : external referrer hostname, without www. ("" for direct/internal)
 *   blob4   : country ISO-3166 alpha-2 from Cloudflare cf.country
 *   blob5   : Cloudflare edge colo from cf.colo
 *   blob6   : device ("desktop" | "mobile" | "tablet" | "bot")
 *   blob7   : browser ("chrome" | "safari" | "firefox" | "edge" | "other")
 *   blob8   : os ("macos" | "windows" | "linux" | "ios" | "android" | "other")
 *   blob9   : utm_source (max 64 chars)
 *   blob10  : daily ephemeral visitor hash (16 hex chars, rotates at UTC midnight, no PII)
 *   blob11  : error message/location for "error" events (max 256 chars)
 *   double1 : 1 (event count weight; query with SUM(_sample_interval * double1))
 *   double2 : viewport width in px (0 if absent)
 *   double3 : viewport height in px (0 if absent)
 */

export type EventKind = "pageview" | "error";
export type DeviceKind = "desktop" | "mobile" | "tablet" | "bot";
export type BrowserKind = "chrome" | "safari" | "firefox" | "edge" | "other";
export type OsKind =
  | "macos"
  | "windows"
  | "linux"
  | "ios"
  | "android"
  | "other";

export type AnalyticsPayload = {
  event: EventKind;
  path: string;
  referrer?: string;
  utmSource?: string;
  error?: string;
  width?: number;
  height?: number;
};

export type AnalyticsInput = AnalyticsPayload & {
  ownHost: string;
  country?: string;
  colo?: string;
  userAgent?: string;
  visitor?: string;
};

export type DataPoint = {
  indexes: [string];
  blobs: string[];
  doubles: number[];
};

const encoder = new TextEncoder();

/** Truncates a string so its UTF-8 encoding never exceeds `maxBytes` (96 for AE indexes). */
export function truncateUtf8(value: string, maxBytes: number): string {
  if (encoder.encode(value).byteLength <= maxBytes) return value;
  let out = "";
  let bytes = 0;
  for (const ch of value) {
    const n = encoder.encode(ch).byteLength;
    if (bytes + n > maxBytes) break;
    out += ch;
    bytes += n;
  }
  return out;
}

/** Normalizes a route pathname: strips query/hash, collapses slashes, drops trailing slash. */
export function normalizePath(raw: string): string {
  const clean = raw.trim().split(/[?#]/, 1)[0];
  if (!clean.startsWith("/")) return "";
  const collapsed = clean.replace(/\/{2,}/g, "/");
  const trimmed =
    collapsed.length > 1 && collapsed.endsWith("/")
      ? collapsed.slice(0, -1)
      : collapsed;
  return trimmed.slice(0, 256);
}

/** Returns the external referrer hostname without `www.`, or "" for direct/same-origin/invalid. */
export function referrerHost(referrer: string, ownHost: string): string {
  if (!referrer || !URL.canParse(referrer)) return "";
  const url = new URL(referrer);
  if (url.protocol !== "http:" && url.protocol !== "https:") return "";
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const self = ownHost.toLowerCase().replace(/^www\./, "");
  if (!host || host === self) return "";
  return host.slice(0, 128);
}

const BOT_RE =
  /bot|crawler|spider|slurp|bingpreview|headlesschrome|lighthouse|facebookexternalhit|twitterbot|whatsapp|telegrambot|discordbot|curl\/|wget\/|python-requests/i;
const TABLET_RE = /ipad|tablet|playbook|silk|android(?!.*mobile)/i;
const MOBILE_RE =
  /mobile|iphone|ipod|android.*mobile|blackberry|opera mini|iemobile/i;

export function parseUserAgent(ua: string): {
  device: DeviceKind;
  browser: BrowserKind;
  os: OsKind;
} {
  const s = ua || "";

  let device: DeviceKind = "desktop";
  if (BOT_RE.test(s)) device = "bot";
  else if (TABLET_RE.test(s)) device = "tablet";
  else if (MOBILE_RE.test(s)) device = "mobile";

  let os: OsKind = "other";
  if (/iphone|ipad|ipod/i.test(s)) os = "ios";
  else if (/android/i.test(s)) os = "android";
  else if (/windows/i.test(s)) os = "windows";
  else if (/mac os x|macintosh/i.test(s)) os = "macos";
  else if (/linux|cros/i.test(s)) os = "linux";

  let browser: BrowserKind = "other";
  if (/edg(?:a|ios)?\//i.test(s)) browser = "edge";
  else if (/firefox|fxios/i.test(s)) browser = "firefox";
  else if (/chrome|crios|chromium/i.test(s)) browser = "chrome";
  else if (/safari/i.test(s) && !/android/i.test(s)) browser = "safari";

  return { device, browser, os };
}

/**
 * Daily rotating visitor identifier: SHA-256 of UTC date + host + IP + UA, truncated to 64 bits.
 * Never stores raw IPs and cannot correlate visitors across days.
 */
export async function dailyVisitorId(
  ip: string,
  ua: string,
  host: string,
  now = new Date(),
): Promise<string> {
  if (!ip) return "";
  const day = now.toISOString().slice(0, 10);
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`${day}|${host.toLowerCase()}|${ip}|${ua}`),
  );
  const bytes = new Uint8Array(digest, 0, 8);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

const clampPx = (v: unknown): number => {
  if (typeof v !== "number" || !Number.isFinite(v) || v <= 0) return 0;
  return Math.min(Math.round(v), 16384);
};

/** Validates and normalizes an untrusted JSON request body from the client beacon. */
export function parsePayload(raw: unknown): AnalyticsPayload | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (o.event !== "pageview" && o.event !== "error") return null;
  if (typeof o.path !== "string") return null;
  const path = normalizePath(o.path);
  if (!path) return null;

  return {
    event: o.event,
    path,
    referrer: typeof o.referrer === "string" ? o.referrer.slice(0, 512) : "",
    utmSource:
      typeof o.utmSource === "string" ? o.utmSource.trim().slice(0, 64) : "",
    error:
      o.event === "error" && typeof o.error === "string"
        ? o.error.replace(/\s+/g, " ").trim().slice(0, 256)
        : "",
    width: clampPx(o.width),
    height: clampPx(o.height),
  };
}

/** Builds a Cloudflare Workers Analytics Engine data point. */
export function buildDataPoint(input: AnalyticsInput): DataPoint {
  const path = normalizePath(input.path) || "/";
  const { device, browser, os } = parseUserAgent(input.userAgent ?? "");
  return {
    indexes: [truncateUtf8(path, 96)],
    blobs: [
      input.event,
      path,
      referrerHost(input.referrer ?? "", input.ownHost),
      (input.country ?? "").slice(0, 8),
      (input.colo ?? "").slice(0, 8),
      device,
      browser,
      os,
      (input.utmSource ?? "").trim().slice(0, 64),
      (input.visitor ?? "").slice(0, 32),
      input.event === "error"
        ? (input.error ?? "").replace(/\s+/g, " ").trim().slice(0, 256)
        : "",
    ],
    doubles: [1, clampPx(input.width), clampPx(input.height)],
  };
}

/** Sends a non-blocking, cookie-free analytics beacon from the browser. */
export function sendBeaconEvent(payload: AnalyticsPayload): void {
  if (typeof fetch !== "function") return;
  fetch("/api/ae", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
    credentials: "omit",
  }).catch(() => {});
}
