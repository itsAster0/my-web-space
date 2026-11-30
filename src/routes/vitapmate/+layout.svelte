<script lang="ts">
	import '$lib/vitapmate/theme.css';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { bootScript, loadTheme } from '$lib/vitapmate/theme.svelte';

	let { children } = $props();
	const home = $derived(page.url.pathname.replace(/\/$/, '') === '/vitapmate');
	onMount(loadTheme);
</script>

<svelte:head>
	{@html `<script>${bootScript}</script>`}
	<link rel="icon" href="/vitapmate/icon.png" />
	<meta name="theme-color" content="#c3c0ff" />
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
	nav {
		position: absolute;
		inset: 0 0 auto;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		max-width: 72rem;
		margin: 0 auto;
		padding: 1rem 1.25rem;
		color: var(--on-field);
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
		background: var(--on-field);
		color: var(--field);
		font-weight: 600;
		font-size: 0.9375rem;
		text-decoration: none;
		transition:
			border-radius 0.3s cubic-bezier(0.16, 1, 0.3, 1),
			transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
	}
	.pill:active {
		border-radius: 0.75rem;
		transform: scale(0.96);
	}
	main {
		display: block;
	}
	footer {
		background: var(--bg);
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
		color: var(--accent);
		font-weight: 500;
		text-underline-offset: 3px;
	}
</style>
