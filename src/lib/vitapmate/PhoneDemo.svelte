<script lang="ts">
	import { onMount } from 'svelte';
	import { fly, fade } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';

	const tabs = [
		{ id: 'today', label: 'Today', icon: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z' },
		{ id: 'attendance', label: 'Attendance', icon: 'M9 12l2 2 4-4M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z' },
		{ id: 'marks', label: 'Marks', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
		{ id: 'outing', label: 'Outing', icon: 'M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z' }
	] as const;
	type Tab = (typeof tabs)[number]['id'];
	let tab = $state<Tab>('today');
	const index = $derived(tabs.findIndex((t) => t.id === tab));

	// The Next card's countdown ticks like the app's.
	const start = 19 * 60 + 18;
	let left = $state(start);
	const clock = $derived(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);
	onMount(() => {
		const t = setInterval(() => (left = left > 0 ? left - 1 : start), 1000);
		return () => clearInterval(t);
	});

	const courses = [
		{ name: 'Computer Networks', pct: 79 },
		{ name: 'Operating Systems', pct: 86 },
		{ name: 'Compiler Design', pct: 74 },
		{ name: 'Software Engineering', pct: 81 }
	];
	const marks = [
		{ name: 'CAT-1', got: '13.5', of: 15 },
		{ name: 'Quiz 1', got: '9', of: 10 },
		{ name: 'Assignment 1', got: '8', of: 10 }
	];

	function keys(e: KeyboardEvent) {
		const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		if (!step) return;
		e.preventDefault();
		const next = tabs[(index + step + tabs.length) % tabs.length];
		tab = next.id;
		document.getElementById(`pt-${next.id}`)?.focus();
	}
</script>

<div class="phone">
	<div class="status"><span>9:41</span><span class="sample">Sample</span></div>

	<div class="screen" id="phone-panel" role="tabpanel" aria-labelledby="pt-{tab}">
		{#key tab}
			<div class="view" in:fly={{ y: 14, duration: 380, easing: cubicOut }} out:fade={{ duration: 120 }}>
				{#if tab === 'today'}
					<div class="h">Today</div>
					<div class="date">Tuesday, 17 November</div>
					<div class="dayline"><i></i><i></i><i></i><i></i><i></i></div>
					<div class="next">
						<span class="tag">Next</span>
						<div class="cname">Introduction to Computer Networks</div>
						<div class="ctime">2:00 PM · 513 CB</div>
						<div class="row"><span class="att"><b></b>79%</span><span class="sample">Sample</span></div>
						<div class="count"><strong>{clock}</strong> until it starts</div>
					</div>
				{:else if tab === 'attendance'}
					<div class="h">Attendance</div>
					<div class="date">4 courses this semester</div>
					<ul class="list">
						{#each courses as c (c.name)}
							<li>
								<span class="lname">{c.name}</span>
								<span class="pct" class:low={c.pct < 75}>{c.pct}%</span>
								<span class="bar"><i style="width:{c.pct}%" class:low={c.pct < 75}></i></span>
							</li>
						{/each}
					</ul>
				{:else if tab === 'marks'}
					<div class="h">Marks</div>
					<div class="date">Computer Networks</div>
					<ul class="list">
						{#each marks as m (m.name)}
							<li class="mrow">
								<span class="lname">{m.name}</span>
								<span class="score">{m.got}<small> / {m.of}</small></span>
							</li>
						{/each}
					</ul>
					<div class="total">30.5 <small>of 35 so far</small></div>
				{:else}
					<div class="h">Outing</div>
					<div class="date">Your requests</div>
					<div class="out">
						<div><b>Weekend outing</b><span>Sat 22 Nov · 2:00 PM</span></div>
						<em class="ok">Approved</em>
					</div>
					<div class="out">
						<div><b>General outing</b><span>Tue 25 Nov · 5:30 PM</span></div>
						<em class="wait">Pending</em>
					</div>
					<span class="apply">Apply</span>
				{/if}
			</div>
		{/key}
	</div>

	<div class="navbar" role="tablist" aria-label="Sample app screens" tabindex="-1" onkeydown={keys}>
		<span class="ind" style="transform: translateX({index * 100}%)" aria-hidden="true"></span>
		{#each tabs as t (t.id)}
			<button
				id="pt-{t.id}"
				role="tab"
				aria-selected={tab === t.id}
				aria-controls="phone-panel"
				tabindex={tab === t.id ? 0 : -1}
				onclick={() => (tab = t.id)}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.icon} /></svg>
				<span>{t.label}</span>
			</button>
		{/each}
	</div>
</div>

<style>
	.phone {
		position: absolute;
		left: 26.5%;
		top: 11%;
		width: 46.5%;
		height: 88%;
		display: flex;
		flex-direction: column;
		background: #121414;
		border: 1.8cqw solid #1b1c1c;
		border-radius: 9cqw;
		padding: 3.2cqw 3.2cqw 2cqw;
		color: #e3e2e2;
		box-shadow: 0 30px 50px -24px rgb(0 0 0 / 0.55);
		--a: var(--p-accent-d);
		--card: color-mix(in srgb, var(--p-accent-d) 20%, #1f2020);
	}
	.status {
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-size: 3cqw;
		font-weight: 600;
		margin-bottom: 2.4cqw;
	}
	.sample {
		font-size: 2.3cqw;
		padding: 0.5cqw 1.6cqw;
		border-radius: 999px;
		background: #343535;
		color: #c7c6c6;
	}
	.screen {
		position: relative;
		flex: 1;
		min-height: 0;
	}
	.view {
		position: absolute;
		inset: 0;
	}
	.h {
		font-size: 7cqw;
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1;
	}
	.date {
		font-size: 2.8cqw;
		color: #c7c6c6;
		margin-top: 1.2cqw;
	}
	.dayline {
		display: flex;
		gap: 1cqw;
		margin: 2.4cqw 0;
	}
	.dayline i {
		flex: 1;
		height: 1.2cqw;
		border-radius: 9px;
		background: #343535;
	}
	.dayline i:first-child {
		flex: 1.6;
		background: #6ee7d8;
	}
	.next {
		background: var(--card);
		border-radius: 5.5cqw;
		padding: 3cqw;
	}
	.tag {
		display: inline-block;
		font-size: 2.6cqw;
		font-weight: 700;
		background: var(--a);
		color: #1b1b21;
		border-radius: 1.6cqw;
		padding: 0.8cqw 1.8cqw;
	}
	.cname {
		margin-top: 2.2cqw;
		font-size: 4cqw;
		font-weight: 700;
		line-height: 1.15;
	}
	.ctime {
		margin-top: 1.2cqw;
		font-size: 2.7cqw;
		color: #c7c6c6;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 1.4cqw;
		margin-top: 2.4cqw;
	}
	.att {
		display: inline-flex;
		align-items: center;
		gap: 1.2cqw;
		padding: 1cqw 2.2cqw 1cqw 1.2cqw;
		border-radius: 999px;
		background: #121414;
		color: #6ee7a8;
		font-size: 2.8cqw;
		font-weight: 700;
	}
	.att b {
		width: 3cqw;
		height: 3cqw;
		border-radius: 50%;
		border: 0.7cqw solid #6ee7a8;
		border-right-color: #2f4a3c;
	}
	.count {
		margin-top: 2.2cqw;
		font-size: 2.9cqw;
		color: #c7c6c6;
	}
	.count strong {
		display: block;
		font-size: 7.6cqw;
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1;
		color: #fff;
		font-variant-numeric: tabular-nums;
	}
	.list {
		list-style: none;
		margin: 3cqw 0 0;
		padding: 0;
		display: grid;
		gap: 1.6cqw;
	}
	.list li {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 1cqw 2cqw;
		align-items: center;
		background: var(--card);
		border-radius: 3.6cqw;
		padding: 2.6cqw 3cqw;
		font-size: 3cqw;
	}
	.lname {
		font-weight: 600;
		line-height: 1.2;
	}
	.pct {
		font-weight: 800;
		color: #6ee7a8;
		font-variant-numeric: tabular-nums;
	}
	.pct.low {
		color: #ffb4ab;
	}
	.bar {
		grid-column: 1 / -1;
		height: 1cqw;
		border-radius: 9px;
		background: #343535;
		overflow: hidden;
	}
	.bar i {
		display: block;
		height: 100%;
		background: #6ee7a8;
		border-radius: inherit;
	}
	.bar i.low {
		background: #ffb4ab;
	}
	.score {
		font-weight: 800;
		font-size: 3.6cqw;
		font-variant-numeric: tabular-nums;
	}
	.score small {
		font-weight: 500;
		color: #c7c6c6;
		font-size: 2.6cqw;
	}
	.total {
		margin-top: 3.6cqw;
		font-size: 8cqw;
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1;
	}
	.total small {
		font-size: 2.8cqw;
		font-weight: 500;
		letter-spacing: 0;
		color: #c7c6c6;
	}
	.out {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 2cqw;
		margin-top: 2.4cqw;
		background: var(--card);
		border-radius: 3.6cqw;
		padding: 3cqw;
		font-size: 2.8cqw;
	}
	.out:first-of-type {
		margin-top: 3.4cqw;
	}
	.out b {
		display: block;
		font-size: 3.2cqw;
	}
	.out span {
		color: #c7c6c6;
	}
	.out em {
		font-style: normal;
		font-weight: 700;
		font-size: 2.5cqw;
		padding: 0.8cqw 1.8cqw;
		border-radius: 999px;
	}
	.ok {
		background: #1f5130;
		color: #a8f0bc;
	}
	.wait {
		background: #574500;
		color: #ffe08a;
	}
	.apply {
		display: block;
		margin-top: 3.4cqw;
		text-align: center;
		background: var(--a);
		color: #1b1b21;
		font-weight: 700;
		font-size: 3.2cqw;
		border-radius: 999px;
		padding: 2.4cqw;
	}

	.navbar {
		position: relative;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		margin: 2cqw -1.2cqw 0;
		outline: none;
	}
	.ind {
		position: absolute;
		top: 0.4cqw;
		left: 0;
		width: 25%;
		height: 6.4cqw;
		display: flex;
		justify-content: center;
		transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
	}
	.ind::before {
		content: '';
		width: 11cqw;
		height: 100%;
		border-radius: 999px;
		background: color-mix(in srgb, var(--a) 32%, #121414);
	}
	button {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.8cqw;
		padding: 1.6cqw 0 0.6cqw;
		border: 0;
		background: none;
		color: #c7c6c6;
		font: inherit;
		font-size: 2cqw;
		font-weight: 600;
		letter-spacing: -0.02em;
		cursor: pointer;
		border-radius: 3cqw;
	}
	button[aria-selected='true'] {
		color: #fff;
	}
	button svg {
		width: 4.2cqw;
		height: 4.2cqw;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	button[aria-selected='true'] svg {
		stroke: var(--a);
	}
	button:focus-visible {
		outline: 0.6cqw solid var(--a);
		outline-offset: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		.ind {
			transition: none;
		}
	}
</style>
