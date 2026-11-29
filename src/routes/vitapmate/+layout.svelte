<script lang="ts">
	import { page } from '$app/state';

	let { children } = $props();
	const links = [
		{ href: '/vitapmate', label: 'Home' },
		{ href: '/vitapmate/privacy', label: 'Privacy' }
	];
</script>

<svelte:head>
	<link rel="icon" href="/vitapmate/icon.png" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link
		href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="vm">
	<nav>
		<a class="brand" href="/vitapmate">
			<img src="/vitapmate/icon.png" alt="" width="32" height="32" />
			Vitap Mate
		</a>
		<div class="links">
			{#each links as l (l.href)}
				<a href={l.href} aria-current={page.url.pathname === l.href ? 'page' : undefined}>{l.label}</a>
			{/each}
		</div>
	</nav>

	<main>{@render children()}</main>

	<footer>
		<p>Unofficial app made by a student for students. Not affiliated with or endorsed by VIT-AP University.</p>
		<p>© 2026 Aster0 · <a href="/vitapmate/privacy">Privacy policy</a></p>
	</footer>
</div>

<style>
	/* The app's Indigo theme (design/src/vitapmate/ui/ColorTables.kt). */
	.vm {
		--bg: #fbf9f9;
		--card: #ffffff;
		--card-high: #efeded;
		--fg: #1b1c1c;
		--muted: #464747;
		--outline: #c7c6c6;
		--primary: #4d44e3;
		--on-primary: #ffffff;
		--primary-container: #e2dfff;
		--on-primary-container: #3323cc;
		--tertiary-container: #ffd8ea;
		--on-tertiary-container: #603c50;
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
			--card-high: #292a2a;
			--fg: #e3e2e2;
			--muted: #c7c6c6;
			--outline: #464747;
			--primary: #c3c0ff;
			--on-primary: #1d00a5;
			--primary-container: #3323cc;
			--on-primary-container: #e2dfff;
			--tertiary-container: #603c50;
			--on-tertiary-container: #ffd8ea;
		}
	}

	nav,
	main,
	footer {
		max-width: 60rem;
		margin: 0 auto;
		padding-left: 1rem;
		padding-right: 1rem;
	}
	nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding-top: 1rem;
		padding-bottom: 1rem;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		color: var(--fg);
		font-weight: 700;
		text-decoration: none;
	}
	.brand img {
		border-radius: 0.625rem;
	}
	.links {
		display: flex;
		gap: 0.25rem;
	}
	.links a {
		padding: 0.375rem 0.875rem;
		border-radius: 999px;
		color: var(--muted);
		font-weight: 500;
		font-size: 0.9375rem;
		text-decoration: none;
	}
	.links a[aria-current='page'] {
		background: var(--primary-container);
		color: var(--on-primary-container);
	}
	main {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding-top: 1.5rem;
		padding-bottom: 3rem;
	}
	footer {
		padding-top: 1.5rem;
		padding-bottom: 2.5rem;
		border-top: 1px solid var(--outline);
		color: var(--muted);
		font-size: 0.875rem;
	}
	footer p {
		margin: 0.25rem 0;
	}

	/* Shared by the pages under /vitapmate. */
	.vm :global(a) {
		color: var(--primary);
		font-weight: 500;
	}
	.vm :global(.narrow) {
		max-width: 44rem;
		width: 100%;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.vm :global(.eyebrow) {
		display: inline-block;
		margin: 0 0 0.75rem;
		padding: 0.25rem 0.75rem;
		border-radius: 999px;
		background: var(--primary-container);
		color: var(--on-primary-container);
		font-weight: 600;
		font-size: 0.875rem;
	}
	.vm :global(h1) {
		margin: 0;
		font-size: clamp(2rem, 6vw, 2.75rem);
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1.1;
	}
	.vm :global(h2) {
		margin: 0 0 0.5rem;
		font-size: 1.125rem;
		font-weight: 600;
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
