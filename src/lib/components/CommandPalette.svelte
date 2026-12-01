<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { goto } from "$app/navigation";
  import { labPages } from "$lib/lab";
  import { getPosts } from "$lib/posts";
  import { color, font } from "$lib/tokens.stylex";

  // ⌘K (or /) opens a small shell for getting around the site.
  type Entry = { cmd: string; hint: string; run: () => void };

  const go = (href: string) => () => goto(href);
  const away = (href: string) => () => (location.href = href);

  const base: Entry[] = [
    { cmd: "cd ~", hint: "home", run: go("/") },
    { cmd: "ls posts", hint: "writing", run: go("/blogs") },
    ...getPosts().map((p) => ({
      cmd: `cat ${p.href}`,
      hint: p.title,
      run: go(p.href),
    })),
    { cmd: "ls /lab", hint: "interactive notes", run: go("/lab") },
    ...labPages.map((p) => ({
      cmd: `open ${p.href}`,
      hint: p.title.toLowerCase(),
      run: go(p.href),
    })),
    { cmd: "open /vitapmate", hint: "android app", run: go("/vitapmate") },
    {
      cmd: "life",
      hint: "run the game of life over this page",
      run: () => dispatchEvent(new Event("life:toggle")),
    },
    {
      cmd: "float <number>",
      hint: "see its 64 bits, e.g. float 0.1 + 0.2",
      run: go("/lab/float"),
    },
    { cmd: "cat /robots.txt", hint: "crawler rules", run: away("/robots.txt") },
    { cmd: "curl /rss.xml", hint: "rss feed", run: away("/rss.xml") },
    {
      cmd: "git remote -v",
      hint: "source on github",
      run: () =>
        window.open(
          "https://github.com/itsAster0/my-web-space",
          "_blank",
          "noopener",
        ),
    },
  ];

  let dialog: HTMLDialogElement;
  let input: HTMLInputElement;
  let q = $state("");
  let sel = $state(0);

  /** Every query character, in order, somewhere in the text. Lower is a better match. */
  function score(text: string, query: string): number {
    let at = -1;
    let gaps = 0;
    for (const ch of query) {
      const next = text.indexOf(ch, at + 1);
      if (next < 0) return Infinity;
      gaps += next - at - 1;
      at = next;
    }
    return gaps;
  }

  const results = $derived.by(() => {
    const query = q.trim().toLowerCase();
    if (!query) return base;
    const out: Entry[] = [];
    // "float 0.1 + 0.2" opens the float note with that value.
    const f = /^float\s+(.+)$/.exec(q.trim());
    if (f)
      out.push({
        cmd: `float ${f[1]}`,
        hint: "inspect its 64 bits",
        run: go(`/lab/float?v=${encodeURIComponent(f[1])}`),
      });
    const path = /^(?:cd\s+)?(\/\S*)$/.exec(q.trim());
    if (path)
      out.push({
        cmd: `cd ${path[1]}`,
        hint: "go to this path",
        run: go(path[1]),
      });
    return [
      ...out,
      ...base
        .map((e) => ({
          e,
          s: score(`${e.cmd} ${e.hint}`.toLowerCase(), query),
        }))
        .filter((r) => r.s < Infinity)
        .sort((a, b) => a.s - b.s)
        .map((r) => r.e),
    ];
  });

  function open() {
    q = "";
    sel = 0;
    if (!dialog.open) dialog.showModal();
    input.focus();
  }

  function run(e: Entry) {
    dialog.close();
    e.run();
  }

  function onWindowKey(e: KeyboardEvent) {
    const typing =
      e.target instanceof Element &&
      e.target.closest("input, textarea, select, [contenteditable]");
    if (
      (e.key === "k" && (e.metaKey || e.ctrlKey)) ||
      (e.key === "/" && !typing)
    ) {
      e.preventDefault();
      if (dialog.open) dialog.close();
      else open();
    }
  }

  function onInputKey(e: KeyboardEvent) {
    const n = results.length;
    if (e.key === "ArrowDown") sel = (sel + 1) % n;
    else if (e.key === "ArrowUp") sel = (sel - 1 + n) % n;
    else if (e.key === "Enter" && results[sel]) run(results[sel]);
    else return;
    e.preventDefault();
  }

  $effect(() => {
    void q;
    sel = 0;
  });

  // Keep the selected row in view as the arrows move.
  $effect(() => {
    dialog
      ?.querySelector(`[data-i="${sel}"]`)
      ?.scrollIntoView({ block: "nearest" });
  });

  $effect(() => {
    addEventListener("palette:open", open);
    return () => removeEventListener("palette:open", open);
  });

  const s = stylex.create({
    dialog: {
      position: "fixed",
      top: "14vh",
      marginInline: "auto",
      marginTop: 0,
      width: "min(34rem, 100% - 32px)",
      maxHeight: "60vh",
      padding: 0,
      borderRadius: 8,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border-strong"],
      backgroundColor: color["--color-card"],
      color: color["--color-fg"],
      boxShadow: "0 16px 48px rgba(1, 4, 9, 0.6)",
      overflow: "hidden",
      "::backdrop": { backgroundColor: "rgba(1, 4, 9, 0.6)" },
    },
    bar: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      paddingInline: 14,
      borderBottomWidth: 1,
      borderBottomStyle: "solid",
      borderBottomColor: color["--color-border"],
      fontFamily: font["--font-mono"],
      fontSize: "0.875rem",
    },
    prompt: { color: color["--color-green"] },
    input: {
      flexGrow: 1,
      height: 44,
      backgroundColor: "transparent",
      color: color["--color-fg"],
      fontFamily: font["--font-mono"],
      fontSize: "0.875rem",
      outlineStyle: "none",
      borderStyle: "none",
    },
    list: {
      maxHeight: "calc(60vh - 80px)",
      overflowY: "auto",
      paddingBlock: 6,
    },
    row: {
      display: "flex",
      width: "100%",
      gap: 12,
      alignItems: "baseline",
      paddingBlock: 6,
      paddingInline: 14,
      textAlign: "left",
      cursor: "pointer",
      fontSize: "0.8125rem",
    },
    rowOn: { backgroundColor: color["--color-border"] },
    cmd: {
      fontFamily: font["--font-mono"],
      color: color["--color-fg"],
      whiteSpace: "nowrap",
    },
    hint: {
      color: color["--color-subtle"],
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    empty: {
      paddingBlock: 14,
      paddingInline: 14,
      fontFamily: font["--font-mono"],
      fontSize: "0.8125rem",
      color: color["--color-subtle"],
    },
    foot: {
      display: "flex",
      gap: 14,
      paddingBlock: 6,
      paddingInline: 14,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
      fontFamily: font["--font-mono"],
      fontSize: "0.6875rem",
      color: color["--color-subtle"],
    },
  });
</script>

<svelte:window onkeydown={onWindowKey} />

<dialog
  bind:this={dialog}
  aria-label="command palette"
  onclick={(e) => e.target === dialog && dialog.close()}
  {...stylex.attrs(s.dialog)}
>
  <div {...stylex.attrs(s.bar)}>
    <span aria-hidden="true" {...stylex.attrs(s.prompt)}>$</span>
    <input
      bind:this={input}
      bind:value={q}
      onkeydown={onInputKey}
      placeholder="type a command or a page"
      aria-label="command"
      aria-controls="palette-list"
      spellcheck="false"
      autocomplete="off"
      {...stylex.attrs(s.input)}
    />
  </div>
  <div
    id="palette-list"
    role="listbox"
    aria-label="results"
    {...stylex.attrs(s.list)}
  >
    {#each results as r, i (r.cmd)}
      <button
        type="button"
        role="option"
        aria-selected={i === sel}
        data-i={i}
        onmousemove={() => (sel = i)}
        onclick={() => run(r)}
        {...stylex.attrs(s.row, i === sel && s.rowOn)}
      >
        <span {...stylex.attrs(s.cmd)}>{r.cmd}</span>
        <span {...stylex.attrs(s.hint)}>{r.hint}</span>
      </button>
    {:else}
      <p {...stylex.attrs(s.empty)}>command not found: {q}</p>
    {/each}
  </div>
  <div {...stylex.attrs(s.foot)}>
    <span>↑↓ move</span><span>↵ run</span><span>esc close</span>
  </div>
</dialog>
