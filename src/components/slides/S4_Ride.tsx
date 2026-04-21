import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { IconAlertTriangle, IconCheckCircle } from "@/components/landing-master/icons";
import { SlideCounter } from "@/components/landing-master/SlideCounter";

export function S4_Ride() {
  return (
    <HoponSlideShell
      visualVariant="preview"
      overlayStyle={{
        background:
          "linear-gradient(90deg, rgba(8,7,10,0.65) 0%, rgba(10,9,11,0.42) 48%, rgba(8,7,10,0.2) 100%)",
      }}
      watermark="RIDE"
      watermarkStyle={{ bottom: -24, right: -12, lineHeight: 1 }}
    >
      <SlideCounter index={3} />
      <div
        className="relative z-[10] flex h-full w-full flex-row px-[90px] pb-16 pt-4"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <div className="flex w-[44%] flex-col py-[72px]">
          <p data-enter className="text-[11px] uppercase tracking-[4px] text-[var(--muted)]">
            DURING YOUR RIDE
          </p>
          <h1
            data-enter
            className="mt-4 font-extrabold leading-[0.95] text-[#F5F1EA]"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(40px,3.8vw,64px)" }}
          >
            Every ride,
            <br />
            tracked.
            <br />
            <span style={{ color: "var(--cyan)" }}>Every seat,</span>
            <br />
            trusted.
          </h1>
          <ul data-enter className="mt-8 flex flex-col gap-3.5">
            {[
              "Live GPS route shared with contacts",
              "In-app chat with your driver",
              "Campus-ID verified co-passengers",
            ].map((t) => (
              <li key={t} className="flex items-center gap-3.5 text-[14px] text-[rgba(255,240,220,0.85)]">
                <IconCheckCircle />
                {t}
              </li>
            ))}
            <li className="flex items-center gap-3.5 text-[14px] text-[rgba(255,240,220,0.85)]">
              <IconAlertTriangle />
              Emergency SOS — one tap
            </li>
          </ul>

          <div data-enter className="glass-card mt-auto w-full max-w-md overflow-hidden rounded-[18px]">
            <div className="p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[14px] font-medium text-white">
                  <span className="pulse-dot" />
                  On route · ETA 8 min
                </div>
                <span className="text-[14px] font-semibold text-[#FF7A2F]">₹30 on arrival</span>
              </div>
              <div className="relative mt-4 h-[120px] overflow-hidden rounded-[10px] border border-dashed border-[rgba(255,140,60,0.2)] bg-[rgba(255,122,47,0.06)]">
                <div className="absolute left-4 right-4 top-1/2 h-0 -translate-y-1/2 border-t border-dashed border-[rgba(255,140,60,0.3)]" />
                <div className="hlm-car-dot absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-[#FF7A2F] shadow-[0_4px_16px_rgba(255,122,47,0.35)]" />
              </div>
              <p className="mt-3 text-[12px] text-[var(--muted)]">shlokbainee23 is driving · 4.9★</p>
            </div>
          </div>
        </div>
        <div className="relative flex-1">
          <div
            data-enter
            className="glass-card absolute bottom-20 right-12 z-10 px-[22px] py-4"
          >
            <p className="text-[10px] uppercase tracking-[2px] text-[#E8A878]">LIVE TRACKING</p>
            <div className="mt-2 flex items-center gap-2 text-[14px] font-medium text-white">
              <span className="pulse-dot" />
              On route · ETA 8 min
            </div>
            <p className="mt-1.5 text-[12px] text-[var(--muted)]">₹30 charged on arrival</p>
          </div>
        </div>
      </div>
    </HoponSlideShell>
  );
}
