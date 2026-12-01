import * as stylex from "@stylexjs/stylex";

// GitHub Dark (Primer). `--` keys keep their literal names, so layout.css can use them too.
export const color = stylex.defineVars({
  "--color-bg": "#0d1117",
  "--color-fg": "#e6edf3",
  "--color-card": "#161b22",
  "--color-border": "#21262d",
  "--color-border-strong": "#30363d",
  "--color-muted": "#9198a1",
  "--color-subtle": "#6e7681",
  "--color-primary": "#4493f8",
  "--color-link": "#4493f8",
  "--color-link-hover": "#79c0ff",
  "--color-green": "#3fb950",
  "--color-orange": "#d29922",
  "--color-purple": "#a371f7",
  "--color-code": "#ff7b72",
});

export const font = stylex.defineVars({
  "--font-sans":
    '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif',
  "--font-mono":
    'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
});
