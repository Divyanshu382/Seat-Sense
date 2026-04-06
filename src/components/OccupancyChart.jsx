// OccupancyChart.jsx — Premium gradient bar chart
import { useEffect, useState } from "react";

export default function OccupancyChart({ occupied }) {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        const now = Date.now();
        setHistory(prev => {
            const updated = [...prev, { time: now, value: occupied }];
            const tenMinAgo = now - 10 * 60 * 1000;
            return updated.filter(item => item.time >= tenMinAgo);
        });
    }, [occupied]);

    const getBarColor = (val) => {
        if (val <= 1) return "bar-gradient-low";
        if (val <= 2) return "bar-gradient-mid";
        return "bar-gradient-high";
    };

    const [hoveredBar, setHoveredBar] = useState(null);

    return (
        <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-sm shadow-lg shadow-blue-500/20">
                    📊
                </span>
                Occupancy Timeline
            </h3>

            <div className="flex items-end gap-[3px] h-28 relative">
                {/* Grid lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                    {[4, 3, 2, 1, 0].map(v => (
                        <div key={v} className="flex items-center gap-2 w-full">
                            <span className="text-[9px] text-slate-600 w-3 text-right">{v}</span>
                            <div className="flex-1 h-px bg-slate-800" />
                        </div>
                    ))}
                </div>

                {/* Bars */}
                <div className="flex items-end gap-[3px] flex-1 pl-5 relative z-10 h-full">
                    {history.map((h, i) => (
                        <div
                            key={i}
                            className="flex-1 relative group"
                            style={{ height: '100%', display: 'flex', alignItems: 'flex-end' }}
                            onMouseEnter={() => setHoveredBar(i)}
                            onMouseLeave={() => setHoveredBar(null)}
                        >
                            <div
                                className={`w-full rounded-t-sm transition-all duration-300 ${getBarColor(h.value)} ${hoveredBar === i ? "opacity-100 scale-x-110" : "opacity-80"
                                    }`}
                                style={{
                                    height: `${Math.max((h.value / 4) * 100, 5)}%`,
                                    transition: 'height 0.5s ease-out',
                                }}
                            />

                            {/* Tooltip */}
                            {hoveredBar === i && (
                                <div className="tooltip-content absolute -top-10 left-1/2 -translate-x-1/2 z-20">
                                    {h.value}/4 seats
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex justify-between text-[10px] text-slate-600 mt-2 pl-5">
                <span>10 min ago</span>
                <span>Now</span>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-4 mt-3 text-[10px]">
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-sm bar-gradient-low" />
                    <span className="text-slate-500">Low</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-sm bar-gradient-mid" />
                    <span className="text-slate-500">Medium</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-sm bar-gradient-high" />
                    <span className="text-slate-500">High</span>
                </div>
            </div>
        </div>
    );
}