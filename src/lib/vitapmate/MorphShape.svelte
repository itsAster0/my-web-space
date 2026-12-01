<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { Spring } from "svelte/motion";
  import { color } from "$lib/tokens.stylex";
  import { scallop } from "./inview";

  let { lobes, active = false }: { lobes: number; active?: boolean } = $props();

  // Rest is the scalloped M3 shape, r(θ) = r₀(1 + a·cos nθ); active softens it to a near circle and turns it.
  const amp = new Spring(0.12, { stiffness: 0.1, damping: 0.45 });
  const spin = new Spring(0, { stiffness: 0.06, damping: 0.5 });
  $effect(() => {
    amp.target = active ? 0.02 : 0.12;
    spin.target = active ? 360 / lobes : 0;
  });
  const d = $derived(scallop(lobes, amp.current));

  const s = stylex.create({
    svg: {
      flexShrink: 0,
      width: 14,
      height: 14,
      fill: color["--color-subtle"],
      transition: "fill 150ms ease",
    },
    active: { fill: color["--color-link"] },
    link: { display: "inline-flex", cursor: "help" },
  });
</script>

<!-- Easter egg: the outline is a two-term Fourier series, so it links to that note. -->
<a
  href="/lab/fourier"
  aria-hidden="true"
  tabindex="-1"
  title="r(θ) = r₀(1 + {amp.target} cos {lobes}θ), a two-term Fourier series"
  {...stylex.attrs(s.link)}
>
  <svg
    viewBox="0 0 100 100"
    style="transform: rotate({spin.current}deg)"
    {...stylex.attrs(s.svg, active && s.active)}
  >
    <path {d} />
  </svg>
</a>
