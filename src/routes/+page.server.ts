import { featured, loadBookmarks } from "$lib/reading";

// Rendered on Cloudflare per request so the reading list stays current.
export const prerender = false;

export const load = async ({ setHeaders }) => {
  setHeaders({ "cache-control": "public, max-age=300" });
  return { bookmarks: featured(await loadBookmarks()) };
};
