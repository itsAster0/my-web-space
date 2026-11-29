<script lang="ts">
	const updated = '29 November 2026';
	const contact = 'kryxen.dev@gmail.com';
</script>

<svelte:head>
	<title>Vitap Mate · Privacy policy</title>
	<meta name="description" content="What Vitap Mate keeps, what it sends, and how to delete your account." />
</svelte:head>

<div class="narrow">
	<header>
		<h1>Privacy policy</h1>
		<p class="meta">Last updated {updated} · by Aster0</p>
	</header>

	<section class="card lead">
		<p>
			Vitap Mate is an unofficial app for VIT-AP's VTOP portal. VIT-AP University did not make it and
			has no part in it. The app keeps your VTOP pages on your phone. Our server keeps only what it
			needs to prove who you are and to run the features you turn on.
		</p>
	</section>

	<section class="card">
		<h2>What stays on your phone</h2>
		<ul>
			<li>Your VTOP pages: timetable, attendance, marks, grades, exams, profile, hostel and outing details, course pages and downloads.</li>
			<li>Your VTOP password, if you save it. The Android Keystore encrypts it.</li>
			<li>Your Gmail sign-in, if you let the app fill in VTOP's one-time codes from Gmail.</li>
			<li>The app's logs. They leave your phone only when you share them from Developer settings.</li>
		</ul>
	</section>

	<section class="card">
		<h2>What leaves your phone</h2>
		<dl>
			<dt>To VTOP</dt>
			<dd>
				Your register number, password and one-time code when you sign in. The forms you send, such as
				an outing request with your phone number and your parent's. The VTOP website sends the same
				data.
			</dd>

			<dt>Through our relay, if you pick it</dt>
			<dd>
				If VTOP is hard to reach from your network, the app can send the same requests through our
				relay or our server. You pick this in the app, and the app asks you before it sends your VTOP
				session. The relay passes pages along and does not keep them. When our server fetches a page
				for you, it sends the page back to your phone.
			</dd>

			<dt>To our server</dt>
			<dd>
				<ul>
					<li>Your register number, proved once from your own VTOP sign-in.</li>
					<li>A random ID, a public key and a name for each phone you link, and a notification token from Google.</li>
					<li>Your chosen semester and your server settings.</li>
					<li>A history of server sign-ins with the time, the method and whether it worked.</li>
					<li>If you turn on email forwarding, your forwarding address and VTOP's one-time-code emails. Only your phones can decrypt those emails, and the server deletes them soon after.</li>
					<li>If you connect the browser extension or an AI assistant, a hash of its access key. If you allow it, also your VTOP session or password, encrypted.</li>
				</ul>
			</dd>

			<dt>To Google</dt>
			<dd>
				Firebase Cloud Messaging delivers notifications, using a token for your phone. If you sign in
				with Gmail to fill in codes, the app reads only VTOP's code emails, on your phone. The app never
				sends that Gmail access to our server.
			</dd>
		</dl>
	</section>

	<section class="card">
		<h2>How we use it</h2>
		<p>
			We use this data only to run the app. That means signing in to VTOP, fetching your pages,
			sending notifications and one-time codes, and keeping your account secure. We do not sell your
			data, show ads or share it with anyone else. Every connection the app makes is encrypted.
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
			<li>Open <b>Settings</b>, then <b>Your account</b>.</li>
			<li>Tap <b>Delete server account</b>, then <b>Delete</b>.</li>
		</ol>
		<p>
			Our server deletes your account at once, with your linked phones, access keys, connected apps,
			sign-in history, saved sessions and passwords, and your forwarding address and its emails. To
			remove the data on your phone too, sign out or uninstall the app.
		</p>
		<p>
			If you no longer have the app, email <a href="mailto:{contact}">{contact}</a> from your college
			email with your register number. We will delete your account within 30 days.
		</p>
		<p class="muted">
			Our server keeps logs that carry your register number for 30 days to fix problems, then deletes
			them.
		</p>
	</section>

	<section class="card">
		<h2>Children</h2>
		<p>The app is for VIT-AP students. It is not meant for children under 13.</p>
	</section>

	<section class="card">
		<h2>Changes and contact</h2>
		<p>
			If this policy changes, we will post the new version here with a new date. Send questions to
			<a href="mailto:{contact}">{contact}</a>.
		</p>
	</section>
</div>

<style>
	header {
		padding: 0 0.25rem 1rem;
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
	#delete {
		outline: 2px solid var(--primary);
		outline-offset: -2px;
	}
</style>
