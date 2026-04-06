// AnalyticsPage.jsx — Analytics built from live Firebase data
import { useState, useEffect } from "react";
import { ref, onValue, off } from "firebase/database";
import { db } from "../firebase.js";
import Layout from "../components/Layout.jsx";
import HeatmapGrid from "../components/HeatmapGrid.jsx";

const BUS_ID = "vellore_01";

function countOccupied(ir = [], pressure = []) {
    let c = 0;
    for (let i = 0; i < 4; i++) {
        if (i < 2) { if (ir[i]) c++; }
        else { if (ir[i] || pressure[i - 2]) c++; }
    }
    return c;
}

export default function AnalyticsPage() {
    const [sensorData, setSensorData] = useState(null);
    const [history, setHistory] = useState([]);
    const [seatHistory, setSeatHistory] = useState({ 0: 0, 1: 0, 2: 0, 3: 0 });
    const [online, setOnline] = useState(false);

    // Firebase listener
    useEffect(() => {
        const busRef = ref(db, `buses/${BUS_ID}`);
        const unsub = onValue(busRef, snap => {
            const data = snap.val();
            if (data) {
                setSensorData({ ir: data.ir ?? [], pressure: data.pressure ?? [] });
                setOnline(true);
            }
        });
        return () => { off(busRef); unsub?.(); };
    }, []);

    // Build history from live data
    useEffect(() => {
        if (!sensorData) return;
        const now = Date.now();
        const occupied = countOccupied(sensorData.ir, sensorData.pressure);

        setHistory(prev => {
            const updated = [...prev, { time: now, value: occupied }];
            // Keep last 30 minutes of data
            const thirtyMinAgo = now - 30 * 60 * 1000;
            return updated.filter(h => h.time >= thirtyMinAgo);
        });

        // Track per-seat usage
        setSeatHistory(prev => {
            const u = { ...prev };
            for (let i = 0; i < 4; i++) {
                if (i < 2) { if (sensorData.ir[i]) u[i]++; }
                else { if (sensorData.ir[i] || sensorData.pressure[i - 2]) u[i]++; }
            }
            return u;
        });
    }, [sensorData]);

    const occupied = sensorData ? countOccupied(sensorData.ir, sensorData.pressure) : 0;
    const available = 4 - occupied;

    // Computed stats from session history
    const avgOccupancy = history.length > 0
        ? Math.round((history.reduce((a, b) => a + b.value, 0) / history.length / 4) * 100)
        : 0;

    const peakOccupancy = history.length > 0
        ? Math.max(...history.map(h => h.value))
        : 0;

    const totalReadings = history.length;

    // Seat popularity sorted
    const totalSeatEvents = Object.values(seatHistory).reduce((a, b) => a + b, 0) || 1;
    const seatPopularity = [
        { seat: "Seat 1 (IR Only)", usage: Math.round((seatHistory[0] / totalSeatEvents) * 100) },
        { seat: "Seat 2 (IR Only)", usage: Math.round((seatHistory[1] / totalSeatEvents) * 100) },
        { seat: "Seat 3 (IR + Pressure)", usage: Math.round((seatHistory[2] / totalSeatEvents) * 100) },
        { seat: "Seat 4 (IR + Pressure)", usage: Math.round((seatHistory[3] / totalSeatEvents) * 100) },
    ].sort((a, b) => b.usage - a.usage);

    // Group history into time buckets for chart
    const getTimeChartData = () => {
        if (history.length === 0) return [];
        const bucketSize = 60 * 1000; // 1-minute buckets
        const buckets = {};
        history.forEach(h => {
            const key = Math.floor(h.time / bucketSize) * bucketSize;
            if (!buckets[key]) buckets[key] = { values: [], time: key };
            buckets[key].values.push(h.value);
        });
        return Object.values(buckets).map(b => ({
            time: new Date(b.time).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
            value: Math.round(b.values.reduce((a, v) => a + v, 0) / b.values.length),
        }));
    };

    const chartData = getTimeChartData();

    return (
        <Layout title="Analytics" subtitle="Live Session Insights">
            <div className="bg-mesh min-h-full relative">
                <div className="orb orb-1" />
                <div className="orb orb-3" />

                <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-5 relative z-10">

                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-bold text-white tracking-tight">Analytics Dashboard</h2>
                            <p className="text-sm text-slate-500">Live session data from Firebase sensors</p>
                        </div>

                        <div className={`badge ${online ? "badge-green" : "badge-red"}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${online ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
                            {online ? "Live — Firebase" : "Offline"}
                        </div>
                    </div>

                    {/* Current Status */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="glass-card glass-card-hover p-4 text-center">
                            <p className="text-2xl font-bold text-brand-400">{avgOccupancy}%</p>
                            <p className="text-[11px] text-slate-500 font-medium mt-1">Avg Occupancy</p>
                        </div>
                        <div className="glass-card glass-card-hover p-4 text-center">
                            <p className="text-2xl font-bold text-red-400">{peakOccupancy}/4</p>
                            <p className="text-[11px] text-slate-500 font-medium mt-1">Peak Occupancy</p>
                        </div>
                        <div className="glass-card glass-card-hover p-4 text-center">
                            <p className="text-2xl font-bold text-emerald-400">{available}</p>
                            <p className="text-[11px] text-slate-500 font-medium mt-1">Currently Free</p>
                        </div>
                        <div className="glass-card glass-card-hover p-4 text-center">
                            <p className="text-2xl font-bold text-amber-400">{totalReadings}</p>
                            <p className="text-[11px] text-slate-500 font-medium mt-1">Data Points</p>
                        </div>
                    </div>

                    {/* Live Occupancy Timeline */}
                    <div className="glass-card p-5">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-sm shadow-lg shadow-blue-500/20">
                                📊
                            </span>
                            Live Occupancy Timeline
                            <span className="text-[10px] text-slate-500 font-normal ml-auto">
                                {chartData.length > 0 ? `${chartData.length} data buckets` : "Collecting data..."}
                            </span>
                        </h3>

                        {chartData.length > 0 ? (
                            <>
                                <div className="flex items-end gap-1 h-40">
                                    {chartData.map((d, i) => (
                                        <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                                            <div className="relative w-full flex items-end justify-center" style={{ height: '130px' }}>
                                                <div
                                                    className={`w-full max-w-[28px] rounded-t-md transition-all duration-500 ${d.value >= 3 ? "bar-gradient-high" : d.value >= 2 ? "bar-gradient-mid" : "bar-gradient-low"
                                                        } opacity-80 group-hover:opacity-100 group-hover:scale-x-110`}
                                                    style={{ height: `${(d.value / 4) * 100}%`, minHeight: '4px' }}
                                                />
                                                <div className="tooltip-content absolute -top-8 left-1/2 -translate-x-1/2 hidden group-hover:block z-10">
                                                    {d.value}/4 at {d.time}
                                                </div>
                                            </div>
                                            {i % Math.max(1, Math.floor(chartData.length / 8)) === 0 && (
                                                <span className="text-[8px] text-slate-600 font-mono">{d.time}</span>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <div className="flex items-center justify-center gap-4 mt-3 text-[10px]">
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-3 h-3 rounded-sm bar-gradient-low" />
                                        <span className="text-slate-500">Low (0-1)</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-3 h-3 rounded-sm bar-gradient-mid" />
                                        <span className="text-slate-500">Medium (2)</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-3 h-3 rounded-sm bar-gradient-high" />
                                        <span className="text-slate-500">High (3-4)</span>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="h-40 flex flex-col items-center justify-center gap-2">
                                <div className="spinner" />
                                <p className="text-xs text-slate-500">Collecting live sensor data...</p>
                                <p className="text-[10px] text-slate-600">Chart will populate as data streams from Firebase</p>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Live Sensor Readings */}
                        <div className="glass-card p-5">
                            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-sm shadow-lg shadow-cyan-500/20">
                                    📡
                                </span>
                                Live Sensor Readings
                            </h3>

                            {sensorData ? (
                                <div className="space-y-3">
                                    {sensorData.ir.map((val, i) => (
                                        <div key={`ir-${i}`} className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-900/50 border border-brand-500/5">
                                            <div className={`status-dot ${val ? "status-dot-red" : "status-dot-green"}`} />
                                            <span className="text-xs text-slate-300 flex-1">IR Sensor {i + 1}</span>
                                            <span className={`text-xs font-mono font-bold ${val ? "text-red-400" : "text-emerald-400"}`}>
                                                {val ? "DETECTED" : "CLEAR"}
                                            </span>
                                        </div>
                                    ))}
                                    {sensorData.pressure.map((val, i) => (
                                        <div key={`p-${i}`} className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-900/50 border border-brand-500/5">
                                            <div className={`status-dot ${val ? "status-dot-red" : "status-dot-green"}`} />
                                            <span className="text-xs text-slate-300 flex-1">Pressure Sensor {i + 1}</span>
                                            <span className={`text-xs font-mono font-bold ${val ? "text-red-400" : "text-emerald-400"}`}>
                                                {val ? "PRESSED" : "RELEASED"}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-slate-500 text-center py-8">Waiting for Firebase data...</p>
                            )}
                        </div>

                        {/* Seat Popularity (from session) */}
                        <div className="glass-card p-5">
                            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-sm shadow-lg shadow-pink-500/20">
                                    🏆
                                </span>
                                Seat Usage (This Session)
                            </h3>

                            <div className="space-y-3">
                                {seatPopularity.map((s, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${i === 0 ? "bg-amber-500/20 text-amber-400" :
                                            i === 1 ? "bg-slate-400/20 text-slate-400" :
                                                i === 2 ? "bg-orange-500/20 text-orange-400" :
                                                    "bg-slate-700/20 text-slate-500"
                                            }`}>
                                            {i + 1}
                                        </span>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-semibold text-slate-300 truncate">{s.seat}</p>
                                            <div className="h-1.5 bg-surface-800 rounded-full overflow-hidden mt-1">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-700 ${i === 0 ? "bg-gradient-to-r from-amber-500 to-amber-400" :
                                                        "bg-gradient-to-r from-brand-500 to-brand-400"
                                                        }`}
                                                    style={{ width: `${s.usage}%` }}
                                                />
                                            </div>
                                        </div>
                                        <span className="text-xs font-bold text-slate-400">{s.usage}%</span>
                                    </div>
                                ))}
                            </div>

                            <p className="text-[10px] text-slate-600 text-center mt-3">
                                Based on {totalReadings} live readings from Firebase
                            </p>
                        </div>
                    </div>

                    {/* Heatmap — session based */}
                    <HeatmapGrid />

                </div>
            </div>
        </Layout>
    );
}
