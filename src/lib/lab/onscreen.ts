/** Tracks whether an element is in view, so animation loops can skip work off screen. */
export function onScreen(el: Element) {
  const state = { on: true, stop: () => io.disconnect() };
  const io = new IntersectionObserver(([e]) => (state.on = e.isIntersecting));
  io.observe(el);
  return state;
}
