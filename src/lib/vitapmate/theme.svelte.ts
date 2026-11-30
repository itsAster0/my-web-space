export const palettes = [
	{ id: 'graphite', name: 'Graphite', seed: '#3f3f46' },
	{ id: 'indigo', name: 'Indigo', seed: '#4f46e5' },
	{ id: 'ocean', name: 'Ocean', seed: '#0369a1' },
	{ id: 'violet', name: 'Violet', seed: '#7c3aed' }
] as const;
export const modes = ['system', 'light', 'dark', 'black'] as const;

export type PaletteId = (typeof palettes)[number]['id'];
export type Mode = (typeof modes)[number];

const KEY = 'vm-theme';

/** Runs in <head> before paint so a saved theme never flashes the default. */
export const bootScript = `try{var s=JSON.parse(localStorage.getItem('${KEY}')||'{}');var d=document.documentElement;if(s.p)d.dataset.vp=s.p;if(s.m)d.dataset.vm=s.m}catch(e){}`;

export const theme = $state<{ palette: PaletteId; mode: Mode }>({ palette: 'indigo', mode: 'system' });

export function loadTheme() {
	const d = document.documentElement.dataset;
	if (palettes.some((p) => p.id === d.vp)) theme.palette = d.vp as PaletteId;
	if ((modes as readonly string[]).includes(d.vm ?? '')) theme.mode = d.vm as Mode;
}

export function setTheme(next: Partial<{ palette: PaletteId; mode: Mode }>) {
	Object.assign(theme, next);
	const d = document.documentElement.dataset;
	d.vp = theme.palette;
	d.vm = theme.mode;
	try {
		localStorage.setItem(KEY, JSON.stringify({ p: theme.palette, m: theme.mode }));
	} catch {
		// Private windows can refuse storage; the choice still applies to this visit.
	}
}
