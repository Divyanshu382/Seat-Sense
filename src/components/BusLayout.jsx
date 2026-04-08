// BusLayout.jsx — Premium bus-shaped layout with fare integration
import Seat from "./Seat.jsx";

function getSeatStatus(i, ir = [], pressure = []) {
  if (i < 2) {
    return {
      status: ir[i] ? "occupied" : "available",
      ir: ir[i],
      pressure: null,
      mismatch: null,
    };
  }

  const p = pressure[i - 2] ?? 0;
  const irVal = ir[i];

  return {
    status: irVal || p ? "occupied" : "available",
    ir: irVal,
    pressure: p,
    mismatch: irVal !== p ? true : null,
  };
}

export default function BusLayout({
  ir = [],
  pressure = [],
  usage = [],
  activeFareRs = [0, 0, 0, 0],
  settledFares  = [0, 0, 0, 0],
  emptyMsLeft   = [null, null, null, null],
}) {
  const occupied = [0, 1, 2, 3].filter(i => {
    const s = getSeatStatus(i, ir, pressure);
    return s.status === "occupied";
  }).length;

  return (
    <div className="glass-card p-6 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
          backgroundSize: '24px 24px'
        }} />
      </div>

      <div className="relative z-10">
        {/* Title */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-sm shadow-lg shadow-indigo-500/20">
              🚌
            </span>
            Bus Layout
          </h3>
          <div className="flex items-center gap-3">
            <span className="badge badge-green">
              {4 - occupied} Free
            </span>
            <span className="badge badge-red">
              {occupied} Used
            </span>
          </div>
        </div>

        {/* Bus body */}
        <div className="max-w-xs mx-auto">
          {/* Front of bus */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-700" />
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-900/80 border border-brand-500/10">
              <span className="text-base">🧑‍✈️</span>
              <span className="text-[11px] font-semibold text-slate-400">Driver</span>
            </div>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-700" />
          </div>

          {/* Steering wheel */}
          <div className="flex justify-center mb-5">
            <div className="w-10 h-10 rounded-full border-2 border-slate-600 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full border-2 border-slate-500" />
            </div>
          </div>

          {/* Seats grid */}
          <div className="flex justify-center gap-8">
            {/* LEFT COLUMN */}
            <div className="flex flex-col gap-5">
              {[0, 2].map(i => {
                const s = getSeatStatus(i, ir, pressure);
                return (
                  <Seat
                    key={i}
                    seatNumber={i + 1}
                    {...s}
                    usage={usage[i]}
                    activeFare={activeFareRs[i]}
                    settledFare={settledFares[i]}
                    emptyCountdown={emptyMsLeft[i]}
                  />
                );
              })}
            </div>

            {/* AISLE */}
            <div className="flex flex-col items-center justify-center gap-3 py-4">
              <div className="w-0.5 flex-1 bg-gradient-to-b from-slate-600/50 via-slate-500/30 to-slate-600/50 rounded-full" />
              <div className="px-2 py-1 rounded-md bg-surface-800/50 border border-slate-700/30">
                <span className="text-[9px] text-slate-600 font-bold tracking-widest">AISLE</span>
              </div>
              <div className="w-0.5 flex-1 bg-gradient-to-b from-slate-600/50 via-slate-500/30 to-slate-600/50 rounded-full" />
            </div>

            {/* RIGHT COLUMN */}
            <div className="flex flex-col gap-5">
              {[1, 3].map(i => {
                const s = getSeatStatus(i, ir, pressure);
                return (
                  <Seat
                    key={i}
                    seatNumber={i + 1}
                    {...s}
                    usage={usage[i]}
                    activeFare={activeFareRs[i]}
                    settledFare={settledFares[i]}
                    emptyCountdown={emptyMsLeft[i]}
                  />
                );
              })}
            </div>
          </div>

          {/* Exit */}
          <div className="flex items-center justify-center gap-2 mt-5">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-700" />
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-900/80 border border-brand-500/10">
              <span className="text-base">🚪</span>
              <span className="text-[11px] font-semibold text-slate-400">Exit</span>
            </div>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-700" />
          </div>
        </div>
      </div>
    </div>
  );
}