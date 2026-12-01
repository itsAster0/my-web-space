// One challenge per note, checked by its demo. Progress lives in this browser only.
const KEY = "lab:solved";

export function solved(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
  } catch {
    return new Set();
  }
}

/** Mark a note's challenge done. Safe to call every frame: it only writes once. */
export function solve(href: string) {
  const s = solved();
  if (s.has(href)) return;
  s.add(href);
  try {
    localStorage.setItem(KEY, JSON.stringify([...s]));
  } catch {
    // storage blocked: the tick still shows until reload
  }
  dispatchEvent(new CustomEvent("lab:solved", { detail: href }));
}
