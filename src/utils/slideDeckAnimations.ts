import gsap from "gsap";

export type CounterTarget = { el: HTMLElement; end: number; prefix?: string; suffix?: string; decimals?: number };

export function animateCounters(targets: CounterTarget[], duration = 1.6) {
  targets.forEach(({ el, end, prefix = "", suffix = "", decimals = 0 }) => {
    const obj = { v: 0 };
    gsap.to(obj, {
      v: end,
      duration,
      ease: "power2.out",
      onUpdate: () => {
        const n = decimals > 0 ? obj.v.toFixed(decimals) : Math.round(obj.v);
        el.textContent = `${prefix}${n}${suffix}`;
      },
    });
  });
}

export function runTypewriterSequence(
  fields: { el: HTMLElement; text: string; delayMs: number }[],
  charMs: number,
  onComplete?: () => void,
) {
  let cancelled = false;
  const timers: number[] = [];

  const typeOne = (el: HTMLElement, text: string) =>
    new Promise<void>((resolve) => {
      el.textContent = "";
      let i = 0;
      const tick = () => {
        if (cancelled) {
          resolve();
          return;
        }
        if (i <= text.length) {
          el.textContent = text.slice(0, i);
          i++;
          timers.push(window.setTimeout(tick, charMs));
        } else resolve();
      };
      tick();
    });

  (async () => {
    for (const { el, text, delayMs } of fields) {
      if (cancelled) break;
      await new Promise<void>((r) => timers.push(window.setTimeout(r, delayMs)));
      if (cancelled) break;
      await typeOne(el, text);
    }
    if (!cancelled) onComplete?.();
  })();

  return () => {
    cancelled = true;
    timers.forEach(clearTimeout);
  };
}
