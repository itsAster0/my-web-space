<script lang="ts">
	import { onMount } from 'svelte';
	import { scallop } from '$lib/vitapmate/inview';

	const updated = '29 November 2026';
	const contact = 'kryxen.dev@gmail.com';

	const toc = [
		{ id: 'phone', label: 'What stays on your phone' },
		{ id: 'leaves', label: 'What leaves your phone' },
		{ id: 'use', label: 'How we use it' },
		{ id: 'delete', label: 'Delete your account' },
		{ id: 'children', label: 'Children' },
		{ id: 'contact', label: 'Changes and contact' }
	];
	let current = $state('phone');

	// Highlights the section being read in the contents list.
	onMount(() => {
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) if (e.isIntersecting) current = e.target.id;
			},
			{ rootMargin: '-30% 0px -60% 0px' }
		);
		for (const t of toc) {
			const el = document.getElementById(t.id);
			if (el) io.observe(el);
		}
		return () => io.disconnect();
	});

	const marker = scallop(8, 0.1);
</script>

<svelte:head>
	<title>Vitap Mate · Privacy policy</title>
	<meta name="description" content="What Vitap Mate keeps, what it sends, and how to delete your account." />
</svelte:head>

<header class="band">
	<div class="wrap">
		<h1>Privacy policy</h1>
		<p class="meta">Last updated {updated} · by Aster0</p>
		<ul class="gist">
			<li>Your VTOP pages stay on your phone</li>
			<li>The app asks before your session leaves</li>
			<li>Delete your account from the app at any time</li>
		</ul>
	</div>
</header>

<div class="wrap body">
	<nav class="toc" aria-label="On this page">
		<ol>
			{#each toc as t (t.id)}
				<li><a href="#{t.id}" aria-current={current === t.id ? 'location' : undefined}>{t.label}</a></li>
			{/each}
		</ol>
	</nav>

	<article>
		<p class="intro">
			Vitap Mate is an unofficial app for VIT-AP's VTOP portal. VIT-AP University did not make it and
			has no part in it. The app keeps your VTOP pages on your phone. By default our server
			stores nothing about you. It stores data only after you turn on a feature that needs it.
		</p>

		<section id="phone">
			<h2><svg viewBox="0 0 100 100" aria-hidden="true"><path d={marker} /></svg>What stays on your phone</h2>
			<ul>
				<li>Your VTOP pages: timetable, attendance, marks, grades, exams, profile, hostel and outing details, course pages and downloads.</li>
				<li>Your VTOP password, if you save it. The Android Keystore encrypts it.</li>
				<li>Your Gmail sign-in, if you let the app fill in VTOP's one-time codes from Gmail.</li>
				<li>The app's logs. They leave your phone only when you share them from Developer settings.</li>
			</ul>
		</section>

		<section id="leaves">
			<h2><svg viewBox="0 0 100 100" aria-hidden="true"><path d={marker} /></svg>What leaves your phone</h2>
			<dl class="dest">
				<div>
					<dt>To VTOP</dt>
					<dd>
						Your register number, password and one-time code when you sign in. The forms you send,
						such as an outing request with your phone number and your parent's. The VTOP website
						sends the same data.
					</dd>
				</div>
				<div>
					<dt>Through our relay, if you pick it</dt>
					<dd>
						If VTOP is hard to reach from your network, the app can send the same requests through
						our relay or our server. You pick this in the app, and the app asks you before it sends
						your VTOP session. The relay passes pages along and does not keep them. When our server
						fetches a page for you, it sends the page back to your phone.
					</dd>
				</div>
				<div>
					<dt>To our server, only if you agree</dt>
					<dd>
						<p>
							By default the app sends nothing to our server. Some features need it: connected apps,
							email forwarding, notifications from our server, and the relay. The first time you use one,
							the app asks to share your register number. Only after you say yes does our server store:
						</p>
						<ul>
							<li>Your register number, proved once from your own VTOP sign-in.</li>
							<li>A random ID, a public key and a name for each phone you link, and a notification token from Google.</li>
							<li>Your chosen semester and your server settings.</li>
							<li>A history of server sign-ins with the time, the method and whether it worked.</li>
							<li>If you turn on email forwarding, your forwarding address and VTOP's one-time-code emails. Only your phones can decrypt those emails, and the server deletes them soon after.</li>
							<li>If you connect the browser extension or an AI assistant, a hash of its access key. If you allow it, also your VTOP session or password, encrypted.</li>
						</ul>
					</dd>
				</div>
				<div>
					<dt>To Google</dt>
					<dd>
						Firebase Cloud Messaging delivers notifications, using a token for your phone. If you
						sign in with Gmail to fill in codes, the app reads only VTOP's code emails, on your
						phone. The app never sends that Gmail access to our server.
					</dd>
				</div>
			</dl>
		</section>

		<section id="use">
			<h2><svg viewBox="0 0 100 100" aria-hidden="true"><path d={marker} /></svg>How we use it</h2>
			<p>
				We use this data only to run the app. That means signing in to VTOP, fetching your pages,
				sending notifications and one-time codes, and keeping your account secure. We do not sell
				your data, show ads or share it with anyone else. Every connection the app makes is
				encrypted.
			</p>
		</section>


		<section id="delete" class="delete">
			<h2>Delete your account and data</h2>
			<ol class="steps">
				<li><span>Open Vitap Mate.</span></li>
				<li><span>Open <b>Settings</b>, then <b>Your account</b>.</span></li>
				<li><span>Tap <b>Delete server account</b>, then <b>Delete</b>.</span></li>
			</ol>
			<p>
				Our server deletes your account at once, with your linked phones, access keys, connected
				apps, sign-in history, saved sessions and passwords, and your forwarding address and its
				emails. To remove the data on your phone too, sign out or uninstall the app.
			</p>
			<p>
				If you no longer have the app, email <a href="mailto:{contact}">{contact}</a> from your
				college email with your register number. We will delete your account within 30 days.
			</p>
			<p class="small">
				If you use a feature that needs our server, it keeps logs that carry your register number
				for 30 days to fix problems, then deletes them. If you never turn one on, our server has no
				register number to log.
			</p>
		</section>

		<section id="children">
			<h2><svg viewBox="0 0 100 100" aria-hidden="true"><path d={marker} /></svg>Children</h2>
			<p>The app is for VIT-AP students. It is not meant for children under 13.</p>
		</section>

		<section id="contact">
			<h2><svg viewBox="0 0 100 100" aria-hidden="true"><path d={marker} /></svg>Changes and contact</h2>
			<p>
				If this policy changes, we will post the new version here with a new date. Send questions
				to <a href="mailto:{contact}">{contact}</a>.
			</p>
		</section>
	</article>
</div>

<style>
	.wrap {
		max-width: 72rem;
		margin: 0 auto;
		padding: 0 1.25rem;
	}
	.band {
		background: var(--field);
		color: var(--on-field);
		padding: 6.5rem 0 3rem;
	}
	h1 {
		margin: 0;
		font-size: clamp(2.75rem, 9vw, 5rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1;
	}
	.meta {
		margin: 0.75rem 0 0;
		font-size: 0.9375rem;
		font-weight: 500;
		color: var(--on-field-muted);
	}
	.gist {
		list-style: none;
		margin: 2rem 0 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.gist li {
		padding: 0.5rem 1rem;
		border-radius: 999px;
		background: var(--on-field);
		color: var(--field);
		font-weight: 600;
		font-size: 0.9375rem;
	}

	.body {
		display: grid;
		gap: 2rem;
		padding-top: 3rem;
		padding-bottom: 5rem;
	}
	.toc {
		display: none;
	}
	article {
		max-width: 44rem;
	}
	.intro {
		margin: 0 0 1rem;
		font-size: 1.1875rem;
		line-height: 1.55;
		color: var(--fg);
		text-wrap: pretty;
	}
	section {
		padding-top: 2.5rem;
		scroll-margin-top: 1.5rem;
	}
	section + section {
		margin-top: 2.5rem;
		border-top: 1px solid var(--outline);
	}
	h2 {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin: 0 0 1rem;
		font-size: clamp(1.5rem, 4vw, 2rem);
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1.15;
	}
	h2 svg {
		flex: 0 0 auto;
		width: 1.5rem;
		height: 1.5rem;
		fill: var(--accent);
	}
	p,
	li,
	dd {
		color: var(--muted);
		max-width: 68ch;
	}
	p {
		margin: 0.75rem 0;
	}
	ul {
		margin: 0;
		padding-left: 1.25rem;
	}
	li {
		margin: 0.5rem 0;
	}
	li::marker {
		color: var(--accent);
	}
	a {
		color: var(--accent);
		font-weight: 600;
		text-underline-offset: 3px;
	}
	b {
		color: var(--fg);
	}

	.dest {
		margin: 0;
		display: grid;
		gap: 0.75rem;
	}
	.dest > div {
		display: grid;
		gap: 0.5rem;
		padding: 1.25rem 1.5rem;
		border-radius: 1.5rem;
		background: var(--bg2);
	}
	dt {
		font-weight: 700;
		font-size: 1.0625rem;
		color: var(--fg);
	}
	dd {
		margin: 0;
	}

	.delete {
		margin-top: 2.5rem;
		padding: 2rem 1.5rem;
		border: 0;
		border-radius: 2rem;
		background: var(--container);
		color: var(--on-container);
	}
	section + .delete,
	.delete + section {
		border-top: 0;
	}
	.delete h2 {
		color: var(--on-container);
	}
	.delete p,
	.delete li,
	.delete b {
		color: var(--on-container);
	}
	.delete a {
		color: inherit;
		text-decoration: underline;
	}
	.steps {
		list-style: none;
		counter-reset: step;
		margin: 1.25rem 0;
		padding: 0;
		display: grid;
		gap: 0.625rem;
	}
	.steps li {
		counter-increment: step;
		display: flex;
		align-items: center;
		gap: 0.875rem;
		margin: 0;
		font-size: 1.0625rem;
		font-weight: 500;
	}
	.steps li::before {
		content: counter(step);
		flex: 0 0 auto;
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 50%;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 800;
	}
	.small {
		font-size: 0.875rem;
		opacity: 0.85;
	}

	@media (min-width: 56rem) {
		.body {
			grid-template-columns: 15rem 1fr;
			gap: 4rem;
			padding-top: 4rem;
		}
		.toc {
			display: block;
			position: sticky;
			top: 2rem;
			align-self: start;
		}
		.toc ol {
			list-style: none;
			margin: 0;
			padding: 0;
			display: grid;
			gap: 0.125rem;
		}
		.toc li {
			margin: 0;
		}
		.toc a {
			display: block;
			padding: 0.5rem 0.875rem;
			border-radius: 999px;
			color: var(--muted);
			font-weight: 500;
			font-size: 0.9375rem;
			text-decoration: none;
			transition:
				background-color 0.25s,
				color 0.25s;
		}
		.toc a:hover {
			color: var(--fg);
		}
		.toc a[aria-current='location'] {
			background: var(--container);
			color: var(--on-container);
			font-weight: 600;
		}
		.delete {
			padding: 2.5rem;
		}
	}
</style>
