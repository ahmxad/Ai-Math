/** Written signs are small, and on a laptop the panel of a step is large. There they grow until they fill a good part of it, at most to a little more than twice their size. A wide formula grows only as long as it stays on one line. */
export function grow(signs: HTMLElement) {
  if (typeof ResizeObserver === 'undefined') return;
  const isLaptop = matchMedia('(min-width: 64rem)');
  const measure = () => {
    const panel = signs.closest('.player-picture');
    if (!panel || !signs.parentElement) return;
    if (!isLaptop.matches) return void (signs.style.zoom = '');
    const room = { width: signs.parentElement.clientWidth, height: parseFloat(getComputedStyle(panel).maxHeight) || Infinity };
    signs.style.zoom = '1';
    signs.style.width = 'max-content';
    const own = signs.getBoundingClientRect();
    signs.style.width = '';
    // A little less, so that a rounded pixel does not break the line.
    const fits = (0.98 * room.width) / own.width;
    const wanted = Math.min(2.2, Math.max(0.6 * fits, Math.min(room.width / 520, fits)), (0.6 * room.height) / own.height);
    signs.style.zoom = String(Math.max(1, wanted));
  };
  // It also hears of the change that it makes itself. Then it measures the same again, and nothing changes.
  // In the next frame, because for Safari it is an error if a size changes while sizes are reported.
  const watch = new ResizeObserver(() => requestAnimationFrame(measure));
  // Before the first paint. The signs are on the page by then.
  queueMicrotask(() => {
    measure();
    watch.observe(signs);
    // A lower window makes only the panel lower.
    const panel = signs.closest('.player-picture');
    if (panel) watch.observe(panel);
  });
}
