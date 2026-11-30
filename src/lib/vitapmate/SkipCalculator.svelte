<script lang="ts">
	import { Spring } from 'svelte/motion';
	import { scallop } from './inview';

	// A sample course: 42 of 53 classes attended.
	const BASE_ATTENDED = 42;
	const BASE_TOTAL = 53;
	const MIN = 0.75;

	let skipped = $state(0);
	let attended = $state(0);

	const a = $derived(BASE_ATTENDED + attended);
	const t = $derived(BASE_TOTAL + attended + skipped);
	const pct = $derived((a / t) * 100);
	const canMiss = $derived(Math.max(0, Math.floor(a / MIN - t)));
	const mustAttend = $derived(Math.max(0, Math.ceil((MIN * t - a) / (1 - MIN))));
	const level = $derived(pct >= 80 ? 'safe' : pct >= 75 ? 'warn' : 'danger');

	const shown = new Spring((BASE_ATTENDED / BASE_TOTAL) * 100, { stiffness: 0.12, damping: 0.5 });
	const turn = new Spring(0, { stiffness: 0.08, damping: 0.4 });
	$effect(() => {
		shown.target = pct;
		turn.target = (skipped - attended) * 40;
	});

	const cookie = scallop(9, 0.07);
</script>

<div class="calc level-{level}">
	<div class="dial" aria-hidden="true">
		<svg viewBox="0 0 100 100" style="transform: rotate({turn.current}deg)">
			<path d={cookie} />
		</svg>
		<div class="read">
			<span class="num">{shown.current.toFixed(1)}<small>%</small></span>
			<span class="course">Computer Networks</span>
		</div>
	</div>

	<div class="side">
		<p class="classes"><b>{a}</b> of <b>{t}</b> classes attended <span class="sample">Sample</span></p>
		<p class="verdict" aria-live="polite">
			{#if pct >= MIN * 100}
				{#if canMiss === 0}
					At the line. Miss one more and you drop below 75%.
				{:else}
					You can miss <b>{canMiss}</b> more {canMiss === 1 ? 'class' : 'classes'} and stay at 75%.
				{/if}
			{:else}
				Below 75%. Attend <b>{mustAttend}</b> in a row to get back.
			{/if}
		</p>
		<div class="controls">
			<button class="skip" onclick={() => skipped++}>Skip a class</button>
			<button class="go" onclick={() => attended++}>Attend a class</button>
			<button class="reset" onclick={() => (skipped = attended = 0)} disabled={!skipped && !attended}>
				Reset
			</button>
		</div>
		<p class="fine">
			The app works from your exact classes, so a 74.6% that VTOP rounds up to 75% still shows as
			below the line.
		</p>
	</div>
</div>

<style>
	.calc {
		display: grid;
		gap: 2rem;
		align-items: center;
		--tone: var(--safe);
		--on-tone: var(--on-safe);
	}
	.level-warn {
		--tone: var(--warn);
		--on-tone: var(--on-warn);
	}
	.level-danger {
		--tone: var(--danger);
		--on-tone: var(--on-danger);
	}
	.dial {
		position: relative;
		width: min(100%, 22rem);
		aspect-ratio: 1;
		margin: 0 auto;
	}
	.dial svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: var(--tone);
		transition: fill 0.5s;
	}
	.read {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		text-align: center;
		color: var(--on-tone);
		transition: color 0.5s;
	}
	.num {
		font-size: clamp(3.5rem, 15vw, 5.5rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	.num small {
		font-size: 0.45em;
		letter-spacing: 0;
	}
	.course {
		margin-top: 0.5rem;
		font-weight: 600;
		font-size: 0.9375rem;
	}
	.classes {
		margin: 0;
		color: var(--muted);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0.5rem;
	}
	.classes b {
		color: var(--fg);
		font-variant-numeric: tabular-nums;
	}
	.sample {
		font-size: 0.75rem;
		font-weight: 600;
		padding: 0.125rem 0.5rem;
		border-radius: 999px;
		background: var(--bg2);
		color: var(--muted);
	}
	.verdict {
		margin: 0.75rem 0 1.5rem;
		font-size: clamp(1.375rem, 3.4vw, 1.875rem);
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.2;
		text-wrap: balance;
		min-height: 2.4em;
	}
	.verdict b {
		color: var(--accent);
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	button {
		font: inherit;
		font-weight: 600;
		padding: 0.8rem 1.25rem;
		border-radius: 999px;
		border: 0;
		cursor: pointer;
		transition:
			border-radius 0.3s cubic-bezier(0.16, 1, 0.3, 1),
			transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
			opacity 0.2s;
	}
	button:active:not(:disabled) {
		border-radius: 0.875rem;
		transform: scale(0.96);
	}
	.skip {
		background: var(--accent);
		color: var(--on-accent);
	}
	.go {
		background: var(--container);
		color: var(--on-container);
	}
	.reset {
		background: transparent;
		color: var(--fg);
		box-shadow: inset 0 0 0 2px var(--outline);
	}
	.reset:disabled {
		opacity: 0.4;
		cursor: default;
	}
	.fine {
		margin: 1.25rem 0 0;
		max-width: 48ch;
		font-size: 0.875rem;
		color: var(--muted);
	}
	@media (min-width: 56rem) {
		.calc {
			grid-template-columns: 1fr 1.1fr;
			gap: 4rem;
		}
	}
</style>
