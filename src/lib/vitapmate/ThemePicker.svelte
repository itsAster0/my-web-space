<script lang="ts">
	import { palettes, modes, theme, setTheme } from './theme.svelte';

	const modeLabel = { system: 'System', light: 'Light', dark: 'Dark', black: 'Black' } as const;
</script>

<fieldset class="pals">
	<legend>Colour</legend>
	{#each palettes as p (p.id)}
		<label class="pal" style="--seed:{p.seed}">
			<input
				type="radio"
				name="vm-palette"
				value={p.id}
				checked={theme.palette === p.id}
				onchange={() => setTheme({ palette: p.id })}
			/>
			<span class="swatch" aria-hidden="true"></span>
			<span class="name">{p.name}</span>
		</label>
	{/each}
</fieldset>

<fieldset class="modes">
	<legend>Mode</legend>
	<div class="seg">
		{#each modes as m (m)}
			<label>
				<input
					type="radio"
					name="vm-mode"
					value={m}
					checked={theme.mode === m}
					onchange={() => setTheme({ mode: m })}
				/>
				<span>{modeLabel[m]}</span>
			</label>
		{/each}
	</div>
</fieldset>

<style>
	fieldset {
		border: 0;
		margin: 0;
		padding: 0;
		min-width: 0;
	}
	legend {
		padding: 0;
		margin-bottom: 0.75rem;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--deep-muted);
	}
	input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	.pals {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.75rem;
	}
	.pals legend {
		grid-column: 1 / -1;
	}
	.pal {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		cursor: pointer;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--deep-muted);
	}
	.swatch {
		width: 100%;
		max-width: 4.5rem;
		aspect-ratio: 1;
		border-radius: 50%;
		background: conic-gradient(var(--seed) 0 50%, color-mix(in srgb, var(--seed) 35%, #fff) 0 75%, color-mix(in srgb, var(--seed) 60%, #000) 0);
		transition:
			border-radius 0.45s cubic-bezier(0.16, 1, 0.3, 1),
			transform 0.45s cubic-bezier(0.16, 1, 0.3, 1),
			box-shadow 0.3s;
	}
	.pal:hover .swatch {
		transform: scale(1.04);
	}
	input:checked + .swatch {
		border-radius: 30%;
		box-shadow:
			0 0 0 3px var(--deep),
			0 0 0 6px var(--on-deep);
		transform: rotate(-8deg);
	}
	input:checked ~ .name {
		color: var(--on-deep);
	}
	input:focus-visible + .swatch {
		outline: 3px solid var(--on-deep);
		outline-offset: 8px;
	}
	.modes {
		margin-top: 2rem;
	}
	.seg {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		padding: 0.25rem;
		border-radius: 999px;
		box-shadow: inset 0 0 0 1px var(--deep-line);
	}
	.seg label {
		position: relative;
		cursor: pointer;
		text-align: center;
	}
	.seg span {
		display: block;
		padding: 0.6rem 0.25rem;
		border-radius: 999px;
		font-size: 0.9375rem;
		font-weight: 600;
		color: var(--deep-muted);
		transition:
			background-color 0.3s,
			color 0.3s;
	}
	.seg input:checked + span {
		background: var(--p-accent-d);
		color: var(--p-on-accent-d);
	}
	.seg input:focus-visible + span {
		outline: 3px solid var(--on-deep);
		outline-offset: 2px;
	}
</style>
