<script lang="ts">
	import { Spring } from 'svelte/motion';
	import { scallop } from './inview';

	let { lobes, active = false }: { lobes: number; active?: boolean } = $props();

	// Rest is the scalloped M3 shape; active softens it to a near circle and turns it.
	const amp = new Spring(0.12, { stiffness: 0.1, damping: 0.45 });
	const spin = new Spring(0, { stiffness: 0.06, damping: 0.5 });
	$effect(() => {
		amp.target = active ? 0.02 : 0.12;
		spin.target = active ? 360 / lobes : 0;
	});
	const d = $derived(scallop(lobes, amp.current));
</script>

<svg viewBox="0 0 100 100" aria-hidden="true" style="transform: rotate({spin.current}deg)">
	<path {d} />
</svg>

<style>
	svg {
		flex: 0 0 auto;
		width: 2rem;
		height: 2rem;
		fill: var(--accent);
	}
</style>
