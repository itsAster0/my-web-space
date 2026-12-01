<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { color, font } from "$lib/tokens.stylex";
  import { ui } from "$lib/vitapmate/ui";
  import PhoneDemo from "$lib/vitapmate/PhoneDemo.svelte";
  import SkipCalculator from "$lib/vitapmate/SkipCalculator.svelte";
  import ThemePicker from "$lib/vitapmate/ThemePicker.svelte";
  import WrappedStory from "$lib/vitapmate/WrappedStory.svelte";
  import MorphShape from "$lib/vitapmate/MorphShape.svelte";

  const play =
    "https://play.google.com/store/apps/details?id=com.vitap_pal.app";
  const repo = "https://github.com/itsAster0/vitap-mate";

  const shots = [
    {
      src: "timetable",
      alt: "Today's classes with rooms and a countdown to the next one",
    },
    {
      src: "attendance",
      alt: "Attendance for each course with a 75% calculator",
    },
    { src: "marks", alt: "Marks for every assessment" },
    { src: "planner", alt: "Grade planner for a target CGPA" },
    {
      src: "outing",
      alt: "Outing requests applied and cancelled in the app",
    },
    { src: "wrapped", alt: "Semester Wrapped story" },
  ];

  const groups = [
    {
      title: "Classes",
      lobes: 9,
      items: [
        "Today's classes with room numbers, attendance, and a countdown to each class.",
        "Attendance per course, with a calendar of every class.",
        "How many classes you can miss or must attend to stay at 75%.",
        "Course pages with classes, files, and the course plan.",
      ],
    },
    {
      title: "Exams and results",
      lobes: 4,
      items: [
        "Exam dates, times, venues, and seats in order.",
        "Every assessment and the total for each course.",
        "Grade history, CGPA, and the grades needed for a target CGPA.",
      ],
    },
    {
      title: "Campus",
      lobes: 6,
      items: [
        "The academic calendar with holidays, exam days, and changed working days.",
        "Apply for, cancel, and open general and weekend outings.",
        "Biometric in and out times for any day.",
      ],
    },
    {
      title: "Around the app",
      lobes: 12,
      items: [
        "Notifications when VTOP updates.",
        "Sign-in codes filled in from Gmail or a forwarding address.",
        "Home-screen widget and Android 16 lock-screen updates.",
        "Export your timetable and grades as a PDF.",
      ],
    },
  ];
  let hovered = $state<string | null>(null);

  const steps = [
    {
      title: "Direct by default",
      text: "The app signs in to VTOP directly and keeps your pages on your phone.",
    },
    {
      title: "Optional relay",
      text: "On a slow network, you can route the same requests through our relay. It forwards pages without storing them.",
    },
    {
      title: "It asks first",
      text: "Before the app sends your VTOP session off the phone, it asks you and names where it goes.",
    },
  ];

  const draw = stylex.keyframes({
    from: { strokeDashoffset: 1 },
    to: { strokeDashoffset: 0 },
  });
  const reveal = stylex.keyframes({
    from: { clipPath: "inset(0 0 0 100%)", opacity: 0 },
  });
  const pop = stylex.keyframes({
    from: { opacity: 0, transform: "scale(0.6)" },
  });
  const ease = "cubic-bezier(0.16, 1, 0.3, 1)";
  const still = "@media (prefers-reduced-motion: reduce)";
  const wide = "@media (min-width: 56rem)";

  const s = stylex.create({
    // Hero
    hero: {
      display: "grid",
      gridTemplateColumns: { default: "1fr", [wide]: "1fr 1fr" },
      alignItems: "center",
      gap: { default: 32, [wide]: 48 },
      paddingTop: { default: 32, [wide]: 56 },
    },
    tagline: { display: "flex", flexWrap: "wrap", gap: 8 },
    h1: {
      marginTop: 20,
      fontSize: "clamp(1.875rem, 6vw, 2.75rem)",
      fontWeight: 600,
      letterSpacing: "-0.025em",
      lineHeight: 1.12,
      color: color["--color-fg"],
      textWrap: "balance",
    },
    sub: {
      marginTop: 16,
      maxWidth: "38ch",
      fontSize: "1rem",
      color: color["--color-muted"],
    },
    actions: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 12,
      marginTop: 28,
    },
    btnIcon: { width: 16, height: 16, fill: "currentColor" },
    note: { marginTop: 14 },

    // The phone and the places it talks to, drawn to scale with the stage.
    stage: {
      position: "relative",
      width: "100%",
      maxWidth: "27rem",
      marginInline: "auto",
      aspectRatio: "360 / 440",
      containerType: "inline-size",
    },
    paths: {
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      overflow: "visible",
      fill: "none",
      strokeWidth: 2,
      strokeLinecap: "round",
    },
    solid: {
      stroke: color["--color-muted"],
      strokeDasharray: 1,
      animationName: { default: draw, [still]: "none" },
      animationDuration: "0.9s",
      animationTimingFunction: ease,
      animationFillMode: "both",
    },
    dash: { stroke: color["--color-link"], strokeDasharray: "6 7" },
    branches: {
      animationName: { default: reveal, [still]: "none" },
      animationDuration: "0.8s",
      animationDelay: "0.45s",
      animationTimingFunction: ease,
      animationFillMode: "both",
    },
    pulse: {
      fill: color["--color-link"],
      display: { default: null, [still]: "none" },
    },
    node: {
      position: "absolute",
      paddingBlock: "1.8cqw",
      paddingInline: "2.8cqw",
      borderRadius: "1.6cqw",
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border-strong"],
      backgroundColor: color["--color-card"],
      color: color["--color-fg"],
      fontFamily: font["--font-mono"],
      fontSize: "3.4cqw",
      lineHeight: 1,
      whiteSpace: "nowrap",
    },
    late: {
      animationName: { default: pop, [still]: "none" },
      animationDuration: "0.6s",
      animationDelay: "0.55s",
      animationTimingFunction: ease,
      animationFillMode: "both",
    },
    vtop: { left: "3%", top: "4%" },
    ext: { right: "1%", top: "27%" },
    ai: { right: "3%", top: "78%" },
    ask: {
      right: "2%",
      top: "52%",
      borderColor: `color-mix(in srgb, ${color["--color-link"]} 50%, transparent)`,
      backgroundColor: `color-mix(in srgb, ${color["--color-link"]} 12%, ${color["--color-bg"]})`,
      color: color["--color-link"],
      fontSize: "3cqw",
      animationDelay: "0.7s",
    },

    // Sections
    section: {
      marginTop: { default: 64, [wide]: 88 },
      paddingTop: 20,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
    },
    head: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      gap: 16,
    },
    h2: {
      fontSize: "1.25rem",
      fontWeight: 600,
      letterSpacing: "-0.01em",
      lineHeight: 1.3,
      color: color["--color-fg"],
      textWrap: "balance",
    },
    lede: { marginTop: 8, maxWidth: "52ch", color: color["--color-muted"] },
    body: { marginTop: 28 },

    strip: {
      display: "flex",
      gap: 12,
      marginTop: 28,
      paddingBottom: 12,
      overflowX: "auto",
      scrollSnapType: "x mandatory",
      scrollbarWidth: "thin",
      scrollbarColor: `${color["--color-border-strong"]} transparent`,
      borderRadius: 4,
    },
    shot: {
      flexShrink: 0,
      width: "min(56vw, 12.5rem)",
      height: "auto",
      borderRadius: 12,
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: color["--color-border-strong"],
      scrollSnapAlign: "start",
    },

    groups: {
      display: "grid",
      gridTemplateColumns: {
        default: "1fr",
        "@media (min-width: 48rem)": "1fr 1fr",
      },
      gap: "36px 48px",
      marginTop: 28,
    },
    h3: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      paddingBottom: 8,
      fontSize: "0.9375rem",
      fontWeight: 600,
      color: color["--color-fg"],
    },
    item: {
      paddingBlock: 10,
      borderTopWidth: 1,
      borderTopStyle: "solid",
      borderTopColor: color["--color-border"],
      color: color["--color-muted"],
    },

    yours: {
      display: "grid",
      gridTemplateColumns: { default: "1fr", [wide]: "1.3fr 1fr" },
      gap: { default: 40, [wide]: 64 },
      alignItems: "start",
    },
    picker: { marginTop: 24 },
    cap: {
      marginTop: 14,
      marginInline: "auto",
      maxWidth: "17rem",
      textAlign: "center",
      fontSize: "0.8125rem",
      color: color["--color-subtle"],
    },

    route: {
      display: "grid",
      gridTemplateColumns: { default: "1fr", [wide]: "repeat(3, 1fr)" },
      gap: { default: 20, [wide]: 24 },
      marginTop: 28,
    },
    stop: {
      paddingTop: 12,
      borderTopWidth: 2,
      borderTopStyle: "solid",
      borderTopColor: color["--color-muted"],
    },
    // Dashed: the session only takes these roads if you choose them.
    stopDashed: {
      borderTopStyle: "dashed",
      borderTopColor: color["--color-link"],
    },
    stopTitle: {
      display: "flex",
      alignItems: "baseline",
      gap: 8,
      fontSize: "0.9375rem",
      fontWeight: 600,
      color: color["--color-fg"],
    },
    stopText: { marginTop: 4, maxWidth: "40ch", color: color["--color-muted"] },
    connected: {
      display: "grid",
      gridTemplateColumns: { default: "1fr", [wide]: "1fr 1fr" },
      gap: 12,
      marginTop: 32,
    },
    panel: { paddingBlock: 16, paddingInline: 18 },
    panelText: { marginTop: 6, color: color["--color-muted"] },
    more: { marginTop: 20, color: color["--color-muted"] },

    close: {
      display: "grid",
      gridTemplateColumns: { default: "1fr", [wide]: "1fr auto" },
      alignItems: "center",
      gap: 32,
      marginTop: 28,
    },
    closeMain: {
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      gap: 16,
    },
    icon: {
      borderRadius: 14,
      transform: "rotate(-6deg)",
      boxShadow: "0 12px 24px -14px rgb(0 0 0 / 0.8)",
    },
    qr: {
      display: { default: "none", [wide]: "block" },
      textAlign: "center",
    },
    qrImg: {
      width: 144,
      height: 144,
      padding: 12,
      backgroundColor: "#fff",
      borderRadius: 8,
    },
    qrCap: { marginTop: 10 },
  });
</script>

<svelte:head>
  <title>Vitap Mate · Your VTOP, saved on your phone</title>
  <meta
    name="description"
    content="Timetable, attendance, marks, exams and outings for VIT-AP students, saved on the phone so they open with no signal."
  />
  <meta property="og:title" content="Vitap Mate" />
  <meta
    property="og:description"
    content="Your VTOP timetable, attendance, marks, exams and outings, saved on your phone."
  />
  <meta
    property="og:image"
    content="https://aster0.dev/vitapmate/timetable.webp"
  />
</svelte:head>

{#snippet playButton()}
  <a href={play} rel="noopener" {...stylex.attrs(ui.button, ui.focus)}>
    <svg viewBox="0 0 24 24" aria-hidden="true" {...stylex.attrs(s.btnIcon)}
      ><path
        d="M4.6 2.6c-.4.3-.6.8-.6 1.4v16c0 .6.2 1.1.6 1.4L13.7 12 4.6 2.6Zm10.4 8.1 2.6-2.6L6.2 1.6c-.3-.2-.7-.2-1-.1l9.8 9.2Zm0 2.6-9.8 9.2c.3.1.7.1 1-.1l11.4-6.5-2.6-2.6Zm3.9-4.5L16.3 12l2.6 3.2 2.3-1.3c.9-.5.9-1.9 0-2.4l-2.3-1.3Z"
      /></svg
    >
    Get it on Google Play
  </a>
{/snippet}

{#snippet head(title: string, n: number)}
  <div {...stylex.attrs(s.head)}>
    <h2 {...stylex.attrs(s.h2)}>{title}</h2>
    <!-- Sections count in hex, like the rest of the site. -->
    <span aria-hidden="true" {...stylex.attrs(ui.mono)}
      >0x{n.toString(16).padStart(2, "0")}</span
    >
  </div>
{/snippet}

<section {...stylex.attrs(s.hero)}>
  <div>
    <div {...stylex.attrs(s.tagline)}>
      <span {...stylex.attrs(ui.mono)}>android · open source · unofficial</span>
    </div>
    <h1 {...stylex.attrs(s.h1)}>Your VTOP, saved on your phone.</h1>
    <p {...stylex.attrs(s.sub)}>
      Timetable, attendance, marks, exams and outings for VIT-AP students. Pages
      open with no signal, and the app asks before your VTOP session leaves the
      phone.
    </p>
    <div {...stylex.attrs(s.actions)}>
      {@render playButton()}
      <a href={repo} rel="noopener" {...stylex.attrs(ui.link, ui.focus)}
        >Source code</a
      >
    </div>
    <p {...stylex.attrs(ui.mono, s.note)}>com.vitap_pal.app</p>
  </div>

  <div {...stylex.attrs(s.stage)}>
    <svg viewBox="0 0 360 440" aria-hidden="true" {...stylex.attrs(s.paths)}>
      <path
        d="M58 60 V150 Q58 164 72 164 H96"
        pathLength="1"
        {...stylex.attrs(s.solid)}
      />
      <g {...stylex.attrs(s.branches)}>
        <path
          d="M262 182 H282 Q296 182 296 168 V153"
          {...stylex.attrs(s.dash)}
        />
        <path
          d="M262 322 H282 Q296 322 296 336 V344"
          {...stylex.attrs(s.dash)}
        />
      </g>
      <circle r="4" {...stylex.attrs(s.pulse)}>
        <animateMotion
          dur="2.6s"
          repeatCount="indefinite"
          path="M58 60 V150 Q58 164 72 164 H96"
        />
      </circle>
    </svg>
    <span aria-hidden="true" {...stylex.attrs(s.node, s.vtop)}>VTOP</span>
    <span aria-hidden="true" {...stylex.attrs(s.node, s.late, s.ext)}
      >Extension</span
    >
    <span aria-hidden="true" {...stylex.attrs(s.node, s.late, s.ai)}
      >AI keys</span
    >
    <span aria-hidden="true" {...stylex.attrs(s.node, s.late, s.ask)}
      >asks first</span
    >
    <PhoneDemo />
  </div>
</section>

<section {...stylex.attrs(s.section)}>
  {@render head("Every page opens from your phone.", 1)}
  <p {...stylex.attrs(s.lede)}>
    The app saves each VTOP page on your phone so it opens right away, even
    without signal in a lecture hall.
  </p>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    tabindex="0"
    role="region"
    aria-label="App screenshots"
    {...stylex.attrs(s.strip, ui.focus)}
  >
    {#each shots as shot (shot.src)}
      <img
        src="/vitapmate/{shot.src}.webp"
        alt={shot.alt}
        width="540"
        height="960"
        loading="lazy"
        {...stylex.attrs(s.shot)}
      />
    {/each}
  </div>
</section>

<section {...stylex.attrs(s.section)}>
  {@render head("Know before you skip.", 2)}
  <p {...stylex.attrs(s.lede)}>
    Try the attendance calculator. Mark classes skipped or attended to see where
    your percentage lands.
  </p>
  <div {...stylex.attrs(s.body)}><SkipCalculator /></div>
</section>

<section {...stylex.attrs(s.section)}>
  {@render head("What it does", 3)}
  <div {...stylex.attrs(s.groups)}>
    {#each groups as g (g.title)}
      <div
        role="group"
        aria-labelledby="g-{g.lobes}"
        onpointerenter={() => (hovered = g.title)}
        onpointerleave={() => (hovered = null)}
      >
        <h3 id="g-{g.lobes}" {...stylex.attrs(s.h3)}>
          <MorphShape lobes={g.lobes} active={hovered === g.title} />{g.title}
        </h3>
        <ul>
          {#each g.items as item (item)}
            <li {...stylex.attrs(s.item)}>{item}</li>
          {/each}
        </ul>
      </div>
    {/each}
  </div>
</section>

<section {...stylex.attrs(s.section)}>
  {@render head("Choose a theme.", 4)}
  <div {...stylex.attrs(s.yours)}>
    <div>
      <p {...stylex.attrs(s.lede)}>
        Four accent colours with light, dark, or pure black backgrounds,
        matching the app's Appearance settings. Pick one to update the sample
        screens on this page.
      </p>
      <div {...stylex.attrs(s.picker)}><ThemePicker /></div>
    </div>
    <div>
      <WrappedStory />
      <p {...stylex.attrs(s.cap)}>
        Semester Wrapped turns a finished semester into a story you can share.
      </p>
    </div>
  </div>
</section>

<section {...stylex.attrs(s.section)}>
  {@render head("It asks before it sends your session.", 5)}
  <ol {...stylex.attrs(s.route)}>
    {#each steps as step, i (step.title)}
      <li {...stylex.attrs(s.stop, i > 0 && s.stopDashed)}>
        <h3 {...stylex.attrs(s.stopTitle)}>
          <span aria-hidden="true" {...stylex.attrs(ui.mono)}>0{i + 1}</span>
          {step.title}
        </h3>
        <p {...stylex.attrs(s.stopText)}>{step.text}</p>
      </li>
    {/each}
  </ol>

  <div {...stylex.attrs(s.connected)}>
    <div {...stylex.attrs(ui.card, s.panel)}>
      <h3 {...stylex.attrs(s.h3)}>Browser extension</h3>
      <p {...stylex.attrs(s.panelText)}>
        Scan a code in the app to pair it. Your browser signs in to VTOP only
        after you approve it on your phone.
      </p>
    </div>
    <div {...stylex.attrs(ui.card, s.panel)}>
      <h3 {...stylex.attrs(s.h3)}>AI assistants</h3>
      <p {...stylex.attrs(s.panelText)}>
        Make a key in the app, and Claude or another assistant can read your
        timetable, attendance and marks over MCP. Outing changes still need your
        approval, and you can remove a key at any time.
      </p>
    </div>
  </div>
  <p {...stylex.attrs(s.more)}>
    The details are in the <a
      href="/vitapmate/privacy"
      {...stylex.attrs(ui.link, ui.focus)}>privacy policy</a
    >.
  </p>
</section>

<section {...stylex.attrs(s.section)}>
  {@render head("Get Vitap Mate", 6)}
  <div {...stylex.attrs(s.close)}>
    <div {...stylex.attrs(s.closeMain)}>
      <img
        src="/vitapmate/icon.png"
        alt=""
        width="64"
        height="64"
        {...stylex.attrs(s.icon)}
      />
      {@render playButton()}
      <a href={repo} rel="noopener" {...stylex.attrs(ui.link, ui.focus)}
        >The code is public on GitHub</a
      >
    </div>
    <figure {...stylex.attrs(s.qr)}>
      <img
        src="/vitapmate/play-qr.svg"
        alt="QR code for Vitap Mate on Google Play"
        width="144"
        height="144"
        {...stylex.attrs(s.qrImg)}
      />
      <figcaption {...stylex.attrs(ui.mono, s.qrCap)}>
        Scan with your phone's camera
      </figcaption>
    </figure>
  </div>
</section>
