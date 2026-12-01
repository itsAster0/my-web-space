<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color } from "$lib/tokens.stylex";

  const s = stylex.create({
    row: { display: "flex", alignItems: "center", gap: 8 },
    link: {
      borderRadius: 6,
      padding: 4,
      color: {
        default: `color-mix(in srgb, ${color["--color-fg"]} 80%, transparent)`,
        ":hover": color["--color-primary"],
      },
      backgroundColor: { default: null, ":hover": color["--color-card"] },
      transition: "color 200ms, background-color 200ms",
    },
    icon: {
      width: 20,
      height: 20,
      transform: {
        default: null,
        [stylex.when.ancestor(":hover")]: "scale(1.1)",
      },
      transition: "transform 200ms",
    },
  });
  const linkAttrs = stylex.attrs(stylex.defaultMarker(), s.link);
  const iconAttrs = stylex.attrs(s.icon);

  type Social = {
    name: string;
    href: string;
    label: string;
    viewBox: string;
    fill?: string;
    path: string;
  };

  const socials: Social[] = [
    {
      name: "github",
      href: "https://github.com/itsAster0",
      label: "GitHub",
      viewBox: "0 0 24 24",
      fill: "currentColor",
      path: "M12 .297c-6.63 0-12 5.373-12 12c0 5.303 3.438 9.8 8.205 11.385c.6.113.82-.258.82-.577c0-.285-.01-1.04-.015-2.04c-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729c1.205.084 1.838 1.236 1.838 1.236c1.07 1.835 2.809 1.305 3.495.998c.108-.776.417-1.305.76-1.605c-2.665-.3-5.466-1.332-5.466-5.93c0-1.31.465-2.38 1.235-3.22c-.135-.303-.54-1.523.105-3.176c0 0 1.005-.322 3.3 1.23c.96-.267 1.98-.399 3-.405c1.02.006 2.04.138 3 .405c2.28-1.552 3.285-1.23 3.285-1.23c.645 1.653.24 2.873.12 3.176c.765.84 1.23 1.91 1.23 3.22c0 4.61-2.805 5.625-5.475 5.92c.42.36.81 1.096.81 2.22c0 1.606-.015 2.896-.015 3.286c0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
    },
    {
      name: "bluesky",
      href: "https://bsky.app/profile/aster0.dev",
      label: "Bluesky",
      viewBox: "0 0 24 24",
      fill: "currentColor",
      path: "M12 10.8C10.9 8.7 7.9 4.8 5.1 2.9C2.4 1.1 1.4 1.4.7 1.7C-.1 2.1 0 3.5 0 4.3c0 .8.4 6.5.7 7.5c.9 3 4.2 4 7.2 3.7c-4.3.6-8.1 2-3.1 7.6c5.5 5.7 7.2-1.2 7.2-1.2s1.7 6.9 7.2 1.2c5-5.6 1.2-7-3.1-7.6c3 .3 6.3-.7 7.2-3.7c.3-1 .7-6.7.7-7.5c0-.8.1-2.2-.7-2.6c-.7-.3-1.7-.6-4.4 1.2c-2.8 1.9-5.8 5.8-6.9 7.9Z",
    },
    {
      name: "twitter",
      href: "https://x.com/itsAster0",
      label: "X / Twitter",
      viewBox: "0 0 24 24",
      fill: "currentColor",
      path: "M18.244 2.25h3.308l-7.227 8.26l8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231l5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z",
    },
    {
      name: "instagram",
      href: "https://www.instagram.com/itsaster0",
      label: "Instagram",
      viewBox: "0 0 24 24",
      fill: "currentColor",
      path: "M7.03.084c-1.277.06-2.149.264-2.91.563a5.9 5.9 0 0 0-2.124 1.388a5.9 5.9 0 0 0-1.38 2.127C.321 4.926.12 5.8.064 7.076S-.005 8.764.001 12.023s.021 3.667.083 4.947c.061 1.277.264 2.149.563 2.911c.308.789.72 1.457 1.388 2.123a5.9 5.9 0 0 0 2.129 1.38c.763.295 1.636.496 2.913.552c1.278.056 1.689.069 4.947.063s3.668-.021 4.947-.082c1.28-.06 2.147-.265 2.91-.563a5.9 5.9 0 0 0 2.123-1.388a5.9 5.9 0 0 0 1.38-2.129c.295-.763.496-1.636.551-2.912c.056-1.28.07-1.69.063-4.948c-.006-3.258-.02-3.667-.081-4.947c-.06-1.28-.264-2.148-.564-2.911a5.9 5.9 0 0 0-1.387-2.123a5.9 5.9 0 0 0-2.128-1.38c-.764-.294-1.636-.496-2.914-.55C15.647.009 15.236-.006 11.977 0S8.31.021 7.03.084Zm.14 21.693c-1.17-.05-1.805-.245-2.228-.408a3.7 3.7 0 0 1-1.382-.895a3.7 3.7 0 0 1-.9-1.378c-.165-.423-.363-1.058-.417-2.228c-.06-1.264-.072-1.644-.08-4.848c-.006-3.204.006-3.583.061-4.848c.05-1.169.246-1.805.408-2.228c.216-.561.477-.96.895-1.382a3.7 3.7 0 0 1 1.379-.9c.423-.165 1.057-.361 2.227-.417c1.265-.06 1.644-.072 4.848-.08c3.203-.006 3.583.006 4.85.062c1.168.05 1.804.244 2.227.408c.56.216.96.475 1.382.895s.681.817.9 1.378c.165.422.362 1.056.417 2.227c.06 1.265.074 1.645.08 4.848c.005 3.203-.006 3.583-.061 4.848c-.051 1.17-.245 1.805-.408 2.23c-.216.56-.477.96-.896 1.38a3.7 3.7 0 0 1-1.378.9c-.422.165-1.058.362-2.226.418c-1.266.06-1.645.072-4.85.079s-3.582-.006-4.848-.06ZM17.923 5.82a1.44 1.44 0 1 0 1.437-1.442a1.44 1.44 0 0 0-1.437 1.442ZM5.839 12.012a6.161 6.161 0 1 0 12.323-.024a6.162 6.162 0 0 0-12.323.024ZM8 12.008A4 4 0 1 1 12.008 16A4 4 0 0 1 8 12.008Z",
    },
  ];
</script>

<div {...stylex.attrs(s.row)}>
  {#each socials as social}
    <a
      href={social.href}
      target="_blank"
      rel="noreferrer"
      aria-label={social.label}
      {...linkAttrs}
    >
      <svg
        {...iconAttrs}
        viewBox={social.viewBox}
        fill={social.fill ?? "currentColor"}
        aria-hidden="true"
      >
        <path d={social.path} />
      </svg>
    </a>
  {/each}

  <a href="mailto:aster@aster0.dev" aria-label="Email" {...linkAttrs}>
    <svg {...iconAttrs} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2Z"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="m22 6-10 7L2 6"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </a>
</div>
