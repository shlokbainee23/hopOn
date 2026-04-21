import { MapPin } from "lucide-react";
import { createPortal } from "react-dom";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { getConnectedPlaces, resolveCanonicalStop } from "@/data/hoponRoutes";
import type { RecentRoutePair } from "@/hooks/useRecentRoutes";
import { cn } from "@/utils/cn";
import {
  buildFlatSelectableItems,
  computeSuggestionGroups,
  filterRecentRoutesByQuery,
  hasNoSearchResults,
  splitHighlight,
  type FlatComboItem,
} from "./routeLocationComboLogic";

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const parts = splitHighlight(text, query);
  if (!parts) return <>{text}</>;
  return (
    <>
      {parts.before}
      <mark className="rounded-sm bg-[rgba(255,120,0,0.28)] px-0.5 font-semibold text-white">{parts.match}</mark>
      {parts.after}
    </>
  );
}

export type RouteLocationInputProps = {
  mode: "from" | "to";
  value: string;
  onChange: (next: string) => void;
  peerFromValue?: string;
  recentRoutes: RecentRoutePair[];
  onApplyPair: (from: string, to: string) => void;
  className?: string;
  inputClassName?: string;
  placeholder?: string;
  iconClassName?: string;
  /** Renders a QA checklist + quick self-check; does not affect production behavior */
  routeComboDebug?: boolean;
};

const sectionLabel = "hopon-label px-3 py-1.5";

export function RouteLocationInput({
  mode,
  value,
  onChange,
  peerFromValue = "",
  recentRoutes,
  onApplyPair,
  className,
  inputClassName,
  placeholder,
  iconClassName,
  routeComboDebug = false,
}: RouteLocationInputProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({});
  const [selfCheckMsg, setSelfCheckMsg] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const resolvedFrom = useMemo(() => resolveCanonicalStop(peerFromValue), [peerFromValue]);

  const connected = useMemo(() => {
    if (mode !== "to" || !resolvedFrom) return null;
    return getConnectedPlaces(resolvedFrom);
  }, [mode, resolvedFrom]);

  const trimmedValue = value.trim();

  const filteredRecent = useMemo(
    () => filterRecentRoutesByQuery(recentRoutes, value),
    [recentRoutes, value],
  );

  const { primarySuggestions, secondarySuggestions } = useMemo(
    () => computeSuggestionGroups(mode, value, peerFromValue),
    [mode, value, peerFromValue],
  );

  const secondaryVisible = useMemo(() => secondarySuggestions.slice(0, 40), [secondarySuggestions]);

  const flatItems = useMemo(
    () => buildFlatSelectableItems(filteredRecent, primarySuggestions, secondaryVisible),
    [filteredRecent, primarySuggestions, secondaryVisible],
  );

  const noResults = hasNoSearchResults(
    value,
    filteredRecent.length,
    primarySuggestions.length,
    secondaryVisible.length,
  );

  const showRecent = filteredRecent.length > 0 && open;

  const updatePanelPosition = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPanelStyle({
      position: "fixed",
      top: r.bottom + 6,
      left: r.left,
      width: r.width,
      zIndex: 9999,
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePanelPosition();
    const ro = new ResizeObserver(updatePanelPosition);
    ro.observe(document.documentElement);
    window.addEventListener("scroll", updatePanelPosition, true);
    window.addEventListener("resize", updatePanelPosition);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", updatePanelPosition, true);
      window.removeEventListener("resize", updatePanelPosition);
    };
  }, [open, updatePanelPosition]);

  useEffect(() => {
    if (!open) return;
    if (flatItems.length === 0) {
      setHighlightedIndex(-1);
      return;
    }
    setHighlightedIndex(0);
  }, [open, flatItems]);

  useEffect(() => {
    if (!routeComboDebug) return;
    const w = window as unknown as { __hoponRouteCombo?: object };
    w.__hoponRouteCombo = {
      isOpen: () => open,
      getHighlightedIndex: () => highlightedIndex,
      getFlatLength: () => flatItems.length,
      getNoResults: () => noResults,
    };
    return () => {
      delete w.__hoponRouteCombo;
    };
  }, [routeComboDebug, open, highlightedIndex, flatItems.length, noResults]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      const t = e.target as Node;
      if (rootRef.current?.contains(t)) return;
      if (panelRef.current?.contains(t)) return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const applyFlat = useCallback(
    (item: FlatComboItem) => {
      if (item.kind === "recent") {
        onApplyPair(item.pair.from, item.pair.to);
      } else {
        onChange(item.place);
      }
      setOpen(false);
    },
    [onApplyPair, onChange],
  );

  const onInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        setOpen(true);
      }
      if (!open) return;

      const n = flatItems.length;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (n === 0) return;
        setHighlightedIndex((i) => {
          if (i < 0) return 0;
          return Math.min(i + 1, n - 1);
        });
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (n === 0) return;
        setHighlightedIndex((i) => {
          if (i <= 0) return 0;
          return i - 1;
        });
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (n === 0) return;
        const idx = highlightedIndex >= 0 ? highlightedIndex : 0;
        const item = flatItems[idx];
        if (item) applyFlat(item);
      }
    },
    [open, flatItems, highlightedIndex, applyFlat],
  );

  useEffect(() => {
    if (!open || highlightedIndex < 0) return;
    const row = listRef.current?.querySelector(`[data-kbd-index="${highlightedIndex}"]`);
    row?.scrollIntoView({ block: "nearest" });
  }, [highlightedIndex, open, flatItems]);

  const isRecentActive = (r: RecentRoutePair) => {
    if (mode === "from") return trimmedValue === r.from.trim();
    return trimmedValue === r.to.trim() && peerFromValue.trim() === r.from.trim();
  };

  const runSelfCheck = () => {
    try {
      const h = splitHighlight("Miyapur", "miy");
      const a = h?.match === "Miy";
      const b = hasNoSearchResults("zzzznotfound", 0, 0, 0);
      const c = computeSuggestionGroups("from", "mi", "").primarySuggestions.some((p) => p.toLowerCase().includes("mi"));
      const ok = a && b && c;
      setSelfCheckMsg(ok ? "Self-check passed (logic)." : "Self-check failed.");
    } catch {
      setSelfCheckMsg("Self-check threw.");
    }
  };

  const recentCount = filteredRecent.length;
  const primaryCount = primarySuggestions.length;

  const dropdown = open && (
    <div
      id={`${id}-listbox`}
      ref={panelRef}
      role="listbox"
      data-testid="route-combo-listbox"
      style={panelStyle}
      className={cn("hopon-dropdown-panel hopon-dropdown-panel--animate max-h-64 overflow-y-auto overflow-x-hidden py-2")}
    >
      <div ref={listRef}>
        {noResults && (
          <p
            data-testid="route-combo-no-results"
            className="px-4 py-3 text-center text-[13px] font-medium text-[rgba(255,255,255,0.75)]"
          >
            No results found
          </p>
        )}

        {!noResults && showRecent && (
          <div className="px-1.5 pb-1">
            <p className={sectionLabel}>Recent routes</p>
            <ul className="space-y-0.5">
              {filteredRecent.map((r, i) => {
                const active = isRecentActive(r);
                const myIdx = i;
                const kbd = highlightedIndex === myIdx;
                return (
                  <li key={`${r.from}→${r.to}-${r.at}`}>
                    <button
                      type="button"
                      role="option"
                      data-kbd-index={myIdx}
                      aria-selected={active}
                      className={cn(
                        "hopon-dropdown-item min-w-0",
                        active && "hopon-dropdown-item--active",
                        kbd && "hopon-dropdown-item--kbd",
                      )}
                      onMouseEnter={() => setHighlightedIndex(myIdx)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => applyFlat({ kind: "recent", pair: r, key: "" })}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        <HighlightMatch text={r.from} query={value} />{" "}
                        <span className="font-semibold text-[#ff9a40]">→</span>{" "}
                        <HighlightMatch text={r.to} query={value} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {!noResults && showRecent && (primarySuggestions.length > 0 || secondarySuggestions.length > 0) && (
          <div className="mx-3 my-2 h-px bg-[rgba(255,255,255,0.1)]" />
        )}

        {!noResults && mode === "to" && resolvedFrom && connected && connected.length > 0 && (
          <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-400">
            Next stops from {resolvedFrom}
          </p>
        )}

        {!noResults && primarySuggestions.length > 0 && (
          <div className="px-1.5">
            <p className={sectionLabel}>
              {mode === "to" && connected && connected.length > 0 ? "Suggested" : "Suggestions"}
            </p>
            <ul className="space-y-0.5">
              {primarySuggestions.map((place, i) => {
                const active = trimmedValue === place;
                const myIdx = recentCount + i;
                const kbd = highlightedIndex === myIdx;
                return (
                  <li key={`p-${place}`}>
                    <button
                      type="button"
                      role="option"
                      data-kbd-index={myIdx}
                      aria-selected={active}
                      className={cn("hopon-dropdown-item", active && "hopon-dropdown-item--active", kbd && "hopon-dropdown-item--kbd")}
                      onMouseEnter={() => setHighlightedIndex(myIdx)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => applyFlat({ kind: "place", place, section: "primary", key: "" })}
                    >
                      <HighlightMatch text={place} query={value} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {!noResults && secondarySuggestions.length > 0 && (
          <div className="px-1.5 pt-1">
            <p className={sectionLabel}>Other places</p>
            <ul className="space-y-0.5">
              {secondaryVisible.map((place, i) => {
                const active = trimmedValue === place;
                const myIdx = recentCount + primaryCount + i;
                const kbd = highlightedIndex === myIdx;
                return (
                  <li key={`s-${place}`}>
                    <button
                      type="button"
                      role="option"
                      data-kbd-index={myIdx}
                      aria-selected={active}
                      className={cn("hopon-dropdown-item", active && "hopon-dropdown-item--active", kbd && "hopon-dropdown-item--kbd")}
                      onMouseEnter={() => setHighlightedIndex(myIdx)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => applyFlat({ kind: "place", place, section: "secondary", key: "" })}
                    >
                      <HighlightMatch text={place} query={value} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {!noResults && primarySuggestions.length === 0 && secondarySuggestions.length === 0 && !showRecent && (
          <p className="px-4 py-3 text-center text-[13px] font-medium text-[rgba(255,255,255,0.65)]">
            Type any place — custom routes allowed
          </p>
        )}

        {!noResults && primarySuggestions.length === 0 && secondarySuggestions.length === 0 && showRecent && trimmedValue && (
          <p className="px-4 py-3 text-center text-[13px] font-medium text-[rgba(255,255,255,0.6)]">
            No predefined match — keep typing for a custom {mode === "from" ? "origin" : "destination"}
          </p>
        )}
      </div>
    </div>
  );

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <div className="relative">
        <MapPin
          className={cn(
            "pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400",
            iconClassName,
          )}
        />
        <input
          ref={inputRef}
          id={id}
          type="text"
          data-testid="route-combo-input"
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-autocomplete="list"
          placeholder={placeholder}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={(e) => {
            const t = e.relatedTarget;
            if (t instanceof Node && (panelRef.current?.contains(t) || rootRef.current?.contains(t))) return;
            setOpen(false);
          }}
          onKeyDown={onInputKeyDown}
          className={cn(
            "hopon-combobox-input flex h-9 w-full min-h-9 rounded-xl border border-[var(--stroke)] bg-[color-mix(in_srgb,var(--bg-secondary)_90%,transparent)] px-3 py-1 pl-8 text-[15px] font-normal leading-normal text-[var(--text-primary)] shadow-sm transition-[border-color] duration-200 placeholder:font-normal placeholder:text-[var(--text-muted)]",
            "hover:border-white/[0.14]",
            inputClassName,
          )}
        />
      </div>

      {dropdown && typeof document !== "undefined" && createPortal(dropdown, document.body)}

      {routeComboDebug && (
        <div
          className="mt-2 rounded-lg border border-brand-500/30 bg-zinc-950/90 p-3 text-[11px] leading-relaxed text-zinc-300"
          data-testid="route-combo-debug-panel"
        >
          <p className="mb-1.5 font-semibold text-brand-300">Route combo QA (debug)</p>
          <ol className="list-decimal space-y-1 pl-4 text-zinc-400">
            <li>
              Visual: type &quot;mi&quot; — dropdown readable, high contrast (not blending with page).
            </li>
            <li>Interaction: focus opens; click outside closes; pick item fills input.</li>
            <li>Filter: partial text narrows list; gibberish shows &quot;No results found&quot;.</li>
            <li>Keyboard: ↓/↑ move; Enter selects; Esc closes.</li>
            <li>Layer: panel stays above cards/gradients (fixed + z-index 9999).</li>
            <li>Edge: empty query shows full list; long list scrolls; type fast without broken state.</li>
          </ol>
          <button
            type="button"
            className="mt-2 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white hover:bg-white/10"
            onClick={runSelfCheck}
          >
            Run logic self-check
          </button>
          {selfCheckMsg && <p className="mt-1.5 text-emerald-400/90">{selfCheckMsg}</p>}
        </div>
      )}
    </div>
  );
}
