<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount, tick } from "svelte";
  import Btn from "./Btn.svelte";
  import Slider from "./Slider.svelte";
  import { spacetime } from "./ca";
  import { solve } from "./challenge";
  import { fit, still, ui } from "./ui";
  import { query, setQuery } from "./url";
  import { color, font } from "$lib/tokens.stylex";

  const GENS = 120;
  const CELLS = 2 * GENS + 1; // a single seed never wraps around the ring
  const PRESETS = [
    {
      rule: 30,
      note: "Class 3. Mathematica used its centre column as a pseudorandom number generator.",
    },
    {
      rule: 90,
      note: "Additive class 3 rule. From one cell it draws Pascal's triangle modulo 2, a Sierpiński triangle.",
    },
    {
      rule: 110,
      note: "Class 4. Local structures move and collide, and Matthew Cook proved it is Turing complete.",
    },
    {
      rule: 184,
      note: "Class 2 traffic model. Each live cell moves right when the next cell is empty.",
    },
  ];

  let rule = $state(30);
  let seed = $state<"one" | "random" | "drawn">("one");
  const single = () => {
    const row = new Uint8Array(CELLS);
    row[GENS] = 1;
    return row;
  };
  let first = $state(single());
  let shown = $state(GENS);
  let canvas: HTMLCanvasElement | undefined = $state();
  let ready = $state(false);

  onMount(() => {
    const r = Number(query().get("rule"));
    if (Number.isInteger(r) && r >= 0 && r <= 255) rule = r;
    tick().then(() => (ready = true));
  });
  $effect(() => {
    if (ready) setQuery({ rule: rule === 30 ? null : String(rule) });
  });

  const rows = $derived(spacetime(first, rule, GENS));
  // Rule 90's picture from one cell, to recognise the other rules that draw it.
  const sierpinski = spacetime(single(), 90, GENS)
    .map((r) => r.join(""))
    .join();
  $effect(() => {
    if (
      seed === "one" &&
      rule !== 90 &&
      rows.map((r) => r.join("")).join() === sierpinski
    )
      solve("/lab/automata");
  });

  // Each new picture is drawn top to bottom, one generation at a time.
  $effect(() => {
    void rows;
    if (still()) return void (shown = GENS);
    shown = 0;
    let raf = requestAnimationFrame(function frame() {
      shown = Math.min(GENS, shown + 4);
      if (shown < GENS) raf = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(raf);
  });

  $effect(() => {
    if (!canvas) return;
    const { ctx, W, H } = fit(canvas);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#e6edf3";
    const c = W / CELLS;
    rows.slice(0, shown).forEach((r, t) => {
      for (let i = 0; i < CELLS; i++)
        if (r[i]) ctx.fillRect(i * c, t * c, c + 0.3, c + 0.3);
    });
    // The first row is editable: mark it.
    ctx.fillStyle = "rgba(68,147,248,0.25)";
    ctx.fillRect(0, 0, W, c);
  });

  function paint(e: MouseEvent) {
    const r = canvas!.getBoundingClientRect();
    const i = Math.floor(((e.clientX - r.left) / r.width) * CELLS);
    const next = first.slice();
    next[i] ^= 1;
    first = next;
    seed = "drawn";
  }
  function reroll() {
    first = Uint8Array.from({ length: CELLS }, () =>
      Math.random() < 0.5 ? 1 : 0,
    );
    seed = "random";
  }

  const bits = $derived(rule.toString(2).padStart(8, "0"));
  const note = $derived(
    PRESETS.find((p) => p.rule === rule)?.note ??
      "Click any of the eight neighbourhood cards above to flip an output bit.",
  );

  const s = stylex.create({
    canvas: {
      aspectRatio: `${CELLS} / ${GENS}`,
      backgroundColor: color["--color-bg"],
      cursor: "crosshair",
    },
    cards: {
      display: "grid",
      gridTemplateColumns: "repeat(8, 1fr)",
      gap: 4,
      padding: 8,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
    },
    card: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 3,
      paddingBlock: 6,
      borderRadius: 4,
      cursor: "pointer",
      backgroundColor: {
        default: "transparent",
        ":hover": color["--color-card"],
      },
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: color["--color-primary"],
    },
    trio: { display: "flex", gap: 1 },
    sq: {
      width: 9,
      height: 9,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border-strong"],
    },
    on: {
      backgroundColor: color["--color-fg"],
      borderColor: color["--color-fg"],
    },
    k: {
      fontFamily: font["--font-mono"],
      fontSize: "0.625rem",
      color: color["--color-subtle"],
    },
  });
</script>

<div {...stylex.attrs(ui.frame)}>
  <!-- Mouse-only extra: clicking flips a first-row cell; the buttons cover the keyboard. -->
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
  <canvas
    bind:this={canvas}
    role="img"
    aria-label="Rule {rule}. Each row is one generation, with time running downward."
    title="click to flip a cell in the first row"
    onclick={paint}
    {...stylex.attrs(ui.canvas, s.canvas)}
  ></canvas>
  <div {...stylex.attrs(s.cards)}>
    {#each [7, 6, 5, 4, 3, 2, 1, 0] as k (k)}
      {@const out = (rule >> k) & 1}
      <button
        type="button"
        aria-label="Flip output for neighbourhood {k
          .toString(2)
          .padStart(3, '0')}, currently {out}"
        onclick={() => (rule ^= 1 << k)}
        {...stylex.attrs(s.card)}
      >
        <span {...stylex.attrs(s.trio)}>
          {#each [4, 2, 1] as b (b)}
            <span {...stylex.attrs(s.sq, (k & b) !== 0 && s.on)}></span>
          {/each}
        </span>
        <span {...stylex.attrs(s.sq, out === 1 && s.on)}></span>
        <span {...stylex.attrs(s.k)}>{out}</span>
      </button>
    {/each}
  </div>
  <div {...stylex.attrs(ui.strip)}>
    {#each PRESETS as p (p.rule)}
      <Btn pressed={rule === p.rule} onclick={() => (rule = p.rule)}
        >rule {p.rule}</Btn
      >
    {/each}
    <span aria-hidden="true" {...stylex.attrs(ui.sep)}>·</span>
    <Btn
      pressed={seed === "one"}
      onclick={() => {
        first = single();
        seed = "one";
      }}>one cell</Btn
    >
    <Btn pressed={seed === "random"} onclick={reroll}
      >{seed === "random" ? "re-roll" : "random"}</Btn
    >
  </div>
  <div {...stylex.attrs(ui.strip)}>
    <span {...stylex.attrs(ui.slider)}>
      rule
      <Slider bind:value={rule} min={0} max={255} label="rule number" />
      <span {...stylex.attrs(ui.fg)}>{rule}</span>
    </span>
    <span {...stylex.attrs(ui.right)}
      >= 0b<span {...stylex.attrs(ui.fg)}>{bits}</span></span
    >
  </div>
</div>
<p aria-live="polite" {...stylex.attrs(ui.note)}>Rule {rule}. {note}</p>
