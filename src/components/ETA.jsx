// ETA.jsx — GPS-aware ETA showing next stop, speed, and heading
import { useState, useEffect } from "react";

const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

function headingToCompass(deg) {
  const idx = Math.round(((deg % 360) + 360) % 360 / 45) % 8;
  return COMPASS[idx];
}

export default function ETA({ occupied, gpsPosition = null }) {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (occupied >= 4) setSecondsLeft(600);
    else if (occupied >= 3) setSecondsLeft(300);
    else if (occupied >= 2) setSecondsLeft(120);
    else setSecondsLeft(0);
  }, [occupied]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [secondsLeft]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const maxTime = 600;
  const occupancyProgress = secondsLeft > 0 ? (1 - secondsLeft / maxTime) : 1;

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - occupancyProgress);

  const getMessage = () => {
    if (occupied >= 4) return "All seats full";
    if (occupied >= 3) return "Almost full";
    if (occupied >= 2) return "Filling up";
    return "Seats available!";
  };

  const getColor = () => {
    if (occupied >= 4) return { ring: "#f87171", text: "text-red-400" };
    if (occupied >= 3) return { ring: "#fbbf24", text: "text-amber-400" };
    if (occupied >= 2) return { ring: "#60a5fa", text: "text-blue-400" };
    return { ring: "#34d399", text: "text-emerald-400" };
  };

  const color = getColor();

  return (
    <div className="glass-card p-5">
      <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
        <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-sm shadow-lg shadow-pink-500/20">
          ⏱️
        </span>
        {gpsPosition ? "GPS Status" : "Wait Estimate"}
      </h3>

      {/* GPS Speed/Heading stats — shown when GPS is live */}
      {gpsPosition && (
        <div className="mb-4 grid grid-cols-3 gap-2">
          <div className="text-center px-2 py-2 rounded-xl bg-surface-900/60 border border-brand-500/10">
            <p className="text-base font-bold text-brand-400">{gpsPosition.speed}</p>
            <p className="text-[9px] text-slate-500">km/h</p>
          </div>
          <div className="text-center px-2 py-2 rounded-xl bg-surface-900/60 border border-emerald-500/10">
            <p className="text-base font-bold text-emerald-400">{headingToCompass(gpsPosition.heading)}</p>
            <p className="text-[9px] text-slate-500">Heading</p>
          </div>
          <div className="text-center px-2 py-2 rounded-xl bg-surface-900/60 border border-amber-500/10">
            <p className="text-[10px] font-bold text-amber-400 leading-tight">{gpsPosition.prevStop?.name?.split(" ")[0] ?? "—"}</p>
            <p className="text-[9px] text-slate-500">At Stop</p>
          </div>
        </div>
      )}

      <div className="flex items-center gap-5">
        {/* Ring */}
        <div className="relative flex-shrink-0">
          <svg width="110" height="110" className="transform -rotate-90">
            <circle cx="55" cy="55" r={radius} stroke="rgba(99,102,241,0.1)" strokeWidth="8" fill="none" />
            <circle
              cx="55" cy="55" r={radius}
              stroke={color.ring}
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-1000 ease-out"
              style={{ filter: `drop-shadow(0 0 6px ${color.ring}50)` }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {secondsLeft > 0 ? (
              <>
                <span className={`text-xl font-bold ${color.text} font-mono`}>
                  {minutes}:{seconds.toString().padStart(2, "0")}
                </span>
                <span className="text-[9px] text-slate-500 font-medium">remaining</span>
              </>
            ) : (
              <>
                <span className="text-xl">✅</span>
                <span className="text-[9px] text-emerald-400 font-semibold">Ready</span>
              </>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1">
          <p className={`text-sm font-bold ${color.text}`}>{getMessage()}</p>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            {occupied >= 4
              ? "All 4 seats occupied. Estimated wait for next availability."
              : occupied >= 3
              ? "Only 1 seat remaining. Act fast!"
              : occupied >= 2
              ? "2 seats available. Moderate demand."
              : "Plenty of seats available. No wait expected."
            }
          </p>

          {/* Next stop ETA from GPS */}
          {gpsPosition?.nextStop && (
            <div className="mt-2 px-2 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/15">
              <p className="text-[10px] text-amber-400 font-semibold">
                🧭 Next: {gpsPosition.nextStop.name}
              </p>
            </div>
          )}

          {/* Occupancy bar */}
          <div className="flex items-center gap-1 mt-3">
            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-full transition-all duration-500 ${
                  i < occupied
                    ? "bg-gradient-to-r from-red-500 to-red-400"
                    : "bg-surface-800"
                }`}
              />
            ))}
          </div>
          <p className="text-[10px] text-slate-600 mt-1">{occupied}/4 occupied</p>
        </div>
      </div>
    </div>
  );
}
