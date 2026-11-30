<script lang="ts">
	import { fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';

	const slides = [
		{ kicker: 'You showed up', big: '86%', line: 'attendance across 7 courses' },
		{ kicker: 'Busiest day', big: 'Tuesday', line: '5 classes, back to back' },
		{ kicker: 'Top course', big: 'Operating Systems', line: 'your best marks this semester' }
	];
	let i = $state(0);
	let dir = $state(1);
	let paused = $state(false);

	function go(step: number) {
		dir = step;
		i = (i + step + slides.length) % slides.length;
	}
</script>

<div
	class="story"
	role="group"
	aria-roledescription="carousel"
	aria-label="Semester Wrapped, sample"
	onmouseenter={() => (paused = true)}
	onmouseleave={() => (paused = false)}
	onfocusin={() => (paused = true)}
	onfocusout={() => (paused = false)}
>
	<div class="bars" aria-hidden="true">
		{#each slides as _, n (n)}
			<span class:done={n < i}>
				{#if n === i}
					{#key i}
						<i class:paused onanimationend={() => go(1)}></i>
					{/key}
				{/if}
			</span>
		{/each}
	</div>
	<span class="sample">Sample</span>

	<div class="slides" aria-live="polite">
		{#key i}
			<div
				class="slide s{i}"
				in:fly={{ x: 40 * dir, duration: 420, easing: cubicOut }}
				out:fly={{ x: -40 * dir, duration: 200 }}
			>
				<p class="kicker">{slides[i].kicker}</p>
				<p class="big">{slides[i].big}</p>
				<p class="line">{slides[i].line}</p>
			</div>
		{/key}
	</div>

	<button class="tap prev" aria-label="Previous slide" onclick={() => go(-1)}></button>
	<button class="tap next" aria-label="Next slide" onclick={() => go(1)}></button>
</div>

<style>
	.story {
		position: relative;
		width: min(100%, 20rem);
		aspect-ratio: 9 / 15;
		margin: 0 auto;
		border-radius: 2rem;
		overflow: hidden;
		background: var(--p-field-d);
		color: var(--p-on-field-d);
		box-shadow: 0 30px 60px -30px rgb(0 0 0 / 0.7);
	}
	.bars {
		position: absolute;
		inset: 1rem 1rem auto;
		z-index: 2;
		display: flex;
		gap: 0.375rem;
	}
	.bars span {
		flex: 1;
		height: 0.25rem;
		border-radius: 9px;
		background: color-mix(in srgb, currentColor 30%, transparent);
		overflow: hidden;
	}
	.bars span.done {
		background: currentColor;
	}
	.bars i {
		display: block;
		height: 100%;
		background: currentColor;
		transform-origin: left;
		animation: fill 4.2s linear both;
	}
	.bars i.paused {
		animation-play-state: paused;
	}
	@keyframes fill {
		from {
			transform: scaleX(0);
		}
		to {
			transform: scaleX(1);
		}
	}
	.sample {
		position: absolute;
		top: 1.75rem;
		right: 1rem;
		z-index: 2;
		font-size: 0.75rem;
		font-weight: 600;
		padding: 0.125rem 0.5rem;
		border-radius: 999px;
		background: color-mix(in srgb, currentColor 18%, transparent);
	}
	.slides {
		position: absolute;
		inset: 0;
	}
	.slide {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding: 2rem 1.5rem;
	}
	.slide p {
		margin: 0;
	}
	.s1 {
		background: var(--p-accent-d);
		color: var(--p-on-accent-d);
	}
	.s2 {
		background: #ffd60a;
		color: #1b1b21;
	}
	.kicker {
		font-weight: 700;
		font-size: 1rem;
	}
	.big {
		margin-top: 0.25rem !important;
		font-size: clamp(2.5rem, 12vw, 3.75rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 0.95;
		text-wrap: balance;
	}
	.line {
		margin-top: 0.75rem !important;
		font-size: 1rem;
		opacity: 0.85;
	}
	.tap {
		position: absolute;
		top: 0;
		bottom: 0;
		z-index: 1;
		width: 40%;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.prev {
		left: 0;
	}
	.next {
		right: 0;
		width: 60%;
	}
	.tap:focus-visible {
		outline: 3px solid currentColor;
		outline-offset: -6px;
		border-radius: 2rem;
	}
	@media (prefers-reduced-motion: reduce) {
		.bars i {
			animation-duration: 8s;
		}
	}
</style>
