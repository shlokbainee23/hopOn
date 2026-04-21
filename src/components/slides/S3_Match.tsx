import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { IconLock, IconTarget, IconZap } from "@/components/landing-master/icons";
import { SlideCounter } from "@/components/landing-master/SlideCounter";

export function S3_Match() {
  return (
    <HoponSlideShell
      visualVariant="flow"
      overlayStyle={{
        background: "linear-gradient(180deg, rgba(8,7,10,0.78) 0%, rgba(10,9,11,0.76) 100%)",
      }}
      watermark="MATCH"
      watermarkClassName="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      watermarkStyle={{ opacity: 0.65 }}
    >
      <SlideCounter index={2} />
      <div className="relative z-[10] h-full w-full px-[90px] pb-24 pt-4" style={{ fontFamily: "var(--font-body)" }}>
        <p
          data-enter
          className="absolute left-1/2 top-8 -translate-x-1/2 text-center text-[11px] uppercase tracking-[4px] text-[var(--muted)]"
        >
          HOW IT WORKS · STEP 01
        </p>
        <h1
          data-enter
          className="absolute left-1/2 top-[72px] w-full max-w-4xl -translate-x-1/2 text-center font-extrabold leading-tight text-[#F5F1EA]"
          style={{ fontFamily: "var(--font-display)", fontSize: "clamp(40px,4vw,64px)" }}
        >
          In seconds, <span style={{ color: "var(--cyan)" }}>not minutes.</span>
        </h1>

        <div className="absolute inset-0 top-0 overflow-hidden" aria-hidden>
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 900" preserveAspectRatio="none">
            <defs>
              <linearGradient id="hlm-line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FF7A2F" />
                <stop offset="100%" stopColor="#FF9A4D" />
              </linearGradient>
              <filter id="hlm-line-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              d="M 200,520 C 500,520 900,220 1350,220"
              fill="none"
              stroke="url(#hlm-line-grad)"
              strokeWidth="2"
              filter="url(#hlm-line-glow)"
              strokeDasharray="1200"
              strokeDashoffset="1200"
              className="match-line-animate"
            />
          </svg>
        </div>

        <div data-enter className="absolute bottom-[26%] left-[14%] z-[6] flex flex-col items-center">
          <div
            className="relative flex h-[60px] w-[60px] items-center justify-center rounded-full bg-[#FF7A2F] text-[14px] font-bold text-white shadow-[0_8px_28px_rgba(255,122,47,0.35)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            YOU
            <span
              className="pointer-events-none absolute inset-[-6px] rounded-full border-2 border-[#FF7A2F]/55"
              style={{ animation: "hlm-pulse 2s ease-out infinite" }}
            />
          </div>
          <span className="mt-2 text-center text-[12px] text-[var(--muted)]">Miyapur</span>
        </div>

        <div data-enter className="absolute right-[12%] top-[22%] z-[6] flex flex-col items-center">
          <div
            className="relative flex h-[60px] w-[60px] items-center justify-center rounded-full border-2 border-[#E8A878] bg-[rgba(232,168,120,0.14)] text-[14px] font-bold text-[#F0D4B8] shadow-[0_6px_20px_rgba(255,140,80,0.2)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            SB
            <span
              className="pointer-events-none absolute inset-[-6px] rounded-full border-2 border-[#E8A878]/45"
              style={{ animation: "hlm-pulse 2s ease-out infinite" }}
            />
          </div>
          <span className="mt-2 text-center text-[12px] text-[var(--muted)]">VNR VJIET</span>
        </div>

        <div className="hlm-match-pop glass-card absolute left-1/2 top-[45%] z-[8] w-[min(92vw,360px)] -translate-x-1/2 -translate-y-1/2 border border-[rgba(255,140,60,0.22)] px-8 py-7 shadow-[0_16px_48px_rgba(0,0,0,0.45)]">
          <p className="text-[11px] uppercase tracking-[2px] text-[#FF7A2F]">✦ Match Confirmed</p>
          <p className="mt-2.5 text-[18px] font-semibold text-white">shlokbainee23 → VNR VJIET</p>
          <p className="mt-1.5 text-[13px] text-[var(--muted)]">Car · ₹30/seat · 2 min away</p>
          <div className="my-4 h-px w-full bg-white/[0.08]" />
          <button type="button" className="btn-orange hoverable h-12 w-full text-[14px]">
            Confirm Ride
          </button>
        </div>

        <div
          data-enter
          className="absolute bottom-[60px] left-1/2 z-[10] flex -translate-x-1/2 flex-wrap justify-center gap-3"
        >
          <span className="flex items-center gap-2 rounded-full border border-[rgba(255,140,60,0.28)] bg-[var(--orange-soft)] px-[18px] py-2 text-[12px] font-medium text-[#F5F1EA]">
            <IconLock /> Verified students only
          </span>
          <span className="flex items-center gap-2 rounded-full border border-[rgba(232,168,120,0.35)] bg-[rgba(232,168,120,0.1)] px-[18px] py-2 text-[12px] font-medium text-[#F5F1EA]">
            <IconTarget /> Route-based matching
          </span>
          <span className="flex items-center gap-2 rounded-full border border-[rgba(74,210,149,0.35)] bg-[rgba(74,210,149,0.1)] px-[18px] py-2 text-[12px] font-medium text-[#F5F1EA]">
            <IconZap /> Real-time availability
          </span>
        </div>
      </div>
    </HoponSlideShell>
  );
}
