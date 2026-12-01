<script lang="ts">
	import './layout.css';
	// Loaded on every route so the --color-* and --font-* vars always exist.
	import '$lib/tokens.stylex';
	import favicon from '$lib/assets/icon.webp';
	import CommandPalette from '$lib/components/CommandPalette.svelte';
	import SelectionEntropy from '$lib/components/SelectionEntropy.svelte';
	import { dev } from '$app/environment';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { sendBeaconEvent } from '$lib/analytics';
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

	// Cookie-free pageview and error beacons to Cloudflare Workers Analytics Engine.
	let lastTrackedPath = '';
	afterNavigate(({ from, to }) => {
		if (dev || !to) return;
		const path = to.url.pathname;
		if (path === lastTrackedPath) return;
		lastTrackedPath = path;
		sendBeaconEvent({
			event: 'pageview',
			path,
			referrer: from ? '' : document.referrer,
			utmSource: to.url.searchParams.get('utm_source') ?? '',
			width: window.innerWidth,
			height: window.innerHeight
		});
	});

	onMount(() => {
		if (dev) return;
		let reported = 0;
		const report = (msg: string) => {
			if (reported >= 5 || !msg) return;
			reported += 1;
			sendBeaconEvent({
				event: 'error',
				path: location.pathname,
				error: msg,
				width: window.innerWidth,
				height: window.innerHeight
			});
		};
		const onError = (e: ErrorEvent) => {
			const loc = e.filename ? `${e.filename.split('/').pop()}:${e.lineno}` : '';
			report(loc ? `${e.message} (${loc})` : e.message);
		};
		const onRejection = (e: PromiseRejectionEvent) => {
			const r = e.reason;
			const msg =
				r instanceof Error
					? `${r.name}: ${r.message}`
					: typeof r === 'string'
						? r
						: 'Unhandled rejection';
			report(msg);
		};
		window.addEventListener('error', onError);
		window.addEventListener('unhandledrejection', onRejection);
		return () => {
			window.removeEventListener('error', onError);
			window.removeEventListener('unhandledrejection', onRejection);
		};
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
