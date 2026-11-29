<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/icon.webp';
	import { page } from '$app/state';

	let { children } = $props();
</script>

<!-- /vitapmate sets its own icon. -->
<svelte:head>
	{#if !page.url.pathname.startsWith('/vitapmate')}<link rel="icon" href={favicon} />{/if}
</svelte:head>
{@render children()}
