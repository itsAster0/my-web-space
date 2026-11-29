<script lang="ts">
	import { onMount } from 'svelte';

	const play = 'https://play.google.com/store/apps/details?id=com.vitap_pal.app';
	const repo = 'https://github.com/itsAster0/vitap-mate';

	// The drawn phone's countdown ticks like the app's Next card.
	const start = 19 * 60 + 18;
	let left = $state(start);
	const clock = $derived(
		`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
	);
	onMount(() => {
		const t = setInterval(() => (left = left > 0 ? left - 1 : start), 1000);
		return () => clearInterval(t);
	});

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
			shape: 'cookie',
			items: [
				"Today's classes with the room, your attendance and a countdown to each one.",
				'Attendance per course, with a calendar of every class.',
				'How many classes you can miss, or must attend, to stay at 75%.',
				'Course pages with classes, files and the course plan.'
			]
		},
		{
			title: 'Exams and results',
			shape: 'pill',
			items: [
				'Exam dates, times, venues and seats, in order.',
				'Every assessment and the total for each course.',
				'Grade history, CGPA and the grades you need for a target.'
			]
		},
		{
			title: 'Campus',
			shape: 'arch',
			items: [
				'The academic calendar with holidays, exam days and changed working days.',
				'Apply for, cancel and open general and weekend outings.',
				'Biometric in and out times for any day.'
			]
		},
		{
			title: 'Around the app',
			shape: 'flower',
			items: [
				'A notification when something changes on VTOP.',
				'Sign-in codes filled in from Gmail or a forwarding address.',
				'A home-screen widget, and lock-screen updates on Android 16.',
				'Your timetable and grades as a PDF, your semester as a Wrapped story.'
			]
		}
	];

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

{#snippet playButton(dark: boolean)}
	<a class="play" class:dark href={play} rel="noopener">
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
			{@render playButton(true)}
			<p class="note">Android · Open source · Unofficial</p>
		</div>

		<div class="stage" aria-hidden="true">
			<div class="blob"></div>
			<svg class="paths" viewBox="0 0 360 440">
				<path class="solid" d="M58 60 V150 Q58 164 72 164 H96" pathLength="1" />
				<g class="branches">
					<path class="dash" d="M262 182 H282 Q296 182 296 168 V153" />
					<path class="dash" d="M262 322 H282 Q296 322 296 336 V344" />
				</g>
				<circle class="pulse" r="5">
					<animateMotion
						dur="2.6s"
						repeatCount="indefinite"
						path="M58 60 V150 Q58 164 72 164 H96"
					/>
				</circle>
			</svg>
			<span class="node vtop">VTOP</span>
			<span class="node ext">Extension</span>
			<span class="node ai">AI keys</span>
			<span class="ask">asks first</span>
			<div class="phone">
				<div class="status"><span>9:41</span><span class="cam"></span></div>
				<div class="today">Today</div>
				<div class="date">Tuesday, 17 November</div>
				<div class="dayline"><i></i><i></i><i></i><i></i><i></i></div>
				<div class="next">
					<span class="tag">Next</span>
					<div class="cname">Introduction to Computer Networks</div>
					<div class="ctime">2:00 to 2:50 PM · 513 CB</div>
					<div class="row"><div class="att"><b></b>79%</div><span class="sample">Sample</span></div>
					<div class="count"><strong>{clock}</strong> until it starts</div>
				</div>
			</div>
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

<section class="features">
	<div class="wrap">
		<h2>What it does</h2>
		<div class="groups">
			{#each groups as g (g.title)}
				<div class="group">
					<h3>
						<span class="shape {g.shape}" aria-hidden="true"></span>
						{g.title}
					</h3>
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

<section class="asks">
	<div class="wrap">
		<h2>It asks before it sends your session.</h2>
		<ol class="route">
			{#each steps as s, i (s.title)}
				<li class:dashed={i > 0}>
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
					and marks over MCP. Outing changes still need your approval, and you can remove a key at any time.
				</p>
			</div>
		</div>
		<p class="more">
			The details are in the <a href="/vitapmate/privacy">privacy policy</a>.
		</p>
	</div>
</section>

<section class="source">
	<div class="wrap source-row">
		<div>
			<h2>The code is public.</h2>
			<p>Vitap Mate is open source. You can read what it does with your account on GitHub.</p>
		</div>
		<a class="gh" href={repo} rel="noopener">
			<svg viewBox="0 0 24 24" aria-hidden="true"
				><path
					d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.6.2 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"
				/></svg
			>
			itsAster0/vitap-mate
		</a>
	</div>
</section>

<section class="close">
	<div class="wrap close-inner">
		<img src="/vitapmate/icon.png" alt="" width="88" height="88" />
		<h2>Get Vitap Mate</h2>
		{@render playButton(true)}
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

	/* Play button */
	.play {
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		padding: 0.9rem 1.5rem 0.9rem 1.25rem;
		border-radius: 999px;
		background: #fff;
		color: #1b1b21;
		font-weight: 600;
		font-size: 1rem;
		text-decoration: none;
		box-shadow: 0 6px 18px -8px rgb(27 27 33 / 0.45);
		transition:
			transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
			box-shadow 0.25s;
	}
	.play.dark {
		background: #1b1b21;
		color: #fff;
	}
	.play svg {
		width: 1.25rem;
		height: 1.25rem;
		fill: currentColor;
	}
	.play:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 24px -10px rgb(27 27 33 / 0.55);
	}
	.play:active {
		transform: scale(0.97);
	}

	/* Hero */
	.hero {
		position: relative;
		overflow: hidden;
		background: #c3c0ff;
		color: #1b1b21;
		padding: 5.5rem 0 0;
	}
	.hero-grid {
		display: grid;
		gap: 1rem;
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
		color: #2f2e42;
	}
	.note {
		margin: 0.875rem 0 0;
		font-size: 0.8125rem;
		font-weight: 600;
		color: #464559;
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
		background: #e2dfff;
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
		stroke: #1b1b21;
		stroke-dasharray: 1;
		animation: draw 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0s both;
	}
	.dash {
		stroke: #4d44e3;
		stroke-dasharray: 6 7;
	}
	.branches {
		animation: reveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.45s both;
	}
	.pulse {
		fill: #4d44e3;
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
		to {
			clip-path: inset(0 0 0 0);
			opacity: 1;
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
		background: #fbf9f9;
		color: #1b1b21;
		border-radius: 999px;
		padding: 2.6cqw 3.6cqw;
		box-shadow: 0 4px 12px -6px rgb(27 27 33 / 0.35);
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
		background: #4d44e3;
		color: #fff;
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

	.phone {
		position: absolute;
		left: 26.5%;
		top: 18%;
		width: 46.5%;
		height: 90%;
		background: #121414;
		border: 1.8cqw solid #1b1c1c;
		border-radius: 9cqw;
		padding: 3.5cqw 3.6cqw;
		color: #e3e2e2;
		box-shadow: 0 30px 50px -24px rgb(27 27 33 / 0.6);
	}
	.status {
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-size: 3cqw;
		font-weight: 600;
		margin-bottom: 4cqw;
	}
	.cam {
		width: 3cqw;
		height: 3cqw;
		border-radius: 50%;
		background: #000;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 1.4cqw;
		margin-top: 2.6cqw;
	}
	.row .att {
		margin-top: 0;
	}
	.sample {
		font-size: 2.4cqw;
		padding: 0.6cqw 1.6cqw;
		border-radius: 999px;
		background: #343535;
		color: #c7c6c6;
	}
	.today {
		font-size: 7.4cqw;
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1;
	}
	.date {
		font-size: 2.8cqw;
		color: #c7c6c6;
		margin-top: 1.2cqw;
	}
	.dayline {
		display: flex;
		gap: 1cqw;
		margin: 3cqw 0;
	}
	.dayline i {
		flex: 1;
		height: 1.2cqw;
		border-radius: 9px;
		background: #343535;
	}
	.dayline i:first-child {
		flex: 1.6;
		background: #6ee7d8;
	}
	.next {
		background: #3a3950;
		border-radius: 5.5cqw;
		padding: 3.8cqw;
	}
	.tag {
		display: inline-block;
		font-size: 2.6cqw;
		font-weight: 700;
		background: #c3c0ff;
		color: #1b1b21;
		border-radius: 1.6cqw;
		padding: 0.8cqw 1.8cqw;
	}
	.cname {
		margin-top: 2.4cqw;
		font-size: 4.2cqw;
		font-weight: 700;
		line-height: 1.15;
		letter-spacing: -0.01em;
	}
	.ctime {
		margin-top: 1.4cqw;
		font-size: 2.7cqw;
		color: #c7c6c6;
	}
	.att {
		display: inline-flex;
		align-items: center;
		gap: 1.2cqw;
		margin-top: 2.6cqw;
		padding: 1cqw 2.2cqw 1cqw 1.2cqw;
		border-radius: 999px;
		background: #121414;
		color: #6ee7a8;
		font-size: 2.8cqw;
		font-weight: 700;
	}
	.att b {
		width: 3cqw;
		height: 3cqw;
		border-radius: 50%;
		border: 0.7cqw solid #6ee7a8;
		border-right-color: #2f4a3c;
	}
	.count {
		margin-top: 2.4cqw;
		font-size: 2.9cqw;
		color: #c7c6c6;
	}
	.count strong {
		display: block;
		font-size: 9cqw;
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1;
		color: #fff;
		font-variant-numeric: tabular-nums;
	}

	/* Screens */
	.screens {
		background: #121414;
		color: #e3e2e2;
		padding: 5rem 0 4rem;
	}
	.screens h2 {
		max-width: 14ch;
	}
	.lede {
		max-width: 46ch;
		margin: 1rem 0 2.25rem;
		color: #c7c6c6;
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
		scrollbar-color: #464747 transparent;
	}
	.strip img {
		flex: 0 0 auto;
		width: min(68vw, 17rem);
		height: auto;
		border-radius: 1.75rem;
		scroll-snap-align: start;
	}

	/* Features */
	.features {
		background: #fbf9f9;
		color: #1b1c1c;
		padding: 5rem 0;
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
		border-bottom: 2px solid #1b1c1c;
	}
	.group ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.group li {
		padding: 0.875rem 0;
		border-bottom: 1px solid #c7c6c6;
		color: #303031;
		max-width: 60ch;
	}
	.shape {
		flex: 0 0 auto;
		width: 1.75rem;
		height: 1.75rem;
		background: #4d44e3;
	}
	.cookie {
		clip-path: polygon(
			50% 0,
			63% 9%,
			79% 8%,
			85% 24%,
			100% 33%,
			94% 50%,
			100% 67%,
			85% 76%,
			79% 92%,
			63% 91%,
			50% 100%,
			37% 91%,
			21% 92%,
			15% 76%,
			0 67%,
			6% 50%,
			0 33%,
			15% 24%,
			21% 8%,
			37% 9%
		);
	}
	.pill {
		height: 1.1rem;
		border-radius: 999px;
		background: #7a5368;
	}
	.arch {
		border-radius: 999px 999px 0.3rem 0.3rem;
		background: #006399;
	}
	.flower {
		border-radius: 50% 0;
		background: #3323cc;
	}

	/* Asks first */
	.asks {
		background: #e2dfff;
		color: #1b1b21;
		padding: 5rem 0;
	}
	.asks h2 {
		max-width: 12ch;
	}
	.route {
		list-style: none;
		margin: 2.5rem 0 0;
		padding: 0;
		display: grid;
		gap: 0;
	}
	.route li {
		position: relative;
		padding: 0 0 2rem 2.5rem;
		border-left: 3px solid #1b1b21;
		margin-left: 0.6rem;
	}
	.route li.dashed {
		border-left: 3px dashed #4d44e3;
	}
	.route li:last-child {
		border-left-color: transparent;
		padding-bottom: 0;
	}
	.dot {
		position: absolute;
		left: -0.8rem;
		top: 0.1rem;
		width: 1.3rem;
		height: 1.3rem;
		border-radius: 50%;
		background: #1b1b21;
		box-shadow: 0 0 0 4px #e2dfff;
	}
	.dashed .dot {
		background: #4d44e3;
	}
	.route h3 {
		font-size: 1.375rem;
		line-height: 1.2;
	}
	.route p {
		margin: 0.375rem 0 0;
		max-width: 40ch;
		color: #2f2e42;
	}
	.connected {
		display: grid;
		gap: 0.75rem;
		margin-top: 3rem;
	}
	.panel {
		background: #1b1b21;
		color: #e3e1ea;
		border-radius: 1.75rem;
		padding: 1.5rem 1.75rem;
	}
	.panel h3 {
		font-size: 1.25rem;
		color: #c3c0ff;
	}
	.panel p {
		margin: 0.5rem 0 0;
		max-width: 46ch;
	}
	.more {
		margin: 1.5rem 0 0;
		color: #2f2e42;
	}
	.more a {
		color: #3323cc;
		font-weight: 600;
		text-underline-offset: 3px;
	}

	/* Open source */
	.source {
		background: #121414;
		color: #e3e2e2;
		padding: 4rem 0;
	}
	.source-row {
		display: grid;
		gap: 1.5rem;
		align-items: center;
	}
	.source p {
		margin: 0.75rem 0 0;
		max-width: 40ch;
		color: #c7c6c6;
	}
	.gh {
		justify-self: start;
		display: inline-flex;
		align-items: center;
		gap: 0.625rem;
		padding: 0.875rem 1.375rem;
		border-radius: 999px;
		border: 2px solid #464747;
		color: #fff;
		font-weight: 600;
		text-decoration: none;
		transition:
			border-color 0.2s,
			background 0.2s;
	}
	.gh:hover {
		border-color: #c3c0ff;
		background: #1f2020;
	}
	.gh svg {
		width: 1.25rem;
		height: 1.25rem;
		fill: currentColor;
	}

	/* Close */
	.close {
		background: #c3c0ff;
		color: #1b1b21;
		padding: 5rem 0;
	}
	.close-inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 1.25rem;
	}
	.close img {
		border-radius: 1.6rem;
		transform: rotate(-6deg);
		box-shadow: 0 16px 30px -16px rgb(27 27 33 / 0.6);
	}
	.close h2 {
		font-size: clamp(2.5rem, 9vw, 4.5rem);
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
		.copy {
			padding-bottom: 4rem;
		}
		.groups {
			grid-template-columns: 1fr 1fr;
		}
		.route {
			grid-template-columns: repeat(3, 1fr);
			gap: 2rem;
		}
		.route li,
		.route li.dashed,
		.route li:last-child {
			border-left: 0;
			margin-left: 0;
			padding: 2.25rem 0 0;
			border-top: 3px solid #1b1b21;
		}
		.route li.dashed {
			border-top: 3px dashed #4d44e3;
		}
		.dot {
			left: 0;
			top: -0.8rem;
		}
		.connected {
			grid-template-columns: 1fr 1fr;
		}
		.source-row {
			grid-template-columns: 1fr auto;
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
	}
</style>
