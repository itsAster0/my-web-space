<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { goto } from "$app/navigation";
  import { calc } from "$lib/calc";
  import { labPages } from "$lib/lab";
  import { huffman } from "$lib/lab/huffman";
  import { factorString } from "$lib/lab/primes";
  import { minimalSize, parse, subset, thompson, trace } from "$lib/lab/regex";
  import { getPosts } from "$lib/posts";
  import { color, font } from "$lib/tokens.stylex";

  // ⌘K (or /) opens a small shell for getting around the site.
  type Entry = { cmd: string; hint: string; run: () => void };

  const go = (href: string) => () => goto(href);
  const away = (href: string) => () => (location.href = href);

  const base: Entry[] = [
    { cmd: "cd ~", hint: "home", run: go("/") },
    { cmd: "ls posts", hint: "writing", run: go("/blogs") },
    { cmd: "ls reading", hint: "bookmarks", run: go("/reading") },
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
      hint: "run Conway's Game of Life on this page",
      run: () => dispatchEvent(new Event("life:toggle")),
    },
    {
      cmd: "shuf /lab",
      hint: "open a random lab note",
      run: () =>
        goto(labPages[Math.floor(Math.random() * labPages.length)].href),
    },
    {
      cmd: "factor <n>",
      hint: "factor an integer, try factor 2026",
      run: go("/lab/primes"),
    },
    {
      cmd: "rule <0-255>",
      hint: "render an elementary cellular automaton",
      run: go("/lab/automata"),
    },
    {
      cmd: "huffman <text>",
      hint: "build a Huffman tree and compute entropy",
      run: go("/lab/huffman"),
    },
    {
      cmd: "match <regex> <text>",
      hint: "test a string against a regular expression",
      run: go("/lab/regex"),
    },
    {
      cmd: "grep <regex>",
      hint: "filter commands with a regular expression",
      run: go("/lab/regex"),
    },
    {
      cmd: "= <expression>",
      hint: "evaluate in 64-bit doubles, try = 0.1 + 0.2",
      run: go("/lab/float"),
    },
    {
      cmd: "float <number>",
      hint: "inspect 64-bit layout, try float 0.1 + 0.2",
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
        hint: "inspect the 64-bit layout",
        run: go(`/lab/float?v=${encodeURIComponent(f[1])}`),
      });
    // "= 2^53 + 1", or any expression with an operator, is worked out in doubles.
    const expr = q.trim().replace(/^=\s*/, "");
    const v = /^=|[-+*/^%(]/.test(q.trim()) ? calc(expr) : null;
    if (v !== null)
      out.push({
        cmd: `= ${Object.is(v, -0) ? "-0" : v}`,
        hint: `inspect the 64 bits of ${expr}`,
        run: go(`/lab/float?v=${encodeURIComponent(expr)}`),
      });
    const t = q.trim();
    const arg = (name: string) => new RegExp(`^${name}\\s+(.+)$`).exec(t)?.[1];
    const n = Number(arg("factor"));
    if (Number.isInteger(n) && n >= 2 && n <= 1e12)
      out.push({
        cmd: `${n} = ${factorString(n) === "prime" ? `${n}, prime` : factorString(n)}`,
        hint: "prime factorisation · open /lab/primes",
        run: go("/lab/primes"),
      });
    const r = Number(arg("rule"));
    if (Number.isInteger(r) && r >= 0 && r <= 255)
      out.push({
        cmd: `rule ${r}`,
        hint: `0b${r.toString(2).padStart(8, "0")} · open in /lab/automata`,
        run: go(`/lab/automata?rule=${r}`),
      });
    const text = arg("huffman");
    if (text) {
      const h = huffman(text);
      out.push({
        cmd: `huffman: ${h.bits} bits`,
        hint: `${8 * h.total} bits in ASCII · H = ${h.entropy.toFixed(2)} bits/char`,
        run: go(`/lab/huffman?t=${encodeURIComponent(text)}`),
      });
    }
    const m = /^match\s+(\S+)\s+(\S*)$/.exec(t);
    if (m)
      try {
        const nfa = thompson(parse(m[1]));
        const ok = trace(nfa, m[2]).at(-1)!.has(nfa.accept);
        out.push({
          cmd: `${ok ? "accept" : "reject"}: ${m[2] || "ε"} ${ok ? "∈" : "∉"} L(${m[1]})`,
          hint: "trace in /lab/regex",
          run: go(
            `/lab/regex?re=${encodeURIComponent(m[1])}&s=${encodeURIComponent(m[2])}`,
          ),
        });
      } catch {
        // not a pattern this engine supports; fall through to the fuzzy list
      }
    const pattern = arg("grep");
    if (pattern) {
      let re: RegExp | null = null;
      try {
        re = new RegExp(pattern, "i");
      } catch {
        // invalid pattern: show no matches rather than throw
      }
      let size = "";
      try {
        const dfa = subset(thompson(parse(pattern)));
        size = ` · DFA ${dfa.sets.length} → ${minimalSize(dfa)} states`;
      } catch {
        // uses syntax the lab engine lacks; still usable as a filter
      }
      return [
        {
          cmd: `grep ${pattern}`,
          hint: `inspect the automaton${size}`,
          run: go(`/lab/regex?re=${encodeURIComponent(pattern)}`),
        },
        ...(re ? base.filter((e) => re.test(`${e.cmd} ${e.hint}`)) : []),
      ];
    }
    // Hidden: there is no path that survives this.
    if (/^(sudo\s+)?rm\s+-rf\s+\/?\s*$/.test(t))
      out.push({
        cmd: "rm: no path found",
        hint: "all cells blocked · open /lab/paths",
        run: go("/lab/paths"),
      });
    const path = /^(?:cd\s+)?(\/\S*)$/.exec(q.trim());
    if (path)
      out.push({
        cmd: `cd ${path[1]}`,
        hint: "open this route",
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
    if (!n && e.key !== "Enter") return;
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
