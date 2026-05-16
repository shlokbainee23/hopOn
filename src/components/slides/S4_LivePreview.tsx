import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { SlideCounter } from "@/components/landing-master/SlideCounter";
import { IconCheckCircle } from "@/components/landing-master/icons";
import { LANDING_SLIDE_COUNT } from "@/constants/landingSlides";

const RIDES = [
  { id: "1", route: "Miyapur → VNR", meta: "₹30 · 3 seats", tag: "Active" as const },
  { id: "2", route: "KPHB → VNR", meta: "₹25 · 1 seat", tag: "Full" as const },
  { id: "3", route: "Ameerpet → VNR", meta: "₹35 · 2 seats", tag: "Active" as const },
] as const;

const TAG_STYLES: Record<(typeof RIDES)[number]["tag"], string> = {
  Active: "border-hopon-success/35 bg-hopon-success/15 text-hopon-success",
  Full: "border-hopon-border bg-hopon-elevated/80 text-hopon-text-secondary",
};

export function S4_LivePreview() {
  const [selectedId, setSelectedId] = useState<string>("1");
  const [booking, setBooking] = useState(false);
  const selected = RIDES.find((r) => r.id === selectedId) ?? RIDES[0];

  const simulateBook = () => {
    if (selected.tag === "Full") return;
    setBooking(true);
    window.setTimeout(() => setBooking(false), 1400);
  };

  return (
    <HoponSlideShell
      visualVariant="preview"
      overlayStyle={{
        background:
          "linear-gradient(90deg, rgba(8,7,10,0.82) 0%, rgba(10,9,11,0.52) 48%, rgba(8,7,10,0.42) 100%)",
      }}
      watermark="PREVIEW"
      watermarkStyle={{ bottom: -22, right: -12, lineHeight: 1 }}
    >
      <SlideCounter index={3} total={LANDING_SLIDE_COUNT} />

      <div
        className="relative z-[10] flex h-full w-full flex-col px-4 pb-16 pt-24 sm:px-8 lg:flex-row lg:px-16 xl:px-[90px]"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <div className="flex w-full flex-col py-4 lg:w-[44%] lg:py-12 xl:py-[72px]">
          <p data-enter className="text-[11px] uppercase tracking-[4px] text-hopon-text-muted">
            Live app preview
          </p>
          <h2
            data-enter
            className="mt-4 font-extrabold leading-[0.98] text-hopon-text-primary"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px,3.4vw,62px)" }}
          >
            Tap a route.
            <br />
            <span className="text-hopon-text-primary">See it respond.</span>
          </h2>
          <p data-enter className="mt-5 max-w-md text-[14px] leading-[1.8] text-hopon-text-secondary">
            Try the mock — select a ride, watch status, and simulate a booking. The real app stays in sync the same
            way.
          </p>

          <ul data-enter className="mt-8 flex flex-col gap-3.5">
            {["Live seat counts", "Status chips", "One-tap request flow"].map((t) => (
              <li key={t} className="flex items-center gap-3.5 text-[14px] text-hopon-text-secondary">
                <IconCheckCircle className="text-hopon-success" />
                {t}
              </li>
            ))}
          </ul>

          <div data-enter className="mt-auto flex flex-wrap items-center gap-3 pt-8">
            <Link to="/login" className="btn-orange hoverable inline-flex h-12 items-center justify-center px-9 text-[14px]">
              Open app
            </Link>
            <span className="text-[12px] text-hopon-text-muted">Interactive demo →</span>
          </div>
        </div>

        <div className="relative mt-4 min-h-0 flex-1 sm:mt-6 sm:min-h-[280px] lg:mt-0 lg:min-h-[420px]">
          <motion.div
            data-enter
            layout
            className="glass-card hoverable relative w-full max-w-[520px] overflow-hidden rounded-[22px] lg:absolute lg:left-auto lg:right-0 lg:top-1/2 lg:-translate-y-1/2"
            style={{
              boxShadow: "0 18px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,106,26,0.1) inset",
            }}
          >
            <img
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.18]"
              src="/landing/app-preview.svg"
              alt=""
              aria-hidden
              draggable={false}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(15,12,10,0.72) 0%, rgba(15,12,10,0.86) 55%, rgba(15,12,10,0.92) 100%)",
              }}
              aria-hidden
            />
            <div className="border-b border-hopon-border bg-black/25 px-5 py-4 sm:px-6">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-hopon-text-muted">Find rides</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[14px] font-semibold text-hopon-text-primary sm:text-[15px]">{selected.route}</p>
                <span
                  className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${TAG_STYLES[selected.tag]}`}
                >
                  {selected.tag}
                </span>
              </div>
            </div>

            <div className="relative bg-[rgba(0,0,0,0.18)] p-4 sm:p-6" role="listbox" aria-label="Sample routes">
              <div className="grid gap-3">
                {RIDES.map((r) => {
                  const isSel = r.id === selectedId;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="option"
                      aria-selected={isSel}
                      onClick={() => setSelectedId(r.id)}
                      className={`rounded-2xl border px-4 py-4 text-left transition ${
                        isSel
                          ? "border-hopon-primary/45 bg-[rgba(255,106,26,0.12)] shadow-[0_8px_32px_rgba(0,0,0,0.35)]"
                          : "border-hopon-border bg-[rgba(20,16,12,0.75)] hover:border-hopon-border-hover"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-semibold text-hopon-text-primary">{r.route}</p>
                          <p className="mt-1 text-[12px] text-hopon-text-muted">{r.meta}</p>
                        </div>
                        <span className="shrink-0 rounded-full border border-hopon-border bg-black/30 px-2.5 py-1 text-[10px] font-semibold text-hopon-text-secondary">
                          {r.tag}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[12px] text-hopon-text-muted">Selected: {selected.route}</p>
                <button
                  type="button"
                  onClick={simulateBook}
                  disabled={selected.tag === "Full" || booking}
                  className="hoverable rounded-full border border-hopon-border bg-[rgba(20,16,12,0.92)] px-4 py-2 text-[12px] font-semibold text-hopon-text-primary transition enabled:hover:border-hopon-border-hover enabled:hover:bg-[rgba(26,22,18,0.98)] disabled:cursor-not-allowed disabled:opacity-[0.58]"
                >
                  {selected.tag === "Full" ? "No seats" : booking ? "Sending…" : "Request seat"}
                </button>
              </div>

              <AnimatePresence mode="wait">
                {booking ? (
                  <motion.p
                    key="toast"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="mt-4 rounded-xl border border-hopon-success/30 bg-hopon-success/10 px-3 py-2 text-center text-[12px] font-medium text-hopon-success"
                  >
                    Request sent — driver will see your seat ask.
                  </motion.p>
                ) : null}
              </AnimatePresence>
            </div>
          </motion.div>

          <div
            className="pointer-events-none absolute -right-8 top-1/2 h-[320px] w-[320px] -translate-y-1/2 rounded-full blur-3xl sm:h-[420px] sm:w-[420px]"
            style={{ background: "radial-gradient(circle, var(--color-ambient-radial), transparent 62%)" }}
            aria-hidden
          />
        </div>
      </div>
    </HoponSlideShell>
  );
}
