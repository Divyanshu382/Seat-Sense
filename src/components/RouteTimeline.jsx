// RouteTimeline.jsx — Visual bus route with stops
const ROUTE_STOPS = [
    { name: "VIT Campus", time: "8:00 AM", status: "completed" },
    { name: "Katpadi Junction", time: "8:15 AM", status: "completed" },
    { name: "Vellore Fort", time: "8:30 AM", status: "current" },
    { name: "CMC Hospital", time: "8:45 AM", status: "upcoming" },
    { name: "Vellore Town Bus Stand", time: "9:00 AM", status: "upcoming" },
];

export default function RouteTimeline() {
    return (
        <div className="glass-card p-5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-sm shadow-lg shadow-violet-500/20">
                    🗺️
                </span>
                Route Timeline
            </h3>

            <div className="relative pl-6">
                {/* Vertical line */}
                <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-brand-500 via-brand-400 to-slate-700 rounded-full" />

                <div className="space-y-4">
                    {ROUTE_STOPS.map((stop, i) => (
                        <div key={i} className="relative flex items-start gap-3">
                            {/* Dot */}
                            <div
                                className={`absolute -left-6 top-1 w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center transition-all ${stop.status === "completed"
                                    ? "bg-brand-500 border-brand-400 shadow-glow-blue"
                                    : stop.status === "current"
                                        ? "bg-amber-500 border-amber-400 shadow-glow-yellow animate-pulse"
                                        : "bg-surface-800 border-slate-600"
                                    }`}
                            >
                                {stop.status === "completed" && (
                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                    </svg>
                                )}
                                {stop.status === "current" && (
                                    <span className="w-2 h-2 bg-white rounded-full" />
                                )}
                            </div>

                            {/* Content */}
                            <div className={`flex-1 pb-1 ${stop.status === "upcoming" ? "opacity-50" : ""}`}>
                                <p className={`text-sm font-semibold ${stop.status === "current" ? "text-amber-400" : "text-slate-300"
                                    }`}>
                                    {stop.name}
                                </p>
                                <p className="text-[11px] text-slate-500 font-medium">{stop.time}</p>
                            </div>

                            {/* Status badge */}
                            {stop.status === "current" && (
                                <span className="badge badge-amber mt-0.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                    Now
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
