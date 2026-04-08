// FareSummaryPanel.jsx — Per-seat fare breakdown + session revenue
import { useEffect, useState } from "react";

function AnimatedNumber({ value, prefix = "₹", decimals = 2 }) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    // Smooth count-up over 300ms
    const start = display;
    const end = value;
    const diff = end - start;
    if (Math.abs(diff) < 0.01) { setDisplay(value); return; }
    const steps = 12;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      setDisplay(start + diff * (step / steps));
      if (step >= steps) { setDisplay(end); clearInterval(timer); }
    }, 25);
    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span className="font-mono tabular-nums">
      {prefix}{display.toFixed(decimals)}
    </span>
  );
}

const SEAT_COLORS = [
  { active: "from-emerald-500 to-teal-500", glow: "shadow-emerald-500/20", ring: "#34d399" },
  { active: "from-blue-500 to-indigo-500",  glow: "shadow-blue-500/20",    ring: "#60a5fa" },
  { active: "from-violet-500 to-purple-500",glow: "shadow-violet-500/20",  ring: "#a78bfa" },
  { active: "from-amber-500 to-orange-500", glow: "shadow-amber-500/20",   ring: "#fbbf24" },
];

export default function FareSummaryPanel({
  settledFares = [0, 0, 0, 0],
  activeFareRs = [0, 0, 0, 0],
  displayFare   = [0, 0, 0, 0],
  totalRevenue  = 0,
  emptyMsLeft   = [null, null, null, null],
  occupied      = [false, false, false, false],
  ratePerMin    = 0.5,
}) {
  const totalActive = activeFareRs.reduce((a, b) => a + b, 0);

  return (
    <div className="glass-card p-5 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-brand-500/8 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-sm shadow-lg shadow-emerald-500/20">
              💰
            </span>
            Fare Calculator
          </h3>

          <div className="text-right">
            <p className="text-[10px] text-slate-500 font-medium">Session Revenue</p>
            <p className="text-xl font-bold text-emerald-400 font-mono">
              <AnimatedNumber value={totalRevenue + totalActive} />
            </p>
          </div>
        </div>

        {/* Rate info */}
        <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-xl bg-surface-900/60 border border-brand-500/10">
          <span className="text-base">⚡</span>
          <p className="text-[11px] text-slate-400">
            Billing rate: <span className="text-brand-400 font-bold">₹{ratePerMin.toFixed(2)}/min</span> per seat · Min fare: <span className="text-brand-400 font-bold">₹1.00</span>
          </p>
        </div>

        {/* Seat fare table */}
        <div className="space-y-2.5">
          {[0, 1, 2, 3].map(i => {
            const isOcc = occupied[i];
            const settled = settledFares[i];
            const active = activeFareRs[i];
            const total = displayFare[i];
            const countdown = emptyMsLeft[i];
            const col = SEAT_COLORS[i];

            return (
              <div
                key={i}
                className="flex items-center gap-3 p-3 rounded-xl bg-surface-900/40 border border-slate-700/30 transition-all duration-300"
                style={{ borderColor: isOcc ? `${col.ring}30` : undefined }}
              >
                {/* Seat indicator */}
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${col.active} flex items-center justify-center shrink-0 shadow-lg ${col.glow}`}>
                  <span className="text-white text-xs font-bold">S{i + 1}</span>
                </div>

                {/* Status */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${isOcc ? "bg-red-400 animate-pulse" : "bg-emerald-400"}`} />
                    <span className={`text-xs font-semibold ${isOcc ? "text-red-300" : "text-emerald-300"}`}>
                      {isOcc ? "Occupied" : "Available"}
                    </span>
                    {countdown !== null && (
                      <span className="badge badge-amber ml-1">
                        ⏳ {countdown}s
                      </span>
                    )}
                  </div>

                  {/* Fare bar */}
                  <div className="h-1.5 bg-surface-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${col.active} transition-all duration-500`}
                      style={{ width: `${Math.min(100, (total / 10) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Fare amount */}
                <div className="text-right shrink-0">
                  {isOcc ? (
                    <>
                      <p className="text-sm font-bold text-emerald-400 font-mono">
                        <AnimatedNumber value={total} />
                      </p>
                      <p className="text-[9px] text-slate-500">accruing ↑</p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-bold text-slate-300 font-mono">
                        <AnimatedNumber value={settled} />
                      </p>
                      <p className="text-[9px] text-slate-500">settled</p>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Total bar */}
        <div className="mt-4 pt-4 border-t border-slate-700/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm">📊</span>
            <span className="text-xs text-slate-400">Total collected + accruing</span>
          </div>
          <div className="text-right">
            <p className="text-base font-bold text-white font-mono">
              <AnimatedNumber value={totalRevenue + totalActive} />
            </p>
            <p className="text-[9px] text-slate-500 mt-0.5">this session</p>
          </div>
        </div>
      </div>
    </div>
  );
}
