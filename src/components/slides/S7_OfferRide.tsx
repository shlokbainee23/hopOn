import { useEffect, useRef } from "react";
import { useSlideDeck } from "@/components/slide-deck/SlideDeckContext";
import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { SlideCounter } from "@/components/landing-master/SlideCounter";
import { runTypewriterSequence } from "@/utils/slideDeckAnimations";

export function S7_OfferRide() {
  const { current } = useSlideDeck();
  const active = current === 6;
  const fromRef = useRef<HTMLSpanElement>(null);
  const toRef = useRef<HTMLSpanElement>(null);
  const dateRef = useRef<HTMLSpanElement>(null);
  const cancelRef = useRef<(() => void) | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!active) {
      cancelRef.current?.();
      cancelRef.current = null;
      if (fromRef.current) fromRef.current.textContent = "";
      if (toRef.current) toRef.current.textContent = "";
      if (dateRef.current) dateRef.current.textContent = "";
      btnRef.current?.classList.remove("hlm-publish-pulse");
      return;
    }
    const from = fromRef.current;
    const to = toRef.current;
    const date = dateRef.current;
    if (!from || !to || !date) return;
    cancelRef.current?.();
    from.textContent = "";
    to.textContent = "";
    date.textContent = "";
    cancelRef.current = runTypewriterSequence(
      [
        { el: from, text: "Miyapur", delayMs: 200 },
        { el: to, text: "VNR VJIET", delayMs: 500 },
        { el: date, text: "Today · 8:30 AM", delayMs: 1000 },
      ],
      80,
      () => btnRef.current?.classList.add("hlm-publish-pulse"),
    );
    return () => {
      cancelRef.current?.();
      btnRef.current?.classList.remove("hlm-publish-pulse");
    };
  }, [active]);

  return (
    <HoponSlideShell
      visualVariant="hero"
      overlayStyle={{
        background:
          "linear-gradient(90deg, rgba(8,7,10,0.35) 0%, rgba(10,9,11,0.5) 45%, rgba(8,7,10,0.82) 100%)",
      }}
      watermark="DRIVE"
      watermarkClassName="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
    >
      <SlideCounter index={6} />
      <div
        className="relative z-[10] flex h-full w-full flex-row px-[90px] pb-14 pt-4"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <div className="flex w-[48%] flex-col pt-[72px]">
          <p data-enter className="text-[11px] uppercase tracking-[4px] text-[var(--muted)]">
            FOR DRIVERS
          </p>
          <h1
            data-enter
            className="mt-4 font-extrabold leading-[0.9] text-[#F5F1EA]"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(40px,3.8vw,64px)" }}
          >
            Going anyway?
            <br />
            <span style={{ color: "var(--orange)" }}>Take someone</span>
            <br />
            with you.
          </h1>
          <p data-enter className="mt-4 max-w-[340px] text-[15px] text-[var(--muted)]">
            Offer your empty seats, split the fuel cost, and make someone&apos;s commute better.
          </p>

          <div data-enter className="relative mt-9">
            <div
              className="absolute bottom-[50px] left-[11px] top-3 w-0.5"
              style={{
                background: "linear-gradient(var(--orange), rgba(255,122,47,0.1))",
              }}
            />
            {[
              { n: "1", title: "Set your route & time", d: "30 seconds" },
              { n: "2", title: "Publish your listing", d: "One tap" },
              { n: "3", title: "Earn per seat", d: "Auto-calculated" },
            ].map((s) => (
              <div key={s.n} className="mb-7 flex gap-5">
                <div
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FF7A2F] text-[11px] font-bold text-white"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {s.n}
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-white">{s.title}</p>
                  <p className="mt-0.5 text-[12px] text-[var(--muted)]">{s.d}</p>
                </div>
              </div>
            ))}
          </div>

          <div
            data-enter
            className="glass-card mt-auto border border-[rgba(255,122,47,0.2)] px-6 py-5"
          >
            <p className="text-[10px] uppercase tracking-[2px] text-[#FF7A2F]">YOUR ESTIMATED EARNINGS</p>
            <div className="mt-3.5 flex flex-col gap-2 text-[14px] text-white">
              <p>
                3 seats × ₹30 = <span className="font-bold text-[#FF7A2F]">₹90</span> / trip
              </p>
              <p>
                5 trips/week = <span className="font-bold text-[#FF7A2F]">₹450</span> / week
              </p>
              <p className="pt-1 text-[15px] font-semibold">
                Monthly:{" "}
                <span className="text-[18px] text-[#FF7A2F]" style={{ fontFamily: "var(--font-display)" }}>
                  ₹1,800
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <div
            data-enter
            className="glass-card w-[380px] border border-[rgba(255,122,47,0.22)] px-8 py-8 shadow-[0_20px_48px_rgba(0,0,0,0.35)]"
          >
            <p className="mb-6 text-center text-[11px] uppercase tracking-[3px] text-[#FF7A2F]">
              OFFER A RIDE
            </p>
            <div className="flex flex-col gap-3.5">
              <div>
                <p className="mb-1.5 text-[10px] uppercase tracking-[2px] text-[var(--muted)]">FROM</p>
                <div className="rounded-[10px] border border-white/10 bg-white/[0.05] px-4 py-3 text-[14px] text-white">
                  <span ref={fromRef} />
                </div>
              </div>
              <div>
                <p className="mb-1.5 text-[10px] uppercase tracking-[2px] text-[var(--muted)]">TO</p>
                <div className="rounded-[10px] border border-white/10 bg-white/[0.05] px-4 py-3 text-[14px] text-white">
                  <span ref={toRef} />
                </div>
              </div>
              <div>
                <p className="mb-1.5 text-[10px] uppercase tracking-[2px] text-[var(--muted)]">DATE</p>
                <div className="rounded-[10px] border border-white/10 bg-white/[0.05] px-4 py-3 text-[14px] text-white">
                  <span ref={dateRef} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <p className="mb-1.5 text-[10px] uppercase tracking-[2px] text-[var(--muted)]">PRICE</p>
                  <div className="rounded-[10px] border border-[rgba(255,122,47,0.3)] bg-[rgba(255,122,47,0.08)] px-4 py-3 text-[14px] font-medium text-[#FF7A2F]">
                    ₹30 / seat
                  </div>
                </div>
                <div>
                  <p className="mb-1.5 text-[10px] uppercase tracking-[2px] text-[var(--muted)]">SEATS</p>
                  <div className="rounded-[10px] border border-white/10 bg-white/[0.05] px-4 py-3 text-[14px] text-white">
                    3 seats
                  </div>
                </div>
              </div>
              <div>
                <p className="mb-1.5 text-[10px] uppercase tracking-[2px] text-[var(--muted)]">PICKUP POINTS</p>
                <div className="rounded-[10px] border border-dashed border-white/12 px-4 py-3 text-[13px] text-[var(--muted)]">
                  Add a stop...
                </div>
              </div>
            </div>
            <button
              ref={btnRef}
              type="button"
              className="btn-orange hoverable mt-2 h-[52px] w-full text-[15px]"
            >
              Publish Ride
            </button>
          </div>
        </div>
      </div>
    </HoponSlideShell>
  );
}
