import { loadBookmarks } from "$lib/reading";

// Rendered on Cloudflare per request so new bookmarks show up without a redeploy.
export const prerender = false;

export const load = async ({ setHeaders }) => {
  setHeaders({ "cache-control": "public, max-age=300" });
  return { bookmarks: await loadBookmarks() };
};
