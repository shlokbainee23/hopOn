const ITEMS = [
  "● shlokbainee23 → VNR VJIET · 3 seats · ₹30 · leaving in 8 min",
  "● priya_s → VNR · 2 seats · ₹30 · leaving in 12 min",
  "● rohitk → Miyapur → VNR · 4 seats · ₹25 · leaving in 5 min",
  "● campus_pool → KPHB → VNR · 1 seat · ₹30 · leaving in 20 min",
];

export function Ticker() {
  const doubled = [...ITEMS, ...ITEMS];
  return (
    <div className="hopon-ticker" aria-hidden>
      <div className="hopon-ticker-inner">
        {doubled.map((t, i) => (
          <span key={i} className="hopon-ticker-item">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
