// RouteTimeline.jsx — Dynamic GPS-driven route with auto-advancing stops
import { VIT_ROUTE } from "../utils/gpsSimulator.js";

function getStopStatus(stopIdx, currentStopIdx) {
  if (stopIdx < currentStopIdx) return "completed";
  if (stopIdx === currentStopIdx) return "current";
  return "upcoming";
}

// Format stop times: start at 8:00 AM, each stop ~8 min apart
function formatStopTime(idx) {
  const totalMins = 8 * 60 + idx * 8;
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  const ampm = h < 12 ? "AM" : "PM";
  const displayH = h > 12 ? h - 12 : h;
  return `${displayH}:${m.toString().padStart(2, "0")} ${ampm}`;
}

export default function RouteTimeline({ currentStopIdx = 0, nextStop = null, etaMins = null }) {
  // Show only unique-named stops (skip duplicate last entry)
  const displayStops = VIT_ROUTE.slice(0, VIT_ROUTE.length - 1);

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-sm shadow-lg shadow-violet-500/20">
            🗺️
          </span>
          Route Timeline
        </h3>

        {/* GPS live badge */}
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] text-emerald-400 font-semibold">GPS Live</span>
        </div>
      </div>

      {/* ETA to next stop */}
      {nextStop && etaMins !== null && (
        <div className="mb-4 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2">
          <span className="text-sm">🧭</span>
          <p className="text-xs text-amber-300">
            Next: <span className="font-bold">{nextStop.name}</span>
            <span className="text-amber-400/70 ml-2">~{etaMins} min away</span>
          </p>
        </div>
      )}

      <div className="relative pl-6">
        {/* Vertical line */}
        <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-brand-500 via-brand-400 to-slate-700 rounded-full" />

        <div className="space-y-4">
          {displayStops.map((stop, i) => {
            const status = getStopStatus(i, currentStopIdx);
            return (
              <div key={i} className="relative flex items-start gap-3">
                {/* Dot */}
                <div
                  className={`absolute -left-6 top-1 w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center transition-all ${
                    status === "completed"
                      ? "bg-brand-500 border-brand-400 shadow-glow-blue"
                      : status === "current"
                        ? "bg-amber-500 border-amber-400 shadow-glow-yellow animate-pulse"
                        : "bg-surface-800 border-slate-600"
                  }`}
                >
                  {status === "completed" && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  )}
                  {status === "current" && (
                    <span className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>

                {/* Content */}
                <div className={`flex-1 pb-1 ${status === "upcoming" ? "opacity-50" : ""}`}>
                  <p className={`text-sm font-semibold ${status === "current" ? "text-amber-400" : "text-slate-300"}`}>
                    {stop.name}
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium">{formatStopTime(i)}</p>
                </div>

                {/* Status badge */}
                {status === "current" && (
                  <span className="badge badge-amber mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                    Now
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
