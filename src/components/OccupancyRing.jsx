// OccupancyRing.jsx — Animated SVG donut chart
import { useEffect, useState } from "react";

export default function OccupancyRing({ occupied = 0, total = 4 }) {
  const free = total - occupied;
  const percentage = Math.round((occupied / total) * 100);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - occupied / total);

  const [animatedOffset, setAnimatedOffset] = useState(circumference);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedOffset(dashOffset), 100);
    return () => clearTimeout(timer);
  }, [dashOffset]);

  const getColor = () => {
    if (percentage >= 75) return { stroke: "#f87171", text: "text-red-400", glow: "rgba(248,113,113,0.3)" };
    if (percentage >= 50) return { stroke: "#fbbf24", text: "text-amber-400", glow: "rgba(251,191,36,0.3)" };
    return { stroke: "#34d399", text: "text-emerald-400", glow: "rgba(52,211,153,0.3)" };
  };

  const color = getColor();

  return (
    <div className="glass-card p-5">
      <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center mb-3">
        Occupancy
      </h3>

      <div className="flex justify-center">
        <div className="relative">
          <svg width="140" height="140" className="transform -rotate-90">
            {/* Background ring */}
            <circle
              cx="70" cy="70" r={radius}
              stroke="rgba(99,102,241,0.08)"
              strokeWidth="12"
              fill="none"
            />
            {/* Progress ring */}
            <circle
              cx="70" cy="70" r={radius}
              stroke={color.stroke}
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={animatedOffset}
              className="transition-all duration-1000 ease-out"
              style={{
                filter: `drop-shadow(0 0 8px ${color.glow})`,
              }}
            />
          </svg>

          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-bold ${color.text} tracking-tight`}>
              {percentage}%
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              {occupied}/{total} seats
            </span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="text-[11px] text-slate-400 font-medium">Free {free}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <span className="text-[11px] text-slate-400 font-medium">Used {occupied}</span>
        </div>
      </div>
    </div>
  );
}
