// SensorHealthCard.jsx — Real-time sensor health from Firebase data
export default function SensorHealthCard({ ir = [], pressure = [] }) {
    const sensors = [
        ...ir.map((val, i) => ({
            name: `IR Sensor ${i + 1}`,
            type: "IR",
            value: val,
            status: val !== undefined ? "online" : "offline",
        })),
        ...pressure.map((val, i) => ({
            name: `Pressure ${i + 1}`,
            type: "PSR",
            value: val,
            status: val !== undefined ? "online" : "offline",
        })),
    ];

    const onlineCount = sensors.filter(s => s.status === "online").length;
    const totalSensors = sensors.length;

    const hasMismatch = ir.length >= 4 && pressure.length >= 2 &&
        ((ir[2] === 1 && pressure[0] === 0) || (ir[3] === 1 && pressure[1] === 0));

    return (
        <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-sm shadow-lg shadow-cyan-500/20">
                        🩺
                    </span>
                    Sensor Health
                </h3>
                <div className="badge badge-green">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {onlineCount}/{totalSensors} online
                </div>
            </div>

            <div className="space-y-2">
                {sensors.map((sensor, i) => (
                    <div
                        key={i}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-900/50 border border-brand-500/5 hover:border-brand-500/15 transition-all"
                    >
                        {/* Status dot */}
                        <div className={`status-dot ${sensor.status === "online" ? "status-dot-green" : "status-dot-red"}`} />

                        {/* Name & type */}
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-slate-300 truncate">{sensor.name}</p>
                            <p className="text-[10px] text-slate-600">{sensor.type}</p>
                        </div>

                        {/* Reading */}
                        <span className={`text-xs font-mono font-bold ${sensor.value ? "text-red-400" : "text-emerald-400"}`}>
                            {sensor.value ? "ON" : "OFF"}
                        </span>
                    </div>
                ))}
            </div>

            {/* Mismatch warning */}
            {hasMismatch && (
                <div className="mt-3 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2">
                    <span className="text-amber-400 text-sm">⚠️</span>
                    <p className="text-[11px] text-amber-400/80 font-medium">
                        Sensor mismatch — IR and Pressure readings differ
                    </p>
                </div>
            )}
        </div>
    );
}
