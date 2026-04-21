import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { SlideCounter } from "@/components/landing-master/SlideCounter";

const CONFETTI = [
  { bg: "#FF7A2F", tx: "-60px", ty: "-70px" },
  { bg: "#FF9A4D", tx: "70px", ty: "-50px" },
  { bg: "#4AD295", tx: "-50px", ty: "50px" },
  { bg: "#FFB07A", tx: "55px", ty: "45px" },
  { bg: "#FF9A4D", tx: "0px", ty: "-80px" },
  { bg: "#4AD295", tx: "-35px", ty: "60px" },
  { bg: "#FF7A2F", tx: "40px", ty: "-40px" },
  { bg: "#E8A878", tx: "-45px", ty: "-35px" },
];

export function S5_Payment() {
  return (
    <HoponSlideShell
      visualVariant="features"
      overlayStyle={{
        background: "linear-gradient(180deg, rgba(8,7,10,0.72) 0%, rgba(10,9,11,0.68) 100%)",
      }}
      watermark="SAFE"
      watermarkClassName="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
    >
      <SlideCounter index={4} />
      <div className="relative z-[10] h-full w-full px-[90px]" style={{ fontFamily: "var(--font-body)" }}>
        <div
          data-enter
          className="absolute left-1/2 top-[52px] w-full max-w-2xl -translate-x-1/2 text-center"
        >
          <p className="text-[11px] uppercase tracking-[4px] text-[var(--muted)]">DROPOFF</p>
          <h1
            className="mt-3 font-extrabold text-[#F5F1EA]"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(44px,4vw,72px)" }}
          >
            Zero friction.<span style={{ color: "var(--green)" }}> Zero cash.</span>
          </h1>
        </div>

        <div data-enter className="absolute left-1/2 top-1/2 z-[5] -translate-x-1/2 -translate-y-1/2">
          {CONFETTI.map((c, i) => (
            <span
              key={i}
              className="absolute left-1/2 top-1/2 h-2 w-2 rounded-full"
              style={
                {
                  background: c.bg,
                  "--tx": c.tx,
                  "--ty": c.ty,
                  animation: "hlm-confetti-fly 1.2s ease-out 0.8s both",
                } as CSSProperties
              }
            />
          ))}
          <div
            className="flex h-40 w-40 items-center justify-center rounded-full border-2 border-[#4AD295] bg-[rgba(74,210,149,0.08)] shadow-[0_12px_40px_rgba(74,210,149,0.22)]"
          >
            <svg width="80" height="80" viewBox="0 0 100 100" aria-hidden>
              <polyline
                points="16,40 34,58 64,22"
                stroke="#4AD295"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                strokeDasharray="100"
                strokeDashoffset="100"
                style={{ animation: "hlm-check-draw 0.8s ease-out 0.5s forwards" }}
              />
            </svg>
          </div>
        </div>

        <div data-enter className="glass-card absolute left-[10%] top-[22%] z-[8] min-w-[160px] px-7 py-5">
          <p className="text-[10px] uppercase tracking-[2px] text-[var(--muted)]">CHARGED</p>
          <p className="mt-1 text-[42px] font-bold text-[#FF7A2F]" style={{ fontFamily: "var(--font-display)" }}>
            ₹30
          </p>
        </div>
        <div data-enter className="glass-card absolute right-[10%] top-[22%] z-[8] min-w-[160px] px-7 py-5">
          <p className="text-[10px] uppercase tracking-[2px] text-[var(--muted)]">STATUS</p>
          <p className="mt-1 text-[26px] font-bold text-[#4AD295]" style={{ fontFamily: "var(--font-display)" }}>
            Arrived Safely
          </p>
        </div>
        <div data-enter className="glass-card absolute bottom-[20%] left-[10%] z-[8] min-w-[160px] px-7 py-5">
          <p className="text-[10px] uppercase tracking-[2px] text-[var(--muted)]">YOUR RATING</p>
          <p className="mt-1 text-[28px] text-[#FF7A2F]">★★★★★</p>
          <p className="mt-1 text-[11px] text-[var(--muted)]">Tap to rate</p>
        </div>
        <div data-enter className="glass-card absolute bottom-[20%] right-[10%] z-[8] min-w-[160px] px-7 py-5">
          <p className="text-[10px] uppercase tracking-[2px] text-[var(--muted)]">RIDE TIME</p>
          <p className="mt-1 text-[42px] font-bold text-[#E8A878]" style={{ fontFamily: "var(--font-display)" }}>
            22 min
          </p>
        </div>

        <div
          data-enter
          className="absolute bottom-[52px] left-1/2 w-full max-w-xl -translate-x-1/2 text-center"
        >
          <p className="text-[14px] text-[var(--muted)]">Payments are automatic. Rate in one tap. Done.</p>
          <Link
            to="/find"
            className="hoverable mt-2 inline-block text-[13px] font-medium text-[#FF7A2F]"
          >
            Book next ride →
          </Link>
        </div>
      </div>
    </HoponSlideShell>
  );
}
