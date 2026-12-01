<script lang="ts">
	import './layout.css';
	// Loaded on every route so the --color-* and --font-* vars always exist.
	import '$lib/tokens.stylex';
	import favicon from '$lib/assets/icon.webp';
	import CommandPalette from '$lib/components/CommandPalette.svelte';
	import SelectionEntropy from '$lib/components/SelectionEntropy.svelte';
	import { dev } from '$app/environment';
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';

	let { children } = $props();

	// Cross-fade between pages where the browser supports View Transitions.
	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});

	// A hidden tab is a stopped process.
	onMount(() => {
		let title = '';
		const onVisibility = () => {
			if (document.hidden) {
				title = document.title;
				document.title = `${title} [SIGSTOP]`;
			} else if (title) {
				document.title = title;
			}
		};
		document.addEventListener('visibilitychange', onVisibility);
		return () => document.removeEventListener('visibilitychange', onVisibility);
	});

	// In dev, StyleX serves its CSS from a virtual module and hot-reloads it.
	onMount(() => {
		if (dev) import('virtual:stylex:runtime');
	});
</script>

<!-- /vitapmate sets its own icon. -->
<svelte:head>
	{#if dev}<link rel="stylesheet" href="/virtual:stylex.css" />{/if}
	<link rel="alternate" type="application/rss+xml" title="aster0 · writing" href="/rss.xml" />
	{#if !page.url.pathname.startsWith('/vitapmate')}<link rel="icon" href={favicon} />{/if}
</svelte:head>
{@render children()}
<CommandPalette />
<SelectionEntropy />
