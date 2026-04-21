import { useEffect, useRef, useState, type RefObject } from "react";

type Props = {
  /** When set, cursor is `position: absolute` inside this container (recommended for slide deck). */
  containerRef: RefObject<HTMLElement | null>;
};

export function CustomCursor({ containerRef }: Props) {
  const dot = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const pos = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });
  const scale = useRef(1);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ok = mq.matches && !reduced.matches;
    setEnabled(ok);
    if (!ok) return;
    document.body.classList.add("hopon-landing-hide-cursor");

    const move = (e: MouseEvent) => {
      target.current = { x: e.clientX, y: e.clientY };
    };
    const down = () => {
      scale.current = 0.9;
    };
    const up = () => {
      scale.current = 1;
    };
    const over = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest("a, button, [data-cursor-hover]")) scale.current = 1.65;
      else scale.current = 1;
    };

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mousedown", down);
    window.addEventListener("mouseup", up);
    window.addEventListener("mouseover", over, true);

    let raf = 0;
    const tick = () => {
      const el = containerRef.current;
      const dx = target.current.x - pos.current.x;
      const dy = target.current.y - pos.current.y;
      pos.current.x += dx * 0.22;
      pos.current.y += dy * 0.22;

      if (dot.current && el) {
        const r = el.getBoundingClientRect();
        const lx = pos.current.x - r.left;
        const ly = pos.current.y - r.top;
        dot.current.style.transform = `translate3d(${lx}px, ${ly}px, 0) translate(-50%, -50%) scale(${scale.current})`;
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove("hopon-landing-hide-cursor");
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("mouseup", up);
      window.removeEventListener("mouseover", over, true);
    };
  }, [containerRef]);

  if (!enabled) return null;

  return (
    <div
      ref={dot}
      className="pointer-events-none absolute left-0 top-0 z-[120] h-3 w-3 rounded-full bg-[#ff6b1a] shadow-[0_0_16px_rgba(255,107,26,0.6)] mix-blend-screen"
      aria-hidden
    />
  );
}
