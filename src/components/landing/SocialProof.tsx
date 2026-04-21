import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Star } from "lucide-react";
import { ensureGsapPlugins, prefersReducedMotion } from "@/utils/animations";

const stats = [
  { label: "Rides completed", value: 1200, suffix: "+" },
  { label: "Saved by students", value: 36000, prefix: "₹", suffix: "" },
  { label: "Average rating", value: 4.9, suffix: "★", decimals: 1 },
  { label: "Active riders", value: 340, suffix: "+" },
];

const testimonials = [
  {
    quote: "Got a ride from Miyapur to VNR for ₹30. Auto would've been ₹100.",
    name: "Priya",
    meta: "CSE 3rd yr",
    initials: "P",
  },
  {
    quote: "Matched in under 2 mins. Driver was my own batchmate lol.",
    name: "Rohit",
    meta: "ECE 2nd yr",
    initials: "R",
  },
  {
    quote: "Finally a safe way to commute. Parents are relieved too.",
    name: "Sneha",
    meta: "IT 4th yr",
    initials: "S",
  },
];

function StatCard({
  slideActive,
  label,
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
}: {
  slideActive: boolean;
  label: string;
  value: number;
  prefix?: string;
  suffix: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const played = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!slideActive || !el) return;

    const format = (n: number) =>
      decimals > 0 ? n.toFixed(decimals) : Math.round(n).toLocaleString("en-IN");
    el.textContent = `${prefix}${format(0)}${suffix}`;

    if (prefersReducedMotion()) {
      el.textContent = `${prefix}${format(value)}${suffix}`;
      played.current = true;
      return;
    }

    if (played.current) return;
    played.current = true;

    ensureGsapPlugins();
    const obj = { v: 0 };
    gsap.to(obj, {
      v: value,
      duration: 2,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = `${prefix}${format(obj.v)}${suffix}`;
      },
    });
  }, [decimals, prefix, slideActive, suffix, value]);

  return (
    <div className="lp-glass relative overflow-hidden p-5 md:p-6">
      <div className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-gradient-to-r from-[#ff6b1a]/80 to-transparent" />
      <p className="font-dm text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f2f2f0]/45">{label}</p>
      <p className="mt-2 font-syne text-3xl font-extrabold tabular-nums text-[#f2f2f0] md:text-4xl">
        <span ref={ref} />
      </p>
    </div>
  );
}

export function SocialProof({ active = true }: { active?: boolean }) {
  const section = useRef<HTMLElement>(null);
  const played = useRef(false);

  useEffect(() => {
    if (!active || !section.current || prefersReducedMotion()) return;
    if (played.current) return;
    played.current = true;
    ensureGsapPlugins();
    const q = gsap.utils.selector(section.current);
    gsap.fromTo(
      q("[data-testimonial]"),
      { opacity: 0, y: 36 },
      { opacity: 1, y: 0, stagger: 0.12, duration: 0.75, ease: "power3.out" },
    );
  }, [active]);

  return (
    <section
      ref={section}
      id="social"
      className="relative flex min-h-full w-full flex-col justify-center overflow-hidden bg-[#07070d] px-6 py-24 md:min-h-[100dvh] md:px-12"
    >
      <div className="pointer-events-none absolute inset-0 lp-grid-bg opacity-40" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(255,107,26,0.08),transparent_55%)]" />

      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <StatCard key={s.label} slideActive={active} {...s} />
          ))}
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <article
              key={t.name}
              data-testimonial
              className="lp-glass group flex flex-col gap-4 p-5 transition-shadow duration-300 hover:shadow-[0_0_28px_rgba(255,107,26,0.15)] md:p-6"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#ff6b1a]/30 to-[#00d4ff]/20 font-syne text-sm font-bold text-[#f2f2f0]">
                  {t.initials}
                </div>
                <div>
                  <p className="font-dm text-sm font-semibold text-[#f2f2f0]">{t.name}</p>
                  <p className="font-dm text-xs text-[#f2f2f0]/45">{t.meta}</p>
                </div>
              </div>
              <p className="font-dm text-sm leading-relaxed text-[#f2f2f0]/70">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-auto flex gap-0.5 text-amber-400">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current opacity-90" />
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
