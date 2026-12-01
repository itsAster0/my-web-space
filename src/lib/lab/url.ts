import { replaceState } from "$app/navigation";
import { page } from "$app/state";

/** The query string. Browser only: prerendered pages have none. */
export const query = () => new URLSearchParams(location.search);

/** Mirror demo state into the URL so a copied link reopens the same view. */
export function setQuery(params: Record<string, string | null>) {
  const url = new URL(location.href);
  for (const [k, v] of Object.entries(params)) {
    if (v === null) url.searchParams.delete(k);
    else url.searchParams.set(k, v);
  }
  if (url.href !== location.href) replaceState(url, page.state);
}
