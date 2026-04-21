import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { IconClock, IconEyeOff, IconTag } from "@/components/landing-master/icons";
import { SlideCounter } from "@/components/landing-master/SlideCounter";

function DotsPulse() {
  return (
    <span className="ml-1 inline-flex gap-0.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block h-1 w-1 rounded-full bg-white/70"
          style={{ animation: `hlm-pulse 1.2s ease-in-out ${i * 0.2}s infinite` }}
        />
      ))}
    </span>
  );
}

export function S2_Problem() {
  return (
    <HoponSlideShell
      visualVariant="flow"
      overlayStyle={{
        background:
          "linear-gradient(90deg, rgba(8,7,10,0.7) 0%, rgba(10,9,11,0.45) 45%, rgba(8,7,10,0.22) 100%)",
      }}
      watermark="COMMUTE"
      watermarkStyle={{ bottom: -30, right: -10, lineHeight: 1 }}
      glow={
        <div
          className="pointer-events-none absolute z-[3]"
          style={{
            width: 500,
            height: 400,
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(255,122,47,0.14), transparent 70%)",
            bottom: "10%",
            left: "-10%",
          }}
        />
      }
    >
      <SlideCounter index={1} />
      <div
        className="relative z-[10] flex h-full w-full flex-row px-[90px] pb-10 pt-4"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <div className="flex w-[52%] flex-col pt-20">
          <p data-enter className="text-[11px] uppercase tracking-[4px] text-[var(--muted)]">
            THE PROBLEM
          </p>
          <h1
            data-enter
            className="mt-4 font-extrabold leading-[0.95] text-[#F5F1EA]"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(44px,4.5vw,72px)" }}
          >
            Every morning.
            <br />
            Same wait.
            <br />
            Same <span style={{ color: "var(--orange)" }}>frustration.</span>
          </h1>
          <div className="mt-9 flex flex-col gap-3.5">
            {[
              {
                Icon: IconClock,
                title: "45+ minutes",
                sub: "wasted daily on commute uncertainty",
                n: "01",
              },
              {
                Icon: IconTag,
                title: "3× the cost",
                sub: "autos vs a shared campus ride",
                n: "02",
              },
              {
                Icon: IconEyeOff,
                title: "No visibility",
                sub: "into classmates sharing your route",
                n: "03",
              },
            ].map((c) => (
              <div
                key={c.n}
                data-enter
                className="glass-card relative flex items-center gap-[18px] border-l-[3px] border-l-[#FF7A2F] py-[22px] pl-6 pr-5"
                style={{ borderRadius: "0 18px 18px 0" }}
              >
                <span
                  className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 font-extrabold leading-none text-[rgba(255,255,255,0.04)]"
                  style={{ fontFamily: "var(--font-display)", fontSize: "72px" }}
                >
                  {c.n}
                </span>
                <c.Icon />
                <div className="relative z-[1] min-w-0 flex-1">
                  <div className="text-[17px] font-semibold text-white">{c.title}</div>
                  <div className="mt-1 text-[13px] text-[var(--muted)]">{c.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative w-[48%]">
          <div
            data-enter
            className="glass-card hlm-float absolute right-[6%] top-[38%] z-10 min-w-[200px] px-5 py-4"
            style={{ animationDuration: "4s" }}
          >
            <p className="text-[14px] font-medium text-white">
              Looking for a ride...
              <DotsPulse />
            </p>
          </div>
          <div
            data-enter
            className="glass-card absolute bottom-[30%] right-[8%] z-10 border border-red-500/35 bg-red-500/5 px-4 py-2 text-[12px] font-medium text-red-200/90"
          >
            Bus delayed · 24 min wait
          </div>
        </div>
      </div>
    </HoponSlideShell>
  );
}
