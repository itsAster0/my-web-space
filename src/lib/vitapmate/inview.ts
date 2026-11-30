/** Adds `seen` to the node the first time a quarter of it scrolls into view. */
export function inview(node: HTMLElement) {
	if (typeof IntersectionObserver === 'undefined') {
		node.classList.add('seen');
		return;
	}
	const io = new IntersectionObserver(
		([e]) => {
			if (e.isIntersecting) {
				node.classList.add('seen');
				io.disconnect();
			}
		},
		{ threshold: 0.25 }
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
}

/** Points of an M3-style scalloped shape: n lobes of depth `amp` around a circle. */
export function scallop(n: number, amp: number, size = 100, steps = 144): string {
	const c = size / 2;
	const r = c / (1 + amp);
	let d = '';
	for (let i = 0; i < steps; i++) {
		const t = (i / steps) * Math.PI * 2;
		const rr = r * (1 + amp * Math.cos(n * t));
		d += `${i ? 'L' : 'M'}${(c + rr * Math.sin(t)).toFixed(2)} ${(c - rr * Math.cos(t)).toFixed(2)}`;
	}
	return d + 'Z';
}
