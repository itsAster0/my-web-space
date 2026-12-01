import { buildDataPoint, dailyVisitorId, parsePayload } from "$lib/analytics";
import type { RequestHandler } from "./$types";

export const prerender = false;

const MAX_BODY_BYTES = 2048;

export const POST: RequestHandler = async ({ request, platform, url }) => {
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) {
    return new Response(null, { status: 403 });
  }
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return new Response(null, { status: 403 });
  }

  const length = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(length) && length > MAX_BODY_BYTES) {
    return new Response(null, { status: 413 });
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) {
      return new Response(null, { status: 413 });
    }
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }

  const payload = parsePayload(body);
  if (!payload) {
    return new Response(null, { status: 400 });
  }

  const dataset = platform?.env?.ANALYTICS;
  if (dataset) {
    const ua = request.headers.get("user-agent") ?? "";
    const ip = request.headers.get("cf-connecting-ip") ?? "";
    const cf = platform?.cf;
    const country = typeof cf?.country === "string" ? cf.country : "";
    const colo = typeof cf?.colo === "string" ? cf.colo : "";

    try {
      const visitor = await dailyVisitorId(ip, ua, url.hostname);
      dataset.writeDataPoint(
        buildDataPoint({
          ...payload,
          ownHost: url.hostname,
          country,
          colo,
          userAgent: ua,
          visitor,
        }),
      );
    } catch (e) {
      console.error("analytics write:", e);
    }
  }

  return new Response(null, {
    status: 204,
    headers: { "cache-control": "no-store" },
  });
};
