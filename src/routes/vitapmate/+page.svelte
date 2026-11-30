<script lang="ts">
	import { inview } from '$lib/vitapmate/inview';
	import PhoneDemo from '$lib/vitapmate/PhoneDemo.svelte';
	import SkipCalculator from '$lib/vitapmate/SkipCalculator.svelte';
	import ThemePicker from '$lib/vitapmate/ThemePicker.svelte';
	import WrappedStory from '$lib/vitapmate/WrappedStory.svelte';
	import MorphShape from '$lib/vitapmate/MorphShape.svelte';

	const play = 'https://play.google.com/store/apps/details?id=com.vitap_pal.app';
	const repo = 'https://github.com/itsAster0/vitap-mate';

	const shots = [
		{ src: 'timetable', alt: "Today's classes with rooms and a countdown to the next one" },
		{ src: 'attendance', alt: 'Attendance for each course with a 75% calculator' },
		{ src: 'marks', alt: 'Marks for every assessment' },
		{ src: 'planner', alt: 'Grade planner for a target CGPA' },
		{ src: 'outing', alt: 'Outing requests, applied and cancelled from the app' },
		{ src: 'wrapped', alt: 'Semester Wrapped story' }
	];

	const groups = [
		{
			title: 'Classes',
			lobes: 9,
			items: [
				"Today's classes with the room, your attendance and a countdown to each one.",
				'Attendance per course, with a calendar of every class.',
				'How many classes you can miss, or must attend, to stay at 75%.',
				'Course pages with classes, files and the course plan.'
			]
		},
		{
			title: 'Exams and results',
			lobes: 4,
			items: [
				'Exam dates, times, venues and seats, in order.',
				'Every assessment and the total for each course.',
				'Grade history, CGPA and the grades you need for a target.'
			]
		},
		{
			title: 'Campus',
			lobes: 6,
			items: [
				'The academic calendar with holidays, exam days and changed working days.',
				'Apply for, cancel and open general and weekend outings.',
				'Biometric in and out times for any day.'
			]
		},
		{
			title: 'Around the app',
			lobes: 12,
			items: [
				'A notification when something changes on VTOP.',
				'Sign-in codes filled in from Gmail or a forwarding address.',
				'A home-screen widget, and lock-screen updates on Android 16.',
				'Your timetable and grades as a PDF.'
			]
		}
	];
	let hovered = $state<string | null>(null);

	const steps = [
		{
			title: 'Direct, by default',
			text: 'The app signs in to VTOP itself and reads your pages on the phone. They stay there.'
		},
		{
			title: 'A relay, if you pick one',
			text: 'On a slow network you can send the same requests through our relay. It passes pages along and keeps none of them.'
		},
		{
			title: 'It asks first',
			text: 'Before the app sends your VTOP session off the phone, it asks you and names where it goes.'
		}
	];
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
	<meta property="og:image" content="https://aster0.dev/vitapmate/timetable.webp" />
</svelte:head>

{#snippet playButton()}
	<a class="play" href={play} rel="noopener">
		<svg viewBox="0 0 24 24" aria-hidden="true"
			><path
				d="M4.6 2.6c-.4.3-.6.8-.6 1.4v16c0 .6.2 1.1.6 1.4L13.7 12 4.6 2.6Zm10.4 8.1 2.6-2.6L6.2 1.6c-.3-.2-.7-.2-1-.1l9.8 9.2Zm0 2.6-9.8 9.2c.3.1.7.1 1-.1l11.4-6.5-2.6-2.6Zm3.9-4.5L16.3 12l2.6 3.2 2.3-1.3c.9-.5.9-1.9 0-2.4l-2.3-1.3Z"
			/></svg
		>
		<span>Get it on Google Play</span>
	</a>
{/snippet}

<section class="hero">
	<div class="wrap hero-grid">
		<div class="copy">
			<h1>Your VTOP,<br />saved on<br />your phone.</h1>
			<p class="sub">
				Timetable, attendance, marks, exams and outings for VIT-AP students. Pages open with no
				signal, and the app asks before your VTOP session leaves the phone.
			</p>
			{@render playButton()}
			<p class="note">Android · Open source · Unofficial</p>
		</div>

		<div class="stage">
			<div class="blob" aria-hidden="true"></div>
			<svg class="paths" viewBox="0 0 360 440" aria-hidden="true">
				<path class="solid" d="M58 60 V150 Q58 164 72 164 H96" pathLength="1" />
				<g class="branches">
					<path class="dash" d="M262 182 H282 Q296 182 296 168 V153" />
					<path class="dash" d="M262 322 H282 Q296 322 296 336 V344" />
				</g>
				<circle class="pulse" r="5">
					<animateMotion dur="2.6s" repeatCount="indefinite" path="M58 60 V150 Q58 164 72 164 H96" />
				</circle>
			</svg>
			<span class="node vtop" aria-hidden="true">VTOP</span>
			<span class="node ext" aria-hidden="true">Extension</span>
			<span class="node ai" aria-hidden="true">AI keys</span>
			<span class="ask" aria-hidden="true">asks first</span>
			<PhoneDemo />
		</div>
	</div>
</section>

<section class="screens">
	<div class="wrap">
		<h2>Every page opens from your phone.</h2>
		<p class="lede">
			The app saves each VTOP page on your phone, so it opens at once, even with no signal in the
			lecture hall.
		</p>
	</div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="strip" tabindex="0" role="region" aria-label="App screenshots">
		{#each shots as s (s.src)}
			<img src="/vitapmate/{s.src}.webp" alt={s.alt} width="540" height="960" loading="lazy" />
		{/each}
	</div>
</section>

<section class="calc-sec">
	<div class="wrap">
		<h2>Know before you skip.</h2>
		<p class="lede2">
			Try the attendance calculator. Skip or attend a class and watch where the course lands.
		</p>
		<SkipCalculator />
	</div>
</section>

<section class="features">
	<div class="wrap">
		<h2>What it does</h2>
		<div class="groups">
			{#each groups as g (g.title)}
				<div
					class="group"
					role="group"
					onpointerenter={() => (hovered = g.title)}
					onpointerleave={() => (hovered = null)}
				>
					<h3><MorphShape lobes={g.lobes} active={hovered === g.title} />{g.title}</h3>
					<ul>
						{#each g.items as item (item)}
							<li>{item}</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>
	</div>
</section>

<section class="yours">
	<div class="wrap yours-grid">
		<div>
			<h2>Make it yours.</h2>
			<p class="lede">
				Four colours, and light, dark or pure black, like the app's Appearance settings. Pick one and
				this page changes with it.
			</p>
			<ThemePicker />
		</div>
		<div class="wrapped">
			<WrappedStory />
			<p class="cap">Semester Wrapped turns a finished semester into a story you can share.</p>
		</div>
	</div>
</section>

<section class="asks">
	<div class="wrap">
		<h2>It asks before it sends your session.</h2>
		<ol class="route" use:inview>
			{#each steps as s, i (s.title)}
				<li class:dashed={i > 0} style="--i:{i}">
					<span class="dot" aria-hidden="true"></span>
					<h3>{s.title}</h3>
					<p>{s.text}</p>
				</li>
			{/each}
		</ol>

		<div class="connected">
			<div class="panel">
				<h3>Browser extension</h3>
				<p>
					Scan a code in the app to pair it. Your browser signs in to VTOP only after you approve it
					on your phone.
				</p>
			</div>
			<div class="panel">
				<h3>AI assistants</h3>
				<p>
					Make a key in the app, and Claude or another assistant can read your timetable, attendance
					and marks over MCP. Outing changes still need your approval, and you can remove a key at
					any time.
				</p>
			</div>
		</div>
		<p class="more">
			The details are in the <a href="/vitapmate/privacy">privacy policy</a>.
		</p>
	</div>
</section>

<section class="close">
	<div class="wrap close-grid">
		<div class="close-main">
			<img class="icon" src="/vitapmate/icon.png" alt="" width="88" height="88" />
			<h2>Get Vitap Mate</h2>
			{@render playButton()}
			<a class="gh" href={repo} rel="noopener">
				<svg viewBox="0 0 24 24" aria-hidden="true"
					><path
						d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.6.2 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"
					/></svg
				>
				The code is public on GitHub
			</a>
		</div>
		<figure class="qr">
			<img src="/vitapmate/play-qr.svg" alt="QR code for Vitap Mate on Google Play" width="160" height="160" />
			<figcaption>Scan with your phone's camera</figcaption>
		</figure>
	</div>
</section>

<style>
	.wrap {
		max-width: 72rem;
		margin: 0 auto;
		padding: 0 1.25rem;
	}
	h2 {
		margin: 0;
		font-size: clamp(2rem, 6vw, 3.5rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1.02;
		text-wrap: balance;
	}
	h3 {
		margin: 0;
		font-weight: 700;
		letter-spacing: -0.015em;
	}
	section {
		padding: 5rem 0;
	}

	/* Play button: an M3 Expressive pill that squares off when pressed. */
	.play {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		padding: 0.9rem 1.5rem 0.9rem 1.25rem;
		border-radius: 999px;
		background: var(--on-field);
		color: var(--field);
		font-weight: 600;
		font-size: 1rem;
		text-decoration: none;
		box-shadow: 0 6px 18px -8px rgb(0 0 0 / 0.45);
		transition:
			transform 0.35s cubic-bezier(0.16, 1, 0.3, 1),
			border-radius 0.35s cubic-bezier(0.16, 1, 0.3, 1),
			box-shadow 0.25s;
	}
	.play svg {
		width: 1.25rem;
		height: 1.25rem;
		fill: currentColor;
	}
	.play:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 24px -10px rgb(0 0 0 / 0.55);
	}
	.play:active {
		transform: scale(0.95);
		border-radius: 1rem;
	}

	/* Hero */
	.hero {
		position: relative;
		overflow: hidden;
		background: var(--field);
		color: var(--on-field);
		padding: 5.5rem 0 2.5rem;
	}
	.hero-grid {
		display: grid;
		gap: 1.5rem;
	}
	.copy h1 {
		margin: 0;
		font-size: clamp(3rem, 13.5vw, 5.75rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 0.94;
	}
	.sub {
		margin: 1.25rem 0 1.5rem;
		max-width: 34ch;
		font-size: 1.0625rem;
		color: var(--on-field-muted);
	}
	.note {
		margin: 0.875rem 0 0;
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--on-field-muted);
	}
	.stage {
		position: relative;
		width: 100%;
		max-width: 34rem;
		margin: 0 auto;
		aspect-ratio: 360 / 440;
		container-type: inline-size;
	}
	.blob {
		position: absolute;
		left: 36%;
		top: 4%;
		width: 82%;
		aspect-ratio: 1;
		background: color-mix(in srgb, var(--on-field) 12%, var(--field));
		border-radius: 42% 58% 63% 37% / 45% 40% 60% 55%;
		animation: morph 14s ease-in-out infinite alternate;
	}
	@keyframes morph {
		to {
			border-radius: 58% 42% 38% 62% / 52% 61% 39% 48%;
			transform: rotate(8deg);
		}
	}
	.paths {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.paths path {
		fill: none;
		stroke-width: 3;
		stroke-linecap: round;
	}
	.solid {
		stroke: var(--on-field);
		stroke-dasharray: 1;
		animation: draw 0.9s cubic-bezier(0.16, 1, 0.3, 1) both;
	}
	.dash {
		stroke: var(--accent);
		stroke-dasharray: 6 7;
	}
	.branches {
		animation: reveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.45s both;
	}
	.pulse {
		fill: var(--accent);
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes reveal {
		from {
			clip-path: inset(0 0 0 100%);
			opacity: 0;
		}
	}
	.node,
	.ask {
		position: absolute;
		font-size: 3.6cqw;
		font-weight: 700;
		line-height: 1;
		white-space: nowrap;
	}
	.node {
		background: var(--bg);
		color: var(--fg);
		border-radius: 999px;
		padding: 2.6cqw 3.6cqw;
		box-shadow: 0 4px 12px -6px rgb(0 0 0 / 0.35);
	}
	.vtop {
		left: 3%;
		top: 4%;
	}
	.ext {
		right: 1%;
		top: 27%;
	}
	.ai {
		right: 3%;
		top: 78%;
	}
	.ext,
	.ai {
		animation: pop 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.55s both;
	}
	.ask {
		right: 2%;
		top: 52%;
		background: var(--accent);
		color: var(--on-accent);
		border-radius: 999px;
		padding: 2cqw 3cqw;
		font-size: 3.2cqw;
		animation: pop 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.7s both;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.6);
		}
	}

	/* Screens */
	.screens {
		background: var(--deep);
		color: var(--on-deep);
		padding-bottom: 4rem;
	}
	.screens h2 {
		max-width: 14ch;
	}
	.lede {
		max-width: 46ch;
		margin: 1rem 0 2.25rem;
		color: var(--deep-muted);
		font-size: 1.0625rem;
	}
	.strip {
		display: flex;
		gap: 1rem;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scroll-padding-inline: max(1.25rem, calc((100% - 72rem) / 2 + 1.25rem));
		padding: 0 max(1.25rem, calc((100% - 72rem) / 2 + 1.25rem)) 1rem;
		scrollbar-width: thin;
		scrollbar-color: var(--deep-line) transparent;
	}
	.strip img {
		flex: 0 0 auto;
		width: min(68vw, 17rem);
		height: auto;
		border-radius: 1.75rem;
		scroll-snap-align: start;
	}

	/* Calculator */
	.calc-sec {
		background: var(--bg);
	}
	.lede2 {
		max-width: 46ch;
		margin: 1rem 0 2.5rem;
		color: var(--muted);
		font-size: 1.0625rem;
	}

	/* Features */
	.features {
		background: var(--bg2);
	}
	.groups {
		display: grid;
		gap: 2.5rem 3rem;
		margin-top: 2.5rem;
	}
	.group h3 {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-size: 1.5rem;
		padding-bottom: 0.75rem;
		border-bottom: 2px solid var(--fg);
	}
	.group ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.group li {
		padding: 0.875rem 0;
		border-bottom: 1px solid var(--outline);
		color: var(--muted);
		max-width: 60ch;
	}

	/* Make it yours */
	.yours {
		background: var(--deep);
		color: var(--on-deep);
	}
	.yours-grid {
		display: grid;
		gap: 3.5rem;
		align-items: center;
	}
	.cap {
		margin: 1rem auto 0;
		max-width: 20rem;
		text-align: center;
		font-size: 0.875rem;
		color: var(--deep-muted);
	}

	/* Asks first */
	.asks {
		background: var(--soft);
		color: var(--on-soft);
	}
	.asks h2 {
		max-width: 14ch;
	}
	.route {
		list-style: none;
		margin: 2.5rem 0 0;
		padding: 0;
		display: grid;
	}
	.route li {
		position: relative;
		padding: 0 0 2rem 2.5rem;
		margin-left: 0.6rem;
	}
	/* The line between stops draws itself when the route scrolls into view. */
	.route li::before {
		content: '';
		position: absolute;
		left: -1.5px;
		top: 0.5rem;
		bottom: -0.5rem;
		border-left: 3px solid var(--on-soft);
		transform-origin: top;
		transform: scaleY(0);
		transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1) calc(var(--i) * 0.35s);
	}
	.route li.dashed::before {
		border-left-style: dashed;
		border-color: var(--accent);
	}
	.route li:last-child::before {
		display: none;
	}
	.route:global(.seen) li::before {
		transform: none;
	}
	.dot {
		position: absolute;
		left: -0.8rem;
		top: 0.1rem;
		width: 1.3rem;
		height: 1.3rem;
		border-radius: 50%;
		background: var(--on-soft);
		box-shadow: 0 0 0 4px var(--soft);
		transform: scale(0.4);
		transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1) calc(var(--i) * 0.35s);
	}
	.dashed .dot {
		background: var(--accent);
	}
	.route:global(.seen) .dot {
		transform: none;
	}
	.route h3 {
		font-size: 1.375rem;
		line-height: 1.2;
	}
	.route p {
		margin: 0.375rem 0 0;
		max-width: 40ch;
		color: var(--on-soft-muted);
	}
	.connected {
		display: grid;
		gap: 0.75rem;
		margin-top: 3rem;
	}
	.panel {
		background: var(--panel);
		color: var(--on-panel);
		border-radius: 1.75rem;
		padding: 1.5rem 1.75rem;
	}
	.panel h3 {
		font-size: 1.25rem;
		color: var(--panel-accent);
	}
	.panel p {
		margin: 0.5rem 0 0;
		max-width: 46ch;
	}
	.more {
		margin: 1.5rem 0 0;
		color: var(--on-soft-muted);
	}
	.more a {
		color: var(--accent);
		font-weight: 600;
		text-underline-offset: 3px;
	}

	/* Close */
	.close {
		background: var(--field);
		color: var(--on-field);
	}
	.close-grid {
		display: grid;
		gap: 2.5rem;
		justify-items: center;
	}
	.close-main {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 1.25rem;
	}
	.icon {
		border-radius: 1.6rem;
		transform: rotate(-6deg);
		box-shadow: 0 16px 30px -16px rgb(0 0 0 / 0.6);
	}
	.close h2 {
		font-size: clamp(2.5rem, 9vw, 4.5rem);
	}
	.gh {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--on-field);
		font-weight: 600;
		font-size: 0.9375rem;
		text-underline-offset: 4px;
	}
	.gh svg {
		width: 1.125rem;
		height: 1.125rem;
		fill: currentColor;
	}
	.qr {
		display: none;
		margin: 0;
		text-align: center;
	}
	.qr img {
		display: block;
		width: 10rem;
		height: 10rem;
		padding: 1rem;
		background: #fff;
		border-radius: 1.5rem;
		box-shadow: 0 16px 30px -18px rgb(0 0 0 / 0.5);
	}
	.qr figcaption {
		margin-top: 0.75rem;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--on-field-muted);
	}

	@media (min-width: 56rem) {
		.hero {
			padding-top: 6.5rem;
		}
		.hero-grid {
			grid-template-columns: 1.1fr 1fr;
			align-items: center;
			gap: 2rem;
		}
		.groups {
			grid-template-columns: 1fr 1fr;
		}
		.yours-grid {
			grid-template-columns: 1.2fr 1fr;
			gap: 5rem;
		}
		.route {
			grid-template-columns: repeat(3, 1fr);
			gap: 2rem;
		}
		.route li {
			margin-left: 0;
			padding: 2.25rem 0 0;
		}
		.route li::before {
			left: 0.65rem;
			right: -2rem;
			top: -1.5px;
			bottom: auto;
			border-left: 0;
			border-top: 3px solid var(--on-soft);
			transform-origin: left;
			transform: scaleX(0);
		}
		.route li.dashed::before {
			border-top-style: dashed;
			border-color: var(--accent);
		}
		.dot {
			left: 0;
			top: -0.8rem;
		}
		.connected {
			grid-template-columns: 1fr 1fr;
		}
		.close-grid {
			grid-template-columns: 1fr auto;
			align-items: center;
			justify-items: stretch;
		}
		.close-main {
			align-items: flex-start;
			text-align: left;
		}
		.qr {
			display: block;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.solid,
		.branches,
		.ext,
		.ai,
		.ask,
		.blob {
			animation: none;
		}
		.pulse {
			display: none;
		}
		.route li::before,
		.dot {
			transition: none;
		}
	}
</style>
