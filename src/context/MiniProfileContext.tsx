import { BadgeCheck, MapPin } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { fetchMiniProfile, type MiniProfileResponse } from "@/services/api/fetchMiniProfile";
import { formatNameShort, initialFromName } from "@/utils/nameFormat";

export type MiniProfileOpenOptions = {
  userId: string;
  /** Shown while loading or if API name is empty */
  fallbackName?: string;
  routeFrom?: string;
  routeTo?: string;
};

type MiniProfileContextValue = {
  openMiniProfile: (opts: MiniProfileOpenOptions) => void;
};

const MiniProfileContext = createContext<MiniProfileContextValue | null>(null);

export function useMiniProfile(): MiniProfileContextValue {
  const ctx = useContext(MiniProfileContext);
  if (!ctx) {
    return {
      openMiniProfile: () => {
        /* no-op outside provider */
      },
    };
  }
  return ctx;
}

function formatLastActive(iso: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return null;
  }
}

function MiniProfileDialogBody({
  open,
  onOpenChange,
  opts,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  opts: MiniProfileOpenOptions | null;
}) {
  const [data, setData] = useState<MiniProfileResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !opts?.userId) {
      setData(null);
      setError(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setData(null);
    void fetchMiniProfile(opts.userId)
      .then((r) => {
        if (!cancelled) setData(r);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not load profile.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, opts?.userId]);

  const rawDisplay = (data?.name?.trim() || opts?.fallbackName?.trim() || "").trim();
  const displayName = rawDisplay ? formatNameShort(rawDisplay) : "Student";
  const initial = rawDisplay ? initialFromName(rawDisplay) : "?";
  const lastActiveLabel = formatLastActive(data?.lastActiveAt ?? null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden border-[rgba(255,255,255,0.08)] bg-[rgba(15,15,15,0.98)] p-0">
        <div className="relative px-5 pb-5 pt-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-600 text-2xl font-bold text-white shadow-[0_0_24px_-6px_rgba(255,122,26,0.65)] ring-2 ring-brand-400/30">
              {initial}
            </div>
            <h2 className="hopon-card-heading mt-3 !text-xl">{displayName}</h2>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-500/25">
              <BadgeCheck className="h-3.5 w-3.5" />
              Verified student
            </div>
          </div>

          <div className="mt-5 space-y-3 border-t border-white/[0.08] pt-4 text-left text-sm">
            {loading && (
              <p className="text-center text-xs font-medium text-[rgba(255,255,255,0.6)]">Loading profile…</p>
            )}
            {error && <p className="text-center text-xs font-semibold text-red-400">{error}</p>}
            {!loading && !error && data && (
              <>
                {data.email ? (
                  <p className="break-all text-[13px] font-medium text-[rgba(255,255,255,0.78)]">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-[rgba(255,255,255,0.5)]">
                      Email
                    </span>
                    <br />
                    <span className="text-white">{data.email}</span>
                  </p>
                ) : null}
                <p className="text-[rgba(255,255,255,0.85)]">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-[rgba(255,255,255,0.5)]">
                    Completed rides
                  </span>
                  <br />
                  <span className="text-lg font-bold tabular-nums text-[#ff9a40]">{data.completedRides}</span>
                  <span className="text-xs font-medium text-[rgba(255,255,255,0.55)]"> as driver</span>
                </p>
                {lastActiveLabel && (
                  <p className="text-[12px] font-medium text-[rgba(255,255,255,0.65)]">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-[rgba(255,255,255,0.45)]">
                      Last active
                    </span>
                    <br />
                    {lastActiveLabel}
                  </p>
                )}
              </>
            )}
          </div>

          {opts?.routeFrom && opts?.routeTo && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.04)] px-3 py-2.5 text-[11px]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ff9a40]" />
              <div>
                <span className="font-semibold uppercase tracking-wide text-[rgba(255,255,255,0.5)]">This ride</span>
                <p className="mt-0.5 font-semibold text-white">
                  {opts.routeFrom} <span className="text-brand-500/90">→</span> {opts.routeTo}
                </p>
              </div>
            </div>
          )}

          <Button type="button" className="mt-5 h-10 w-full" variant="secondary" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function MiniProfileProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [opts, setOpts] = useState<MiniProfileOpenOptions | null>(null);

  const openMiniProfile = useCallback((o: MiniProfileOpenOptions) => {
    if (!o.userId?.trim()) return;
    setOpts(o);
    setOpen(true);
  }, []);

  const value = useMemo(() => ({ openMiniProfile }), [openMiniProfile]);

  return (
    <MiniProfileContext.Provider value={value}>
      {children}
      <MiniProfileDialogBody open={open} onOpenChange={setOpen} opts={opts} />
    </MiniProfileContext.Provider>
  );
}
