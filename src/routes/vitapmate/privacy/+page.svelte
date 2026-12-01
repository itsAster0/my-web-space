<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount } from "svelte";
  import { color, font } from "$lib/tokens.stylex";
  import { ui } from "$lib/vitapmate/ui";

  const updated = "29 November 2026";
  const contact = "kryxen.dev@gmail.com";

  const toc = [
    { id: "phone", label: "What stays on your phone" },
    { id: "leaves", label: "What leaves your phone" },
    { id: "use", label: "How we use it" },
    { id: "delete", label: "Delete your account" },
    { id: "children", label: "Children" },
    { id: "contact", label: "Changes and contact" },
  ];
  let current = $state("phone");
  const hex = (n: number) => `0x${n.toString(16).padStart(2, "0")}`;

  // Highlights the section being read in the contents list.
  onMount(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) current = e.target.id;
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    for (const t of toc) {
      const el = document.getElementById(t.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  });

  const wide = "@media (min-width: 56rem)";
  const s = stylex.create({
    header: { paddingTop: { default: 32, [wide]: 56 } },
    h1: {
      fontSize: "clamp(1.75rem, 5vw, 2.25rem)",
      fontWeight: 600,
      letterSpacing: "-0.02em",
      lineHeight: 1.2,
      color: color["--color-fg"],
    },
    meta: { marginTop: 8 },
    gist: {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      marginTop: 20,
      paddingLeft: 14,
      borderLeftWidth: 2,
      borderLeftStyle: "solid",
      borderLeftColor: color["--color-green"],
    },
    gistItem: { fontSize: "0.875rem", color: color["--color-muted"] },
    body: {
      display: "grid",
      gridTemplateColumns: { default: "1fr", [wide]: "13rem minmax(0, 1fr)" },
      gap: { default: 0, [wide]: 56 },
      marginTop: 40,
      paddingTop: 32,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
    },
    toc: {
      display: { default: "none", [wide]: "block" },
      position: "sticky",
      top: 24,
      alignSelf: "start",
    },
    tocLink: {
      display: "flex",
      gap: 10,
      paddingBlock: 5,
      paddingInline: 10,
      borderLeftWidth: 2,
      borderLeftStyle: "solid",
      borderLeftColor: color["--color-border"],
      fontSize: "0.8125rem",
      lineHeight: 1.45,
      color: {
        default: color["--color-muted"],
        ":hover": color["--color-fg"],
      },
      transition: "color 150ms ease, border-color 150ms ease",
    },
    tocOn: {
      borderLeftColor: color["--color-link"],
      color: color["--color-fg"],
    },
    article: { maxWidth: "44rem", minWidth: 0 },
    intro: { color: color["--color-fg"] },
    section: {
      marginTop: 40,
      paddingTop: 24,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
      scrollMarginTop: 24,
    },
    h2: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      gap: 16,
      marginTop: 0,
      marginBottom: 12,
      paddingBottom: 0,
      borderBottomWidth: 0,
      fontSize: "1.125rem",
      fontWeight: 600,
    },
    num: { fontFamily: font["--font-mono"], fontWeight: 400 },
    dest: { display: "grid", gap: 10, marginTop: 16 },
    destItem: { paddingBlock: 14, paddingInline: 18 },
    dt: { fontWeight: 600, color: color["--color-fg"] },
    dd: { marginTop: 4 },
    delete: {
      marginTop: 40,
      paddingBlock: 24,
      paddingInline: { default: 18, [wide]: 28 },
      borderRadius: 6,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border-strong"],
      backgroundColor: color["--color-card"],
      scrollMarginTop: 24,
    },
    steps: { display: "grid", gap: 8, marginBlock: 20 },
    step: {
      display: "flex",
      alignItems: "baseline",
      gap: 12,
      color: color["--color-fg"],
    },
    stepNum: {
      flexShrink: 0,
      fontFamily: font["--font-mono"],
      fontSize: "0.8125rem",
      color: color["--color-link"],
    },
    small: { fontSize: "0.875rem", color: color["--color-subtle"] },
  });
</script>

<svelte:head>
  <title>Vitap Mate · Privacy policy</title>
  <meta
    name="description"
    content="What Vitap Mate keeps, what it sends, and how to delete your account."
  />
</svelte:head>

{#snippet h2(title: string, n: number)}
  <h2 {...stylex.attrs(s.h2)}>
    {title}<span aria-hidden="true" {...stylex.attrs(ui.mono, s.num)}
      >{hex(n)}</span
    >
  </h2>
{/snippet}

<header {...stylex.attrs(s.header)}>
  <h1 {...stylex.attrs(s.h1)}>Privacy policy</h1>
  <p {...stylex.attrs(ui.mono, s.meta)}>Last updated {updated} · by Aster0</p>
  <ul {...stylex.attrs(s.gist)}>
    <li {...stylex.attrs(s.gistItem)}>Your VTOP pages stay on your phone</li>
    <li {...stylex.attrs(s.gistItem)}>
      The app asks before your session leaves
    </li>
    <li {...stylex.attrs(s.gistItem)}>
      Delete your account from the app at any time
    </li>
  </ul>
</header>

<div {...stylex.attrs(s.body)}>
  <nav aria-label="On this page" {...stylex.attrs(s.toc)}>
    <ol>
      {#each toc as t, i (t.id)}
        <li>
          <a
            href="#{t.id}"
            aria-current={current === t.id ? "location" : undefined}
            {...stylex.attrs(s.tocLink, current === t.id && s.tocOn, ui.focus)}
            ><span aria-hidden="true" {...stylex.attrs(ui.mono)}
              >{hex(i + 1)}</span
            >{t.label}</a
          >
        </li>
      {/each}
    </ol>
  </nav>

  <!-- Long legal text: plain elements styled by the site's .prose, lists below. -->
  <div {...stylex.attrs(s.article)}>
    <article class="prose legal">
      <p {...stylex.attrs(s.intro)}>
        Vitap Mate is an unofficial app for VIT-AP's VTOP portal. VIT-AP
        University did not make it and has no part in it. The app keeps your
        VTOP pages on your phone. By default our server stores nothing about
        you. It stores data only after you turn on a feature that needs it.
      </p>

      <section id="phone" {...stylex.attrs(s.section)}>
        {@render h2("What stays on your phone", 1)}
        <ul>
          <li>
            Your VTOP pages: timetable, attendance, marks, grades, exams,
            profile, hostel and outing details, course pages and downloads.
          </li>
          <li>
            Your VTOP password, if you save it. The Android Keystore encrypts
            it.
          </li>
          <li>
            Your Gmail sign-in, if you let the app fill in VTOP's one-time codes
            from Gmail.
          </li>
          <li>
            The app's logs. They leave your phone only when you share them from
            Developer settings.
          </li>
        </ul>
      </section>

      <section id="leaves" {...stylex.attrs(s.section)}>
        {@render h2("What leaves your phone", 2)}
        <dl {...stylex.attrs(s.dest)}>
          <div {...stylex.attrs(ui.card, s.destItem)}>
            <dt {...stylex.attrs(s.dt)}>To VTOP</dt>
            <dd {...stylex.attrs(s.dd)}>
              When you sign in, the app sends your register number, password,
              and one-time code. When you submit a form, such as an outing
              request with your phone number and your parent's number, the app
              sends that form too. The VTOP website sends the same data.
            </dd>
          </div>
          <div {...stylex.attrs(ui.card, s.destItem)}>
            <dt {...stylex.attrs(s.dt)}>Through our relay, if you pick it</dt>
            <dd {...stylex.attrs(s.dd)}>
              If VTOP is hard to reach from your network, the app can send the
              same requests through our relay or our server. You pick this in
              the app, and the app asks you before it sends your VTOP session.
              The relay passes pages along and does not keep them. When our
              server fetches a page for you, it sends the page back to your
              phone.
            </dd>
          </div>
          <div {...stylex.attrs(ui.card, s.destItem)}>
            <dt {...stylex.attrs(s.dt)}>To our server, only if you agree</dt>
            <dd {...stylex.attrs(s.dd)}>
              <p>
                By default the app sends nothing to our server. Some features
                need it: connected apps, email forwarding, notifications from
                our server, and the relay. The first time you use one, the app
                asks to share your register number. Only after you say yes does
                our server store:
              </p>
              <ul>
                <li>
                  Your register number, verified once through your own VTOP
                  sign-in.
                </li>
                <li>
                  A random ID, a public key and a name for each phone you link,
                  and a notification token from Google.
                </li>
                <li>Your chosen semester and your server settings.</li>
                <li>
                  A history of server sign-ins with the time, the method and
                  whether it worked.
                </li>
                <li>
                  If you turn on email forwarding, your forwarding address and
                  VTOP's one-time-code emails. Only your phones can decrypt
                  those emails, and the server deletes them soon after.
                </li>
                <li>
                  If you connect the browser extension or an AI assistant, a
                  hash of its access key. If you allow it, also your VTOP
                  session or password, encrypted.
                </li>
              </ul>
            </dd>
          </div>
          <div {...stylex.attrs(ui.card, s.destItem)}>
            <dt {...stylex.attrs(s.dt)}>To Google</dt>
            <dd {...stylex.attrs(s.dd)}>
              Firebase Cloud Messaging delivers notifications using a token for
              your phone. If you sign in with Gmail to fill in codes, the app
              reads only VTOP's code emails on your phone. The app never sends
              that Gmail access to our server.
            </dd>
          </div>
        </dl>
      </section>

      <section id="use" {...stylex.attrs(s.section)}>
        {@render h2("How we use it", 3)}
        <p>
          We use this data only to run the app. That means signing in to VTOP,
          fetching your pages, sending notifications and one-time codes, and
          keeping your account secure. We do not sell your data, show ads or
          share it with anyone else. Every connection the app makes is
          encrypted.
        </p>
      </section>

      <section id="delete" {...stylex.attrs(s.delete)}>
        {@render h2("Delete your account and data", 4)}
        <ol {...stylex.attrs(s.steps)}>
          <li {...stylex.attrs(s.step)}>
            <span aria-hidden="true" {...stylex.attrs(s.stepNum)}>1.</span>
            <span>Open Vitap Mate.</span>
          </li>
          <li {...stylex.attrs(s.step)}>
            <span aria-hidden="true" {...stylex.attrs(s.stepNum)}>2.</span>
            <span>Open <b>Settings</b>, then <b>Your account</b>.</span>
          </li>
          <li {...stylex.attrs(s.step)}>
            <span aria-hidden="true" {...stylex.attrs(s.stepNum)}>3.</span>
            <span>Tap <b>Delete server account</b>, then <b>Delete</b>.</span>
          </li>
        </ol>
        <p>
          Our server deletes your account at once, with your linked phones,
          access keys, connected apps, sign-in history, saved sessions and
          passwords, and your forwarding address and its emails. To remove the
          data on your phone too, sign out or uninstall the app.
        </p>
        <p>
          If you no longer have the app, email <a href="mailto:{contact}"
            >{contact}</a
          > from your college email with your register number. We will delete your
          account within 30 days.
        </p>
        <p {...stylex.attrs(s.small)}>
          If you use a feature that needs our server, it keeps logs that carry
          your register number for 30 days to fix problems, then deletes them.
          If you never turn one on, our server has no register number to log.
        </p>
      </section>

      <section id="children" {...stylex.attrs(s.section)}>
        {@render h2("Children", 5)}
        <p>
          The app is for VIT-AP students. It is not meant for children under 13.
        </p>
      </section>

      <section id="contact" {...stylex.attrs(s.section)}>
        {@render h2("Changes and contact", 6)}
        <p>
          If this policy changes, we will post the new version here with a new
          date. Send questions to <a href="mailto:{contact}">{contact}</a>.
        </p>
      </section>
    </article>
  </div>
</div>

<style>
  /* The reset strips list bullets; legal lists keep them so items read as a list. */
  .legal ul {
    margin: 0.75em 0;
    padding-left: 1.25rem;
    list-style: disc;
  }
  .legal li {
    margin: 0.4em 0;
  }
  .legal li::marker {
    color: var(--color-subtle);
  }
  .legal dd > p {
    margin: 0;
  }
</style>
