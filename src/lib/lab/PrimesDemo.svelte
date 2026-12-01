<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import Btn from "./Btn.svelte";
  import { onScreen } from "./onscreen";
  import { solve } from "./challenge";
  import { factorString, sieve, sieveSteps, spiral } from "./primes";
  import { still, ui } from "./ui";
  import { color, font } from "$lib/tokens.stylex";

  const N = 300;
  const SIZE = 201;
  const steps = sieveSteps(N);
  const crossedBy = new Int32Array(N + 1);
  const crossedAt = new Int32Array(N + 1).fill(-1);
  steps.forEach(([p, m], i) => {
    crossedBy[m] = p;
    crossedAt[m] = i;
  });
  const P_COLOURS: Record<number, string> = {
    2: "#4493f8",
    3: "#d29922",
    5: "#a371f7",
    7: "#3fb950",
    11: "#ff7b72",
    13: "#79c0ff",
    17: "#e6edf3",
  };

  let mode = $state<"sieve" | "spiral">("sieve");
  let k = $state(0);
  let playing = $state(false);
  let grid: HTMLElement | undefined = $state();
  let canvas: HTMLCanvasElement | undefined = $state();
  let hover: number | null = $state(null);
  // Click a number in the sieve to outline all its multiples.
  let pick: number | null = $state(null);
  // Euler's k² + k + 41 is prime for k = 0…39; k = 40 gives 41².
  let euler = $state(false);
  const EULER = new Map<number, number>();
  for (let k = 0; k * k + k + 41 <= SIZE * SIZE; k++)
    EULER.set(k * k + k + 41, k);
  $effect(() => {
    if (hover === 1681) solve("/lab/primes");
  });

  const cells = spiral(SIZE);
  const isP = sieve(SIZE * SIZE);
  const count = (n: number) =>
    isP.subarray(0, n + 1).reduce((a, b) => a + b, 0);
  const shown = $derived(mode === "sieve" ? N : SIZE * SIZE);
  const pi = $derived(count(shown));
  const current = $derived(k > 0 && k <= steps.length ? steps[k - 1][0] : 0);

  function play() {
    k = 0;
    playing = true;
  }
  $effect(() => {
    if (!playing || !grid) return;
    if (still()) {
      k = steps.length;
      playing = false;
      return;
    }
    const vis = onScreen(grid);
    const id = setInterval(() => {
      if (!vis.on) return;
      if (k >= steps.length) playing = false;
      else k++;
    }, 28);
    return () => {
      clearInterval(id);
      vis.stop();
    };
  });

  $effect(() => {
    if (mode !== "spiral" || !canvas) return;
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(SIZE, SIZE);
    for (let i = 0; i < SIZE * SIZE; i++) {
      const on = isP[cells[i]];
      const eu = euler && EULER.has(cells[i]);
      img.data.set(
        eu
          ? on
            ? [210, 153, 34, 255]
            : [255, 123, 114, 255]
          : on
            ? [230, 237, 243, 255]
            : [13, 17, 23, 255],
        i * 4,
      );
    }
    ctx.putImageData(img, 0, 0);
  });

  function onSpiral(e: PointerEvent) {
    const r = canvas!.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * SIZE);
    const y = Math.floor(((e.clientY - r.top) / r.height) * SIZE);
    hover =
      x >= 0 && y >= 0 && x < SIZE && y < SIZE ? cells[y * SIZE + x] : null;
  }

  const s = stylex.create({
    grid: {
      display: "grid",
      gridTemplateColumns: {
        default: "repeat(12, 1fr)",
        "@media (min-width: 520px)": "repeat(20, 1fr)",
      },
      gap: 1,
      padding: 6,
      fontFamily: font["--font-mono"],
      fontSize: {
        default: "0.6875rem",
        "@media (min-width: 520px)": "0.5625rem",
      },
      fontVariantNumeric: "tabular-nums",
    },
    cell: {
      cursor: "pointer",
      display: "grid",
      placeItems: "center",
      aspectRatio: "1",
      borderRadius: 2,
      color: color["--color-subtle"],
      transition: "background-color 200ms ease, color 200ms ease",
    },
    prime: {
      color: color["--color-bg"],
      backgroundColor: color["--color-fg"],
      fontWeight: 600,
    },
    gone: { color: color["--color-border-strong"] },
    now: { color: color["--color-bg"] },
    canvas: {
      aspectRatio: "1",
      backgroundColor: color["--color-bg"],
      cursor: "crosshair",
    },
  });
</script>

<div {...stylex.attrs(ui.frame)}>
  {#if mode === "sieve"}
    <!-- Mouse extra: clicking a number outlines its multiples. -->
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
    <div
      bind:this={grid}
      role="img"
      aria-label="The numbers 1 to {N}, where each prime crosses off its composite multiples."
      onclick={(e) => {
        const n = Number((e.target as HTMLElement).dataset.n);
        if (n > 1) pick = pick === n ? null : n;
      }}
      {...stylex.attrs(s.grid)}
    >
      {#each Array.from({ length: N }, (_, i) => i + 1) as n (n)}
        {@const gone = crossedAt[n] >= 0 && crossedAt[n] < k}
        {@const prime =
          n > 1 &&
          crossedAt[n] < 0 &&
          (k >= steps.length || n < (current || 2) ** 2 || n <= current)}
        <span
          data-n={n}
          style:outline={pick && n % pick === 0 ? "1px solid #d29922" : null}
          style={gone
            ? `background-color: ${crossedBy[n] === current ? P_COLOURS[current] : "transparent"}`
            : ""}
          {...stylex.attrs(
            s.cell,
            prime && s.prime,
            gone && s.gone,
            gone && crossedBy[n] === current && s.now,
          )}>{n}</span
        >
      {/each}
    </div>
  {:else}
    <canvas
      bind:this={canvas}
      aria-label="Ulam spiral with 1 at the centre, counting outward and showing primes in white."
      onpointermove={onSpiral}
      onpointerleave={() => (hover = null)}
      {...stylex.attrs(ui.canvas, ui.pixel, s.canvas)}
    ></canvas>
  {/if}
  <div {...stylex.attrs(ui.strip)}>
    <Btn pressed={mode === "sieve"} onclick={() => (mode = "sieve")}
      >sieve to {N}</Btn
    >
    <Btn pressed={mode === "spiral"} onclick={() => (mode = "spiral")}
      >ulam spiral</Btn
    >
    {#if mode === "spiral"}
      <Btn pressed={euler} onclick={() => (euler = !euler)}>k² + k + 41</Btn>
    {/if}
    {#if mode === "sieve"}
      <span aria-hidden="true" {...stylex.attrs(ui.sep)}>·</span>
      <Btn onclick={play}>{k ? "replay" : "run the sieve"}</Btn>
      <Btn onclick={() => (k = Math.min(steps.length, k + 1))}>step ›</Btn>
      <span {...stylex.attrs(ui.right)}>
        {#if pick && !playing}
          <span style="color: #d29922">{pick}</span>: {(N / pick) | 0}
          {((N / pick) | 0) === 1 ? "multiple" : "multiples"} up to {N} · {factorString(
            pick,
          ) === "prime"
            ? "prime"
            : factorString(pick)}
        {:else if current}
          crossing off multiples of <span style="color: {P_COLOURS[current]}"
            >{current}</span
          >
          from {current}² = {current * current}
        {:else}
          {k >= steps.length ? "done" : "ready"}
        {/if}
      </span>
    {:else}
      <span {...stylex.attrs(ui.right)}>
        {#if hover}
          {hover}: {hover === 1 ? "unit" : factorString(hover)}{EULER.has(hover)
            ? ` · k = ${EULER.get(hover)} on Euler's diagonal`
            : ""}
        {:else}
          hover a pixel
        {/if}
      </span>
    {/if}
  </div>
  <div {...stylex.attrs(ui.strip)}>
    <span
      >π({shown.toLocaleString("en")}) =
      <span {...stylex.attrs(ui.fg)}>{pi.toLocaleString("en")}</span></span
    >
    <span {...stylex.attrs(ui.right)}>
      n / ln n = {(shown / Math.log(shown)).toFixed(0)} · ratio {(
        pi /
        (shown / Math.log(shown))
      ).toFixed(3)}
    </span>
  </div>
</div>
