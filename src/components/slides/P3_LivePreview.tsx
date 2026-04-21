import { Link } from "react-router-dom";
import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { SlideCounter } from "@/components/landing-master/SlideCounter";
import { IconCheckCircle } from "@/components/landing-master/icons";

const STATUS = [
  { label: "Active", color: "border-[rgba(74,222,128,0.35)] bg-[rgba(74,222,128,0.14)] text-[#4ADE80]" },
  { label: "Full", color: "border-hopon-border bg-[rgba(20,16,12,0.95)] text-white/80" },
  { label: "Completed", color: "border-[rgba(232,168,120,0.35)] bg-[rgba(232,168,120,0.12)] text-[#E8A878]" },
] as const;

export function P3_LivePreview() {
  return (
    <HoponSlideShell
      visualVariant="preview"
      overlayStyle={{
        background:
          "linear-gradient(90deg, rgba(8,7,10,0.68) 0%, rgba(10,9,11,0.4) 46%, rgba(8,7,10,0.18) 100%)",
      }}
      watermark="PREVIEW"
      watermarkStyle={{ bottom: -22, right: -12, lineHeight: 1 }}
    >
      <SlideCounter index={2} total={4} />

      <div
        className="relative z-[10] flex h-full w-full flex-row px-[90px] pb-16 pt-6"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <div className="flex w-[44%] flex-col py-[72px]">
          <p data-enter className="text-[11px] uppercase tracking-[4px] text-hopon-text-muted">
            LIVE APP PREVIEW
          </p>
          <h2
            data-enter
            className="mt-4 font-extrabold leading-[0.98] text-hopon-text-primary"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(40px,3.6vw,62px)" }}
          >
            Feels like a
            <br />
            real product —
            <br />
            <span className="text-hopon-text-primary">because it is.</span>
          </h2>
          <p data-enter className="mt-5 max-w-md text-[14px] leading-[1.8] text-hopon-text-secondary">
            Browse rides, see availability, and book a seat with status updates that stay in sync.
          </p>

          <ul data-enter className="mt-8 flex flex-col gap-3.5">
            {["Find rides instantly", "Seat & status indicators", "In-app chat + trust cues"].map((t) => (
              <li key={t} className="flex items-center gap-3.5 text-[14px] text-hopon-text-secondary">
                <IconCheckCircle />
                {t}
              </li>
            ))}
          </ul>

          <div data-enter className="mt-auto flex items-center gap-3">
            <Link to="/login" className="btn-orange hoverable inline-flex h-12 items-center justify-center px-9 text-[14px]">
              Open app
            </Link>
            <span className="text-[12px] text-hopon-text-muted">Preview updates with live data.</span>
          </div>
        </div>

        <div className="relative flex-1">
          <div
            data-enter
            className="glass-card hoverable absolute right-0 top-1/2 w-full max-w-[520px] -translate-y-1/2 overflow-hidden rounded-[22px]"
            style={{
              boxShadow:
                "0 18px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,106,26,0.12) inset, 0 0 36px rgba(255,106,26,0.05)",
            }}
          >
            <img
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.22]"
              src="/landing/app-preview.svg"
              alt=""
              aria-hidden="true"
              draggable={false}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(18,12,10,0.70) 0%, rgba(18,12,10,0.86) 55%, rgba(18,12,10,0.92) 100%)",
              }}
              aria-hidden
            />
            <div className="border-b border-hopon-border-accent bg-black/25 px-6 py-4">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-hopon-text-muted">Find rides</p>
              <div className="mt-2 flex items-center justify-between">
                <p className="text-[15px] font-semibold text-hopon-text-primary">Miyapur → VNR VJIET</p>
                <div className="flex items-center gap-2">
                  {STATUS.map((s) => (
                    <span
                      key={s.label}
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${s.color}`}
                    >
                      {s.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative bg-[rgba(0,0,0,0.18)] p-6">
              <div className="grid gap-4">
                {[
                  { route: "Miyapur → VNR", meta: "₹30 · 3 seats", tag: "Active" },
                  { route: "KPHB → VNR", meta: "₹25 · 1 seat", tag: "Full" },
                  { route: "Ameerpet → VNR", meta: "₹35 · 2 seats", tag: "Active" },
                ].map((r, i) => (
                  <div
                    key={r.route}
                    className="rounded-2xl border border-hopon-border-accent bg-[rgba(20,16,12,0.9)] px-5 py-4"
                    style={{
                      transform: `translateZ(${18 - i * 6}px)`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-hopon-text-primary">{r.route}</p>
                        <p className="mt-1 text-[12px] text-hopon-text-muted">{r.meta}</p>
                      </div>
                      <span className="rounded-full border border-hopon-border bg-black/30 px-2.5 py-1 text-[10px] font-semibold text-hopon-text-secondary">
                        {r.tag}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between">
                <p className="text-[12px] text-hopon-text-muted">Status indicators update in real time.</p>
                <span className="text-[12px] font-semibold text-hopon-text-secondary">View details →</span>
              </div>
            </div>
          </div>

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
