<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { page } from "$app/state";
  import { color, font } from "$lib/tokens.stylex";
  import { labPages } from "$lib/lab";
  import { getPosts } from "$lib/posts";
  import { closure, move, parse, thompson } from "$lib/lab/regex";

  // Every real page, compiled into one automaton: a 404 is a string the site's DFA rejects.
  const routes = [
    "/",
    "/blogs",
    "/lab",
    "/vitapmate",
    "/vitapmate/privacy",
    "/rss.xml",
    ...getPosts().map((p) => p.href),
    ...labPages.map((p) => p.href),
  ];
  const nfa = thompson(parse(routes.join("|")));
  const path = $derived(page.url.pathname.replace(/(.)\/$/, "$1"));
  // How far the path gets before no route can match any more.
  const read = $derived.by(() => {
    let live = closure(nfa, [nfa.start]);
    for (let i = 0; i < path.length; i++) {
      live = move(nfa, live, path[i]);
      if (!live.size) return i;
    }
    return path.length;
  });
  /** Edit distance, for a "did you mean". */
  function lev(a: string, b: string): number {
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++)
        cur[j] = Math.min(
          prev[j] + 1,
          cur[j - 1] + 1,
          prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        );
      prev = cur;
    }
    return prev[b.length];
  }
  const near = $derived(
    routes.map((r) => ({ r, d: lev(path, r) })).sort((a, b) => a.d - b.d)[0],
  );

  const s = stylex.create({
    page: {
      display: "grid",
      placeContent: "center",
      gap: 12,
      minHeight: "100dvh",
      paddingInline: 16,
      fontFamily: font["--font-mono"],
      fontSize: "0.875rem",
      color: color["--color-muted"],
      textAlign: "center",
    },
    code: { fontSize: "2rem", color: color["--color-fg"] },
    trace: {
      fontSize: "0.75rem",
      color: color["--color-subtle"],
      lineHeight: 1.8,
    },
    ok: { color: color["--color-green"] },
    dead: {
      color: color["--color-code"],
      textDecorationLine: "line-through",
    },
    link: {
      color: {
        default: color["--color-link"],
        ":hover": color["--color-link-hover"],
      },
    },
  });
</script>

<svelte:head>
  <title>{page.status} · aster0</title>
  <!-- The empty set, for a page that is not there. -->
  <link
    rel="icon"
    href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230d1117'/%3E%3Ctext x='16' y='23' font-size='20' text-anchor='middle' fill='%239198a1' font-family='monospace'%3E%E2%88%85%3C/text%3E%3C/svg%3E"
  />
</svelte:head>

<main {...stylex.attrs(s.page)}>
  <p {...stylex.attrs(s.code)}>{page.status}</p>
  {#if page.status === 404}
    <p>{page.url.pathname} ∉ pages</p>
  {:else}
    <p>{page.error?.message}</p>
  {/if}
  {#if page.status === 404}
    <p {...stylex.attrs(s.trace)}>
      <span {...stylex.attrs(s.ok)}>{path.slice(0, read)}</span><span
        {...stylex.attrs(s.dead)}>{path.slice(read)}</span
      >
      <br />
      {#if read < path.length}
        the site's <a href="/lab/regex" {...stylex.attrs(s.link)}>DFA</a>
        rejected this path after {read}
        {read === 1 ? "character" : "characters"}
      {:else}
        the site's <a href="/lab/regex" {...stylex.attrs(s.link)}>DFA</a>
        reached the end of the path without an accepting state
      {/if}
    </p>
    {#if near && near.d <= Math.max(3, path.length / 3)}
      <p>
        did you mean <a href={near.r} {...stylex.attrs(s.link)}>{near.r}</a>,
        edit distance {near.d}?
      </p>
    {/if}
  {/if}
  <a href="/" {...stylex.attrs(s.link)}>cd ~</a>
</main>
