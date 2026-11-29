<script lang="ts">
	import { page } from '$app/state';

	let { children } = $props();
	const home = $derived(page.url.pathname.replace(/\/$/, '') === '/vitapmate');
</script>

<svelte:head>
	<link rel="icon" href="/vitapmate/icon.png" />
	<meta name="theme-color" content="#c3c0ff" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link
		href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="vm" class:home>
	<nav>
		<a class="brand" href="/vitapmate">
			<img src="/vitapmate/icon.png" alt="" width="32" height="32" />
			Vitap Mate
		</a>
		{#if home}
			<a class="pill" href="/vitapmate/privacy">Privacy</a>
		{:else}
			<a class="pill" href="/vitapmate">About the app</a>
		{/if}
	</nav>

	<main>{@render children()}</main>

	<footer>
		<div class="foot">
			<p>
				Unofficial app made by a student for students. Not affiliated with or endorsed by VIT-AP
				University.
			</p>
			<p>
				© 2026 Aster0 · <a href="/vitapmate/privacy">Privacy policy</a> ·
				<a href="https://github.com/itsAster0/vitap-mate" rel="noopener">Source code</a>
			</p>
		</div>
	</footer>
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
		--lav: #c3c0ff;
		--ink: #1b1b21;
		min-height: 100vh;
		background: var(--bg);
		color: var(--fg);
		font-family: Inter, system-ui, sans-serif;
		line-height: 1.6;
		-webkit-font-smoothing: antialiased;
		font-feature-settings: 'cv11', 'ss01';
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
	.vm :global(::selection) {
		background: var(--lav);
		color: var(--ink);
	}
	.vm :global(:focus-visible) {
		outline: 3px solid var(--primary);
		outline-offset: 3px;
		border-radius: 8px;
	}

	nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		max-width: 72rem;
		margin: 0 auto;
		padding: 1rem 1.25rem;
	}
	.home nav {
		position: absolute;
		inset: 0 0 auto;
		z-index: 2;
		color: var(--ink);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		color: inherit;
		font-weight: 800;
		font-size: 1.0625rem;
		letter-spacing: -0.01em;
		text-decoration: none;
	}
	.brand img {
		border-radius: 0.625rem;
	}
	.pill {
		padding: 0.375rem 0.875rem;
		border-radius: 999px;
		background: var(--primary-container);
		color: var(--on-primary-container);
		font-weight: 600;
		font-size: 0.9375rem;
		text-decoration: none;
		transition: filter 0.2s;
	}
	.home .pill {
		background: #e2dfff;
		color: #3323cc;
	}
	.pill:hover {
		filter: brightness(0.96);
	}
	main {
		display: block;
	}
	footer {
		border-top: 1px solid var(--outline);
		color: var(--muted);
		font-size: 0.875rem;
	}
	.foot {
		max-width: 72rem;
		margin: 0 auto;
		padding: 1.5rem 1.25rem 2.5rem;
	}
	.foot p {
		margin: 0.25rem 0;
		max-width: 60ch;
	}
	.foot a {
		color: var(--primary);
		font-weight: 500;
		text-underline-offset: 3px;
	}

	/* Shared by the inner pages under /vitapmate. */
	.vm :global(.narrow) {
		max-width: 44rem;
		margin: 0 auto;
		padding: 1.5rem 1rem 3rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.vm :global(.narrow a) {
		color: var(--primary);
		font-weight: 500;
		text-underline-offset: 3px;
	}
	.vm :global(.narrow h1) {
		margin: 0;
		font-size: clamp(2.25rem, 7vw, 3.25rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1.05;
	}
	.vm :global(.narrow h2) {
		margin: 0 0 0.5rem;
		font-size: 1.125rem;
		font-weight: 700;
		letter-spacing: -0.01em;
	}
	.vm :global(.meta),
	.vm :global(.muted) {
		color: var(--muted);
		font-size: 0.875rem;
	}
	.vm :global(.card) {
		background: var(--card);
		border-radius: 1.5rem;
		padding: 1.25rem 1.5rem;
	}
	.vm :global(.card p) {
		margin: 0.5rem 0;
	}
	.vm :global(.card ul),
	.vm :global(.card ol) {
		margin: 0.25rem 0;
		padding-left: 1.25rem;
	}
	.vm :global(.card li) {
		margin: 0.25rem 0;
	}
	.vm :global(.lead) {
		background: var(--primary-container);
		color: var(--on-primary-container);
	}
</style>
