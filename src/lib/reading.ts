/** The public Raindrop collection behind /reading. */
export const FEED = "https://aster0.raindrop.page/reading-77789485/feed";

export type Bookmark = {
  title: string;
  href: string;
  host: string;
  /** ISO date, e.g. 2026-12-01. */
  date: string;
  tags: string[];
};

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) =>
      String.fromCodePoint(parseInt(h, 16)),
    )
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();

const tag = (xml: string, name: string) =>
  [
    ...xml.matchAll(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "g")),
  ].map((m) => decode(m[1]));

/** Items of a Raindrop RSS feed, newest first. Raindrop's feed is flat RSS 2.0, so regexes are enough. */
export function parseFeed(xml: string): Bookmark[] {
  return tag(xml, "item")
    .map((item) => {
      const href = tag(item, "link")[0] ?? "";
      const when = new Date(tag(item, "pubDate")[0] ?? "");
      return {
        title: tag(item, "title")[0] || href,
        href,
        host: URL.canParse(href)
          ? new URL(href).hostname.replace(/^www\./, "")
          : "",
        date: isNaN(+when) ? "" : when.toISOString().slice(0, 10),
        tags: tag(item, "category"),
      };
    })
    .filter((b) => /^https?:/.test(b.href))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Bookmarks tagged this are shown on the home page. */
export const FEATURED = "featured";

/** Featured bookmarks, or the newest three if none are tagged. */
export function featured(bookmarks: Bookmark[]): Bookmark[] {
  const picked = bookmarks.filter((b) => b.tags.includes(FEATURED));
  return (picked.length ? picked : bookmarks).slice(0, 3);
}

/** The line under a bookmark's title: site and tags. */
export const byline = (b: Bookmark) =>
  [b.host, ...b.tags.filter((t) => t !== FEATURED).map((t) => `#${t}`)].join(
    " · ",
  );

/**
 * Server side, on each request. Cloudflare caches the upstream feed for 15 minutes, so
 * Raindrop sees a few requests an hour. A failed fetch gives an empty list instead of a broken page.
 */
export async function loadBookmarks(): Promise<Bookmark[]> {
  try {
    const res = await fetch(FEED, {
      cf: { cacheTtl: 900, cacheEverything: true },
    } as RequestInit);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parseFeed(await res.text());
  } catch (e) {
    console.error("raindrop feed:", e);
    return [];
  }
}
