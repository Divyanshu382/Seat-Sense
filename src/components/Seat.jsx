// Seat.jsx — Premium 3D-styled seat with animations
import { useState, useEffect } from "react";

export default function Seat({ seatNumber, status, mismatch, ir, pressure, usage = 0 }) {
  const isOccupied = status === "occupied";
  const [flash, setFlash] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 500);
    return () => clearTimeout(t);
  }, [status]);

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
        <span className={`text-[11px] mt-1.5 font-bold ${isOccupied ? "text-red-300/80" : "text-emerald-300/80"}`}>
          S{seatNumber}
        </span>

        {/* Status indicator */}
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

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute -top-[85px] left-1/2 -translate-x-1/2 z-30 tooltip-content">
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
          </div>
        </div>
      )}
    </div>
  );
}