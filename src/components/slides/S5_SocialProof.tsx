import { HoponSlideShell } from "@/components/landing-master/HoponSlideShell";
import { SlideCounter } from "@/components/landing-master/SlideCounter";
import { LANDING_SLIDE_COUNT } from "@/constants/landingSlides";
import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    quote: "Finally stopped chasing random DMs. I see who’s driving, seats left, and price — all in one place.",
    name: "Ananya K.",
    role: "CSE · 3rd year",
    initials: "AK",
  },
  {
    quote: "Posted Miyapur → VNR twice a week. Bookings came in under a minute. Feels safer knowing it’s campus-only.",
    name: "Rohit M.",
    role: "ECE · 4th year",
    initials: "RM",
  },
  {
    quote: "The chat + status updates mean I’m not standing outside guessing if someone’s late.",
    name: "Sneha P.",
    role: "IT · 2nd year",
    initials: "SP",
  },
] as const;

export function S5_SocialProof() {
  return (
    <HoponSlideShell
      visualVariant="social"
      watermark="TRUST"
      watermarkStyle={{ bottom: 12, left: 40, lineHeight: 1 }}
    >
      <SlideCounter index={4} total={LANDING_SLIDE_COUNT} />

      <div
        className="relative z-[10] flex h-full min-h-0 w-full flex-col px-4 pb-16 pt-24 sm:px-8 lg:px-16 xl:px-[90px]"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <div data-enter className="max-w-3xl">
          <p className="text-[11px] uppercase tracking-[4px] text-hopon-text-muted">Students say</p>
          <h2
            className="mt-3 font-extrabold text-hopon-text-primary"
            style={{ fontFamily: "var(--font-display)", fontSize: "clamp(38px,3.6vw,60px)", lineHeight: 1.05 }}
          >
            Built with your campus
            <br />
            <span className="text-hopon-text-primary">in the loop.</span>
          </h2>
        </div>

        <div className="mt-10 grid flex-1 grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {TESTIMONIALS.map((t) => (
            <article
              key={t.name}
              data-enter
              className="glass-card hoverable flex flex-col rounded-[20px] p-6"
            >
              <div className="flex gap-0.5 text-hopon-text-secondary" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current text-current" aria-hidden />
                ))}
              </div>
              <p className="mt-4 flex-1 text-[14px] leading-[1.75] text-hopon-text-secondary">“{t.quote}”</p>
              <div className="mt-6 flex items-center gap-3">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hopon-border bg-hopon-elevated text-[12px] font-bold text-hopon-text-primary"
                  aria-hidden
                >
                  {t.initials}
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-hopon-text-primary">{t.name}</p>
                  <p className="text-[12px] text-hopon-text-muted">{t.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div
          data-enter
          className="mt-8 flex flex-wrap items-center justify-center gap-6 border-t border-hopon-border pt-8 text-center sm:justify-between sm:text-left"
        >
          <div>
            <p className="text-[28px] font-extrabold leading-none text-hopon-text-primary sm:text-[32px]">1,000+</p>
            <p className="mt-1 text-[12px] tracking-wide text-hopon-text-muted">verified students</p>
          </div>
          <div>
            <p className="text-[28px] font-extrabold leading-none text-hopon-success sm:text-[32px]">&lt;10s</p>
            <p className="mt-1 text-[12px] tracking-wide text-hopon-text-muted">typical match time</p>
          </div>
          <div>
            <p className="text-[28px] font-extrabold leading-none text-hopon-text-primary sm:text-[32px]">100%</p>
            <p className="mt-1 text-[12px] tracking-wide text-hopon-text-muted">@vnrvjiet accounts</p>
          </div>
        </div>
      </div>
    </HoponSlideShell>
  );
}
