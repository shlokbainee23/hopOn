export function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function animateCountUpText(
  el: HTMLElement,
  end: number,
  durationMs: number,
  format: (n: number) => string,
): void {
  const start = performance.now();
  const from = 0;
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / durationMs);
    const e = easeOutCubic(t);
    const v = from + (end - from) * e;
    el.textContent = format(v);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
