import { Link } from "react-router-dom";
import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { IconCheckCircle } from "@/components/landing-master/icons";
import { SlideCounter } from "@/components/landing-master/SlideCounter";

const FEATURES = [
  {
    title: "Real-time rides",
    desc: "See rides update instantly — seats, status, and new matches as they happen.",
    img: "/landing/feature-realtime.svg",
  },
  {
    title: "Verified campus users",
    desc: "Built for VNRVJIET — no random strangers, just your campus network.",
    img: "/landing/feature-trust.svg",
  },
  {
    title: "Transparent pricing",
    desc: "Clear per-seat cost up front. No bargaining, no surprises.",
    img: "/landing/feature-route.svg",
  },
  {
    title: "Booking system",
    desc: "Request a seat, chat in-app, and track ride status end-to-end.",
    img: "/landing/feature-realtime.svg",
  },
] as const;

export function P2_Features() {
  return (
    <HoponSlideShell
      visualVariant="features"
      watermark="FEATURES"
      watermarkStyle={{ bottom: 10, left: 46, lineHeight: 1 }}
    >
      <SlideCounter index={1} total={4} />

      <div
        className="relative z-[10] flex h-full w-full min-h-0 flex-col px-[90px] pb-14 pt-12"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <div data-enter className="max-w-2xl">
          <p className="text-[11px] uppercase tracking-[4px] text-[var(--muted)]">WHAT YOU GET</p>
          <h2
            className="mt-3 font-extrabold text-[#F5F1EA]"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(44px,4vw,72px)" }}
          >
            Built for campus.
            <br />
            <span style={{ color: "var(--orange)" }}>Designed</span> like a product.
          </h2>
          <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-[rgba(255,240,220,0.68)]">
            Four essentials — real-time matching, verified users, transparent pricing, and a booking flow that feels
            effortless.
          </p>
        </div>

        <div data-enter className="mt-10 grid min-h-0 flex-1 grid-cols-2 gap-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="glass-card hoverable relative overflow-hidden px-8 py-7"
            >
              <img
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.22]"
                src={f.img}
                alt=""
                aria-hidden="true"
                draggable={false}
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(18,12,10,0.70) 0%, rgba(18,12,10,0.82) 52%, rgba(18,12,10,0.90) 100%)",
                }}
                aria-hidden
              />
              <div
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl"
                style={{ background: "radial-gradient(circle, rgba(255,122,47,0.18), transparent 60%)" }}
                aria-hidden
              />
              <div className="relative flex items-start gap-3.5">
                <div className="mt-0.5">
                  <IconCheckCircle />
                </div>
                <div className="min-w-0">
                  <p className="text-[16px] font-semibold text-white">{f.title}</p>
                  <p className="mt-2 text-[13px] leading-[1.7] text-[var(--muted)]">{f.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div data-enter className="mt-8 flex items-center justify-between">
          <p className="text-[12px] tracking-[2px] text-[var(--muted)]">Verified · Cashless · Tracked</p>
          <Link to="/login" className="hoverable text-[13px] font-medium text-[#FF7A2F]">
            Open app →
          </Link>
        </div>
      </div>
    </HoponSlideShell>
  );
}

