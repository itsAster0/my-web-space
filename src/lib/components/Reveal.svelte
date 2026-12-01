<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import type { Snippet } from "svelte";

  /** `step` staggers siblings: each one starts 70ms after the previous. */
  let { step = 0, children }: { step?: number; children: Snippet } = $props();

  const rise = stylex.keyframes({
    from: { opacity: 0, filter: "blur(8px)", transform: "translateY(10px)" },
    to: { opacity: 1, filter: "none", transform: "none" },
  });

  const s = stylex.create({
    reveal: {
      animationName: {
        default: rise,
        "@media (prefers-reduced-motion: reduce)": "none",
      },
      animationDuration: "700ms",
      animationTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
      // `both` keeps it hidden during the delay and settles on filter/transform none,
      // so fixed children (the Life canvas) are not trapped once it finishes.
      animationFillMode: "both",
    },
    delay: (ms: string) => ({ animationDelay: ms }),
  });
</script>

<div {...stylex.attrs(s.reveal, s.delay(`${step * 70}ms`))}>
  {@render children()}
</div>
