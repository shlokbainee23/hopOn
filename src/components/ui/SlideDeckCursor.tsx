import { useEffect, useRef, useState } from "react";

/**
 * Fixed-position custom cursor with smooth follow (spec: lerp 0.14).
 */
export function SlideDeckCursor() {
  const [enabled, setEnabled] = useState(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cx = useRef(0);
  const cy = useRef(0);
  const mx = useRef(0);
  const my = useRef(0);
  const raf = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ok = mq.matches && !reduced.matches;
    setEnabled(ok);
    if (!ok) return;

    document.body.classList.add("hopon-slide-hide-cursor");

    const move = (e: MouseEvent) => {
      mx.current = e.clientX;
      my.current = e.clientY;
    };

    const onEnter = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest("a, button, [data-cursor-hover], input, textarea, select")) {
        cursorRef.current?.classList.add("big");
      }
    };
    const onLeave = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest("a, button, [data-cursor-hover], input, textarea, select")) {
        cursorRef.current?.classList.remove("big");
      }
    };

    const tick = () => {
      cx.current += (mx.current - cx.current) * 0.14;
      cy.current += (my.current - cy.current) * 0.14;
      const el = cursorRef.current;
      if (el) {
        el.style.left = `${cx.current}px`;
        el.style.top = `${cy.current}px`;
      }
      raf.current = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseover", onEnter, true);
    document.addEventListener("mouseout", onLeave, true);
    raf.current = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove("hopon-slide-hide-cursor");
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseover", onEnter, true);
      document.removeEventListener("mouseout", onLeave, true);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  if (!enabled) return null;

  return <div id="hopon-slide-cursor" ref={cursorRef} aria-hidden />;
}
