// Seat.jsx — Premium 3D-styled seat with fare badges + inactivity countdown
import { useState, useEffect } from "react";

export default function Seat({
  seatNumber,
  status,
  mismatch,
  ir,
  pressure,
  usage = 0,
  activeFare = 0,
  settledFare = 0,
  emptyCountdown = null,   // seconds left before inactivity fires
}) {
  const isOccupied = status === "occupied";
  const [flash, setFlash] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [prevStatus, setPrevStatus] = useState(status);

  useEffect(() => {
    if (prevStatus !== status) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 600);
      setPrevStatus(status);
      return () => clearTimeout(t);
    }
  }, [status, prevStatus]);

  // Determine countdown ring color
  const countdownPct = emptyCountdown !== null ? (emptyCountdown / 60) * 100 : 0;
  const countdownColor = countdownPct > 60 ? "#34d399" : countdownPct > 30 ? "#fbbf24" : "#f87171";

  return (
    <div
      className="group relative"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {/* Glow effect */}
      <div
        className={`absolute inset-0 rounded-2xl blur-xl transition-all duration-500 ${
          isOccupied ? "bg-red-500/20" : "bg-emerald-500/15"
        } ${flash ? "scale-125 opacity-100" : "scale-100 opacity-60"}`}
      />

      {/* Seat body */}
      <div
        className={`
          relative w-24 h-28 rounded-2xl border-2 flex flex-col items-center justify-center
          transition-all duration-500 cursor-pointer overflow-hidden
          ${isOccupied
            ? "bg-gradient-to-b from-red-500/15 to-red-600/25 border-red-500/40 shadow-lg shadow-red-500/10"
            : "bg-gradient-to-b from-emerald-500/10 to-emerald-600/20 border-emerald-500/30 shadow-lg shadow-emerald-500/10"
          }
          ${flash ? "seat-updated" : ""}
          hover:scale-105 hover:shadow-xl
        `}
      >
        {/* Backrest */}
        <div className={`w-14 h-4 rounded-t-lg mb-0.5 transition-colors duration-500 ${
          isOccupied
            ? "bg-red-400/30 border border-red-400/20"
            : "bg-emerald-400/25 border border-emerald-400/15"
        }`} />

        {/* Cushion */}
        <div className={`w-14 h-10 rounded-lg transition-colors duration-500 relative ${
          isOccupied
            ? "bg-red-400/25 border border-red-400/20"
            : "bg-emerald-400/20 border border-emerald-400/12"
        }`}>
          {/* Person silhouette when occupied */}
          {isOccupied && (
            <div className="absolute inset-0 flex items-center justify-center">
              <svg className="w-5 h-5 text-red-300/60" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            </div>
          )}
        </div>

        {/* Seat number */}
        <span className={`text-[11px] mt-1 font-bold ${isOccupied ? "text-red-300/80" : "text-emerald-300/80"}`}>
          S{seatNumber}
        </span>

        {/* Live fare ticker (when occupied) */}
        {isOccupied && activeFare > 0 && (
          <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-center">
            <span className="text-[9px] font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 rounded-md px-1.5 py-0.5 font-mono">
              ₹{activeFare.toFixed(2)} ↑
            </span>
          </div>
        )}

        {/* Settled fare (when just vacated, or settled > 0) */}
        {!isOccupied && settledFare > 0 && emptyCountdown === null && (
          <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-center">
            <span className="text-[9px] font-bold text-slate-400 bg-slate-500/20 border border-slate-500/20 rounded-md px-1.5 py-0.5 font-mono">
              ₹{settledFare.toFixed(2)}
            </span>
          </div>
        )}

        {/* Status indicator dot */}
        <div className={`absolute bottom-2 w-2 h-2 rounded-full ${
          isOccupied
            ? "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.6)]"
            : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)] animate-pulse"
        }`} />

        {/* Usage heat overlay */}
        {usage > 5 && (
          <div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{
              background: `radial-gradient(circle, rgba(251,146,60,${Math.min(usage / 100, 0.2)}) 0%, transparent 70%)`,
            }}
          />
        )}
      </div>

      {/* Mismatch warning badge */}
      {mismatch && (
        <div className="absolute -top-2 -right-2 z-10">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-500 text-black text-[10px] font-bold shadow-lg shadow-amber-500/40 animate-bounce-soft">
            ⚠
          </span>
        </div>
      )}

      {/* Inactivity countdown ring (replaces mismatch badge when counting down) */}
      {emptyCountdown !== null && !mismatch && (
        <div className="absolute -top-3 -right-3 z-10">
          <svg width="28" height="28" className="-rotate-90">
            <circle cx="14" cy="14" r="11" fill="rgba(15,23,42,0.9)" stroke="rgba(99,102,241,0.2)" strokeWidth="2" />
            <circle
              cx="14" cy="14" r="11"
              fill="none"
              stroke={countdownColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 11}`}
              strokeDashoffset={`${2 * Math.PI * 11 * (1 - countdownPct / 100)}`}
              style={{ transition: "stroke-dashoffset 0.5s ease, stroke 0.3s ease" }}
            />
            <text
              x="14" y="14"
              textAnchor="middle"
              dominantBaseline="central"
              fill={countdownColor}
              fontSize="7"
              fontWeight="bold"
              className="rotate-90"
              style={{ transform: "rotate(90deg)", transformOrigin: "14px 14px" }}
            >
              {emptyCountdown}
            </text>
          </svg>
        </div>
      )}

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute -top-[110px] left-1/2 -translate-x-1/2 z-30 tooltip-content">
          <div className="space-y-1">
            <p className="font-bold text-white text-xs">Seat {seatNumber}</p>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isOccupied ? "bg-red-400" : "bg-emerald-400"}`} />
              <span className={isOccupied ? "text-red-400" : "text-emerald-400"}>
                {isOccupied ? "Occupied" : "Available"}
              </span>
            </div>
            <p className="text-slate-500">IR: {ir ?? "N/A"} {pressure !== null ? `| P: ${pressure}` : ""}</p>
            <p className="text-slate-500">Usage: {usage} events</p>
            <div className="border-t border-slate-700/50 pt-1 mt-1">
              {isOccupied ? (
                <p className="text-emerald-400 font-mono text-xs">Accruing: ₹{activeFare.toFixed(2)}</p>
              ) : (
                <p className="text-slate-400 font-mono text-xs">Settled: ₹{settledFare.toFixed(2)}</p>
              )}
              {emptyCountdown !== null && (
                <p className="text-amber-400 text-[10px]">Fare settles in {emptyCountdown}s</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}