// HeatmapGrid.jsx — Time × Seat usage heatmap
import { useState } from "react";

// Generate dummy heatmap data: 24 hours × 4 seats
function generateHeatmapData() {
    const data = [];
    for (let hour = 6; hour <= 22; hour++) {
        const row = [];
        for (let seat = 0; seat < 4; seat++) {
            // Simulate higher usage during peak hours (8-10, 17-19)
            const isPeak = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 19);
            const base = isPeak ? 0.6 : 0.2;
            const val = Math.min(1, base + Math.random() * 0.4);
            row.push(Math.round(val * 100));
        }
        data.push({ hour, seats: row });
    }
    return data;
}

export default function HeatmapGrid() {
    const [data] = useState(generateHeatmapData);
    const [hoveredCell, setHoveredCell] = useState(null);

    const getColor = (value) => {
        if (value < 25) return "bg-emerald-500/20";
        if (value < 50) return "bg-emerald-500/50";
        if (value < 75) return "bg-amber-500/50";
        return "bg-red-500/60";
    };

    const getColorHex = (value) => {
        if (value < 25) return "rgba(52,211,153,0.2)";
        if (value < 50) return "rgba(52,211,153,0.5)";
        if (value < 75) return "rgba(251,191,36,0.5)";
        return "rgba(248,113,113,0.6)";
    };

    return (
        <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-sm shadow-lg shadow-orange-500/20">
                    🔥
                </span>
                Seat Usage Heatmap
                <span className="text-[10px] text-slate-500 font-normal ml-auto">Today</span>
            </h3>

            {/* Column headers */}
            <div className="flex gap-1 mb-1 pl-12">
                {["Seat 1", "Seat 2", "Seat 3", "Seat 4"].map((s, i) => (
                    <div key={i} className="flex-1 text-center text-[10px] text-slate-500 font-semibold">
                        {s}
                    </div>
                ))}
            </div>

            {/* Grid */}
            <div className="space-y-1 relative">
                {data.map((row, ri) => (
                    <div key={ri} className="flex items-center gap-1">
                        {/* Hour label */}
                        <span className="w-10 text-right text-[10px] text-slate-500 font-mono pr-1">
                            {row.hour}:00
                        </span>

                        {/* Cells */}
                        {row.seats.map((val, ci) => (
                            <div
                                key={ci}
                                className={`flex-1 h-6 rounded cursor-pointer transition-all duration-200 hover:scale-110 hover:z-10 relative ${getColor(val)}`}
                                style={{ boxShadow: val > 60 ? `0 0 8px ${getColorHex(val)}` : 'none' }}
                                onMouseEnter={() => setHoveredCell({ row: ri, col: ci, val, hour: row.hour })}
                                onMouseLeave={() => setHoveredCell(null)}
                            >
                                {hoveredCell?.row === ri && hoveredCell?.col === ci && (
                                    <div className="tooltip-content absolute -top-9 left-1/2 -translate-x-1/2 z-20">
                                        Seat {ci + 1} @ {row.hour}:00 — {val}%
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-3 mt-4 text-[10px] text-slate-500">
                <span>Low</span>
                <div className="flex gap-0.5">
                    <div className="w-5 h-3 rounded-sm bg-emerald-500/20" />
                    <div className="w-5 h-3 rounded-sm bg-emerald-500/50" />
                    <div className="w-5 h-3 rounded-sm bg-amber-500/50" />
                    <div className="w-5 h-3 rounded-sm bg-red-500/60" />
                </div>
                <span>High</span>
            </div>
        </div>
    );
}
