import { sveltekit } from "@sveltejs/kit/vite";
import stylex from "@stylexjs/unplugin";
import { defineConfig } from "vite";

// URL keeps this free of Node types, which the project does not install.
const root = decodeURIComponent(new URL(".", import.meta.url).pathname);

export default defineConfig({
  plugins: [
    sveltekit(),
    // Per the StyleX SvelteKit guide: run in Vite's default order, after Svelte compiles.
    {
      ...stylex.vite({
        useCSSLayers: true,
        // Append to the root layout's CSS (node 0), which every page loads.
        cssInjectionTarget: (file: string) =>
          /(^|\/)0\.[\w-]+\.css$/.test(file),
        // StyleX resolves .stylex.ts imports itself, so it needs SvelteKit's $lib alias too.
        aliases: { "$lib/*": [`${root}src/lib/*`] },
        unstable_moduleResolution: { type: "commonJS", rootDir: root },
      }),
      enforce: undefined,
    },
  ],
});
