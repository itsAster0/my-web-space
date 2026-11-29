<script lang="ts">
	const updated = '29 November 2026';
	const contact = 'kryxen.dev@gmail.com';
</script>

<svelte:head>
	<title>Vitap Mate · Privacy policy</title>
	<meta name="description" content="How Vitap Mate handles your data, and how to delete your account." />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link
		href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="vm">
	<main>
		<header>
			<p class="eyebrow">Vitap Mate</p>
			<h1>Privacy policy</h1>
			<p class="meta">Last updated {updated} · by Aster0</p>
		</header>

		<section class="card lead">
			<p>
				Vitap Mate is an unofficial app for VIT-AP's VTOP portal. It is not made by or linked to VIT-AP
				University. Your VTOP pages are kept on your phone. Our server keeps only what it needs to
				prove who you are and to run the features you turn on.
			</p>
		</section>

		<section class="card">
			<h2>What stays on your phone</h2>
			<ul>
				<li>Your VTOP pages: timetable, attendance, marks, grades, exams, profile, hostel and outing details, course pages and downloads.</li>
				<li>Your VTOP password, if you choose to save it, encrypted with the Android Keystore.</li>
				<li>Your Gmail sign-in, if you use Gmail to fill in VTOP's one-time codes.</li>
				<li>The app's logs. They leave your phone only if you share them yourself from Developer settings.</li>
			</ul>
		</section>

		<section class="card">
			<h2>What leaves your phone</h2>
			<dl>
				<dt>To VTOP</dt>
				<dd>
					Your register number, password and one-time code when you sign in, and the forms you send, such
					as an outing request with your and your parent's phone numbers. This is the same data the VTOP
					website sends.
				</dd>

				<dt>Through our relay (optional)</dt>
				<dd>
					If VTOP is hard to reach from your network, the app can send the same requests through our
					relay or our server instead. You choose this in the app, and it asks before your VTOP session
					is sent. The relay passes pages along and does not keep them. When our server fetches a page
					for you, the page goes straight back to your phone.
				</dd>

				<dt>To our server</dt>
				<dd>
					<ul>
						<li>Your register number, proved once from your own VTOP sign-in.</li>
						<li>A random ID and public key for each phone you link, its name, and a notification token from Google.</li>
						<li>Your chosen semester and your server settings.</li>
						<li>A history of server sign-ins (time, how, and whether it worked).</li>
						<li>If you turn on email forwarding: your forwarding address, and VTOP's one-time-code emails, encrypted so only your phones can read them and deleted soon after.</li>
						<li>If you connect another app (the browser extension or an AI assistant): its access key, stored only as a hash, and, if you allow it, your VTOP session or password, encrypted.</li>
					</ul>
				</dd>

				<dt>To Google</dt>
				<dd>
					Firebase Cloud Messaging delivers notifications, using a token for your phone. If you sign in
					with Gmail to fill in codes, the app reads only VTOP's code emails, on your phone. That access
					is never sent to our server.
				</dd>
			</dl>
		</section>

		<section class="card">
			<h2>How we use it</h2>
			<p>
				Only to run the app: signing in to VTOP, fetching your pages, sending notifications and
				one-time codes, and keeping your account secure. We do not sell your data, show ads, or share
				it with anyone else. All traffic is encrypted in transit.
			</p>
		</section>

		<section class="card">
			<h2>Demo account</h2>
			<p>The demo account shows made-up data and sends nothing about you to VTOP.</p>
		</section>

		<section class="card" id="delete">
			<h2>Delete your account and data</h2>
			<ol>
				<li>Open Vitap Mate.</li>
				<li>Go to <b>Settings → Your account</b>.</li>
				<li>Tap <b>Delete server account</b>, then <b>Delete</b>.</li>
			</ol>
			<p>
				This removes your account from our server straight away: linked phones, access keys,
				connected apps, sign-in history, saved sessions and passwords, and your forwarding address
				and its emails. To remove the data on your phone too, sign out or uninstall the app.
			</p>
			<p>
				No longer have the app? Email <a href="mailto:{contact}">{contact}</a> from your college email
				with your register number and we will delete it within 30 days.
			</p>
			<p class="muted">
				Short server logs that carry your register number are kept for a limited time to fix
				problems, then deleted.
			</p>
		</section>

		<section class="card">
			<h2>Children</h2>
			<p>The app is for VIT-AP students and is not meant for children under 13.</p>
		</section>

		<section class="card">
			<h2>Changes and contact</h2>
			<p>
				If this policy changes, the new version will be posted here with a new date. Questions:
				<a href="mailto:{contact}">{contact}</a>.
			</p>
		</section>
	</main>
</div>

<style>
	/* The app's Indigo theme (design/src/vitapmate/ui/ColorTables.kt). */
	.vm {
		--bg: #fbf9f9;
		--card: #ffffff;
		--fg: #1b1c1c;
		--muted: #464747;
		--outline: #c7c6c6;
		--primary: #4d44e3;
		--primary-container: #e2dfff;
		--on-primary-container: #3323cc;
		min-height: 100vh;
		background: var(--bg);
		color: var(--fg);
		font-family: Inter, system-ui, sans-serif;
		line-height: 1.6;
		-webkit-font-smoothing: antialiased;
	}
	@media (prefers-color-scheme: dark) {
		.vm {
			--bg: #121414;
			--card: #1f2020;
			--fg: #e3e2e2;
			--muted: #c7c6c6;
			--outline: #464747;
			--primary: #c3c0ff;
			--primary-container: #3323cc;
			--on-primary-container: #e2dfff;
		}
	}
	main {
		max-width: 44rem;
		margin: 0 auto;
		padding: 3rem 1rem 4rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	header {
		padding: 0 0.25rem 1rem;
	}
	.eyebrow {
		display: inline-block;
		margin: 0 0 0.75rem;
		padding: 0.25rem 0.75rem;
		border-radius: 999px;
		background: var(--primary-container);
		color: var(--on-primary-container);
		font-weight: 600;
		font-size: 0.875rem;
	}
	h1 {
		margin: 0;
		font-size: clamp(2rem, 6vw, 2.75rem);
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.15;
	}
	.meta,
	.muted {
		color: var(--muted);
		font-size: 0.875rem;
	}
	.card {
		background: var(--card);
		border-radius: 1.5rem;
		padding: 1.25rem 1.5rem;
	}
	.lead {
		background: var(--primary-container);
		color: var(--on-primary-container);
	}
	.lead p {
		margin: 0;
	}
	h2 {
		margin: 0 0 0.5rem;
		font-size: 1.125rem;
		font-weight: 600;
	}
	p {
		margin: 0.5rem 0;
	}
	ul,
	ol {
		margin: 0.25rem 0;
		padding-left: 1.25rem;
	}
	li {
		margin: 0.25rem 0;
	}
	dt {
		margin-top: 0.875rem;
		font-weight: 600;
		color: var(--primary);
	}
	dt:first-child {
		margin-top: 0;
	}
	dd {
		margin: 0.25rem 0 0;
	}
	a {
		color: var(--primary);
		font-weight: 500;
	}
	#delete {
		outline: 2px solid var(--primary);
		outline-offset: -2px;
	}
</style>
