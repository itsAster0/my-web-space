<script lang="ts">
  import * as stylex from "@stylexjs/stylex";
  import { onMount } from "svelte";
  import { fly, fade } from "svelte/transition";
  import { cubicOut } from "svelte/easing";
  import { phoneVars } from "./theme.svelte";

  const tabs = [
    {
      id: "today",
      label: "Today",
      icon: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
    },
    {
      id: "attendance",
      label: "Attendance",
      icon: "M9 12l2 2 4-4M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
    },
    { id: "marks", label: "Marks", icon: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
    {
      id: "outing",
      label: "Outing",
      icon: "M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
    },
  ] as const;
  type Tab = (typeof tabs)[number]["id"];
  let tab = $state<Tab>("today");
  const index = $derived(tabs.findIndex((t) => t.id === tab));

  // The Next card's countdown ticks like the app's.
  const start = 19 * 60 + 18;
  let left = $state(start);
  const clock = $derived(
    `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`,
  );
  onMount(() => {
    const t = setInterval(() => (left = left > 0 ? left - 1 : start), 1000);
    return () => clearInterval(t);
  });

  const courses = [
    { name: "Computer Networks", pct: 79 },
    { name: "Operating Systems", pct: 86 },
    { name: "Compiler Design", pct: 74 },
    { name: "Software Engineering", pct: 81 },
  ];
  const marks = [
    { name: "CAT-1", got: "13.5", of: 15 },
    { name: "Quiz 1", got: "9", of: 10 },
    { name: "Assignment 1", got: "8", of: 10 },
  ];

  function keys(e: KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    tab = next.id;
    document.getElementById(`pt-${next.id}`)?.focus();
  }

  const s = stylex.create({
    phone: {
      position: "absolute",
      left: "26.5%",
      top: "11%",
      width: "46.5%",
      height: "88%",
      display: "flex",
      flexDirection: "column",
      backgroundColor: "var(--ph-bg)",
      borderWidth: "1.8cqw",
      borderStyle: "solid",
      borderColor: "var(--ph-frame)",
      borderRadius: "9cqw",
      paddingTop: "3.2cqw",
      paddingInline: "3.2cqw",
      paddingBottom: "2cqw",
      color: "var(--ph-fg)",
      fontFamily: "system-ui, sans-serif",
      lineHeight: 1.5,
      boxShadow: "0 30px 50px -24px rgb(0 0 0 / 0.7)",
      transition: "background-color 300ms, color 300ms, border-color 300ms",
    },
    status: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      fontSize: "3cqw",
      fontWeight: 600,
      marginBottom: "2.4cqw",
    },
    sample: {
      fontSize: "2.3cqw",
      paddingBlock: "0.5cqw",
      paddingInline: "1.6cqw",
      borderRadius: 999,
      backgroundColor: "var(--ph-track)",
      color: "var(--ph-muted)",
    },
    screen: { position: "relative", flexGrow: 1, minHeight: 0 },
    view: { position: "absolute", inset: 0 },
    h: {
      fontSize: "7cqw",
      fontWeight: 800,
      letterSpacing: "-0.03em",
      lineHeight: 1,
    },
    date: { fontSize: "2.8cqw", color: "var(--ph-muted)", marginTop: "1.2cqw" },
    dayline: { display: "flex", gap: "1cqw", marginBlock: "2.4cqw" },
    seg: {
      flexGrow: 1,
      height: "1.2cqw",
      borderRadius: 9,
      backgroundColor: "var(--ph-track)",
    },
    segNow: { flexGrow: 1.6, backgroundColor: "var(--ph-a)" },
    next: {
      backgroundColor: "var(--ph-card)",
      borderRadius: "5.5cqw",
      padding: "3cqw",
    },
    tag: {
      display: "inline-block",
      fontSize: "2.6cqw",
      fontWeight: 700,
      backgroundColor: "var(--ph-a)",
      color: "#1b1b21",
      borderRadius: "1.6cqw",
      paddingBlock: "0.8cqw",
      paddingInline: "1.8cqw",
    },
    cname: {
      marginTop: "2.2cqw",
      fontSize: "4cqw",
      fontWeight: 700,
      lineHeight: 1.15,
    },
    ctime: {
      marginTop: "1.2cqw",
      fontSize: "2.7cqw",
      color: "var(--ph-muted)",
    },
    row: {
      display: "flex",
      alignItems: "center",
      gap: "1.4cqw",
      marginTop: "2.4cqw",
    },
    att: {
      display: "inline-flex",
      alignItems: "center",
      gap: "1.2cqw",
      paddingBlock: "1cqw",
      paddingLeft: "1.2cqw",
      paddingRight: "2.2cqw",
      borderRadius: 999,
      backgroundColor: "var(--ph-bg)",
      color: "var(--ph-good)",
      fontSize: "2.8cqw",
      fontWeight: 700,
    },
    ring: {
      width: "3cqw",
      height: "3cqw",
      borderRadius: "50%",
      borderWidth: "0.7cqw",
      borderStyle: "solid",
      borderTopColor: "var(--ph-good)",
      borderBottomColor: "var(--ph-good)",
      borderLeftColor: "var(--ph-good)",
      borderRightColor: "var(--ph-track)",
    },
    count: {
      marginTop: "2.2cqw",
      fontSize: "2.9cqw",
      color: "var(--ph-muted)",
    },
    clock: {
      display: "block",
      fontSize: "7.6cqw",
      fontWeight: 800,
      letterSpacing: "-0.04em",
      lineHeight: 1,
      color: "var(--ph-fg)",
      fontVariantNumeric: "tabular-nums",
    },
    list: { marginTop: "3cqw", display: "grid", gap: "1.6cqw" },
    item: {
      display: "grid",
      gridTemplateColumns: "1fr auto",
      gap: "1cqw 2cqw",
      alignItems: "center",
      backgroundColor: "var(--ph-card)",
      borderRadius: "3.6cqw",
      paddingBlock: "2.6cqw",
      paddingInline: "3cqw",
      fontSize: "3cqw",
    },
    lname: { fontWeight: 600, lineHeight: 1.2 },
    pct: {
      fontWeight: 800,
      color: "var(--ph-good)",
      fontVariantNumeric: "tabular-nums",
    },
    low: { color: "var(--ph-bad)" },
    bar: {
      gridColumn: "1 / -1",
      height: "1cqw",
      borderRadius: 9,
      backgroundColor: "var(--ph-track)",
      overflow: "hidden",
    },
    fill: {
      display: "block",
      height: "100%",
      backgroundColor: "var(--ph-good)",
      borderRadius: "inherit",
    },
    fillLow: { backgroundColor: "var(--ph-bad)" },
    score: {
      fontWeight: 800,
      fontSize: "3.6cqw",
      fontVariantNumeric: "tabular-nums",
    },
    of: { fontWeight: 500, color: "var(--ph-muted)", fontSize: "2.6cqw" },
    total: {
      marginTop: "3.6cqw",
      fontSize: "8cqw",
      fontWeight: 800,
      letterSpacing: "-0.04em",
      lineHeight: 1,
    },
    totalNote: {
      fontSize: "2.8cqw",
      fontWeight: 500,
      letterSpacing: 0,
      color: "var(--ph-muted)",
    },
    out: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "2cqw",
      marginTop: "2.4cqw",
      backgroundColor: "var(--ph-card)",
      borderRadius: "3.6cqw",
      padding: "3cqw",
      fontSize: "2.8cqw",
    },
    outFirst: { marginTop: "3.4cqw" },
    outName: { display: "block", fontSize: "3.2cqw" },
    outWhen: { color: "var(--ph-muted)" },
    badge: {
      fontStyle: "normal",
      fontWeight: 700,
      fontSize: "2.5cqw",
      paddingBlock: "0.8cqw",
      paddingInline: "1.8cqw",
      borderRadius: 999,
    },
    ok: { backgroundColor: "var(--ph-okbg)", color: "var(--ph-okfg)" },
    wait: { backgroundColor: "var(--ph-waitbg)", color: "var(--ph-waitfg)" },
    apply: {
      display: "block",
      marginTop: "3.4cqw",
      textAlign: "center",
      backgroundColor: "var(--ph-a)",
      color: "#1b1b21",
      fontWeight: 700,
      fontSize: "3.2cqw",
      borderRadius: 999,
      padding: "2.4cqw",
    },
    navbar: {
      position: "relative",
      display: "grid",
      gridTemplateColumns: "repeat(4, 1fr)",
      marginTop: "2cqw",
      marginInline: "-1.2cqw",
      outlineStyle: "none",
    },
    ind: {
      position: "absolute",
      top: "0.4cqw",
      left: 0,
      width: "25%",
      height: "6.4cqw",
      display: "flex",
      justifyContent: "center",
      transition: {
        default: "transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
        "@media (prefers-reduced-motion: reduce)": "none",
      },
    },
    indPill: {
      width: "11cqw",
      height: "100%",
      borderRadius: 999,
      backgroundColor: "color-mix(in srgb, var(--ph-a) 32%, var(--ph-bg))",
    },
    tab: {
      position: "relative",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "0.8cqw",
      paddingTop: "1.6cqw",
      paddingBottom: "0.6cqw",
      color: "var(--ph-muted)",
      fontSize: "2cqw",
      fontWeight: 600,
      letterSpacing: "-0.02em",
      cursor: "pointer",
      borderRadius: "3cqw",
      outlineStyle: { default: "none", ":focus-visible": "solid" },
      outlineWidth: 2,
      outlineColor: "#4493f8",
      outlineOffset: 0,
    },
    tabOn: { color: "var(--ph-fg)" },
    icon: {
      width: "4.2cqw",
      height: "4.2cqw",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2.2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    },
    iconOn: { stroke: "var(--ph-a)" },
  });
</script>

<div style={phoneVars()} {...stylex.attrs(s.phone)}>
  <div {...stylex.attrs(s.status)}>
    <span>9:41</span><span {...stylex.attrs(s.sample)}>Sample</span>
  </div>

  <div
    id="phone-panel"
    role="tabpanel"
    aria-labelledby="pt-{tab}"
    {...stylex.attrs(s.screen)}
  >
    {#key tab}
      <div
        in:fly={{ y: 14, duration: 380, easing: cubicOut }}
        out:fade={{ duration: 120 }}
        {...stylex.attrs(s.view)}
      >
        {#if tab === "today"}
          <div {...stylex.attrs(s.h)}>Today</div>
          <div {...stylex.attrs(s.date)}>Tuesday, 17 November</div>
          <div {...stylex.attrs(s.dayline)}>
            <i {...stylex.attrs(s.seg, s.segNow)}></i>
            {#each [1, 2, 3, 4] as n (n)}<i {...stylex.attrs(s.seg)}></i>{/each}
          </div>
          <div {...stylex.attrs(s.next)}>
            <span {...stylex.attrs(s.tag)}>Next</span>
            <div {...stylex.attrs(s.cname)}>
              Introduction to Computer Networks
            </div>
            <div {...stylex.attrs(s.ctime)}>2:00 PM · 513 CB</div>
            <div {...stylex.attrs(s.row)}>
              <span {...stylex.attrs(s.att)}
                ><b {...stylex.attrs(s.ring)}></b>79%</span
              ><span {...stylex.attrs(s.sample)}>Sample</span>
            </div>
            <div {...stylex.attrs(s.count)}>
              <strong {...stylex.attrs(s.clock)}>{clock}</strong> until it starts
            </div>
          </div>
        {:else if tab === "attendance"}
          <div {...stylex.attrs(s.h)}>Attendance</div>
          <div {...stylex.attrs(s.date)}>4 courses this semester</div>
          <ul {...stylex.attrs(s.list)}>
            {#each courses as c (c.name)}
              <li {...stylex.attrs(s.item)}>
                <span {...stylex.attrs(s.lname)}>{c.name}</span>
                <span {...stylex.attrs(s.pct, c.pct < 75 && s.low)}
                  >{c.pct}%</span
                >
                <span {...stylex.attrs(s.bar)}
                  ><i
                    style="width:{c.pct}%"
                    {...stylex.attrs(s.fill, c.pct < 75 && s.fillLow)}
                  ></i></span
                >
              </li>
            {/each}
          </ul>
        {:else if tab === "marks"}
          <div {...stylex.attrs(s.h)}>Marks</div>
          <div {...stylex.attrs(s.date)}>Computer Networks</div>
          <ul {...stylex.attrs(s.list)}>
            {#each marks as m (m.name)}
              <li {...stylex.attrs(s.item)}>
                <span {...stylex.attrs(s.lname)}>{m.name}</span>
                <span {...stylex.attrs(s.score)}
                  >{m.got}<small {...stylex.attrs(s.of)}> / {m.of}</small></span
                >
              </li>
            {/each}
          </ul>
          <div {...stylex.attrs(s.total)}>
            30.5 <small {...stylex.attrs(s.totalNote)}>of 35 so far</small>
          </div>
        {:else}
          <div {...stylex.attrs(s.h)}>Outing</div>
          <div {...stylex.attrs(s.date)}>Your requests</div>
          <div {...stylex.attrs(s.out, s.outFirst)}>
            <div>
              <b {...stylex.attrs(s.outName)}>Weekend outing</b><span
                {...stylex.attrs(s.outWhen)}>Sat 22 Nov · 2:00 PM</span
              >
            </div>
            <em {...stylex.attrs(s.badge, s.ok)}>Approved</em>
          </div>
          <div {...stylex.attrs(s.out)}>
            <div>
              <b {...stylex.attrs(s.outName)}>General outing</b><span
                {...stylex.attrs(s.outWhen)}>Tue 25 Nov · 5:30 PM</span
              >
            </div>
            <em {...stylex.attrs(s.badge, s.wait)}>Pending</em>
          </div>
          <span {...stylex.attrs(s.apply)}>Apply</span>
        {/if}
      </div>
    {/key}
  </div>

  <div
    role="tablist"
    aria-label="Sample app screens"
    tabindex="-1"
    onkeydown={keys}
    {...stylex.attrs(s.navbar)}
  >
    <span
      style="transform: translateX({index * 100}%)"
      aria-hidden="true"
      {...stylex.attrs(s.ind)}><span {...stylex.attrs(s.indPill)}></span></span
    >
    {#each tabs as t (t.id)}
      <button
        id="pt-{t.id}"
        role="tab"
        aria-selected={tab === t.id}
        aria-controls="phone-panel"
        tabindex={tab === t.id ? 0 : -1}
        onclick={() => (tab = t.id)}
        {...stylex.attrs(s.tab, tab === t.id && s.tabOn)}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          {...stylex.attrs(s.icon, tab === t.id && s.iconOn)}
          ><path d={t.icon} /></svg
        >
        <span>{t.label}</span>
      </button>
    {/each}
  </div>
</div>
