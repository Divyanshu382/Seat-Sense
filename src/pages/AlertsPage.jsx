// AlertsPage.jsx — Real-time alert feed
import { useState } from "react";
import Layout from "../components/Layout.jsx";

const MOCK_ALERTS = [
    {
        id: 1,
        type: "mismatch",
        severity: "warning",
        title: "Sensor Mismatch — Seat 3",
        description: "IR sensor reads occupied but pressure sensor reads empty. Possible sensor calibration issue.",
        timestamp: new Date(Date.now() - 2 * 60000),
        bus: "VIT Campus Shuttle",
        resolved: false,
    },
    {
        id: 2,
        type: "overcrowding",
        severity: "error",
        title: "All Seats Occupied",
        description: "Bus vellore_01 has reached full capacity. All 4 seats are currently occupied.",
        timestamp: new Date(Date.now() - 8 * 60000),
        bus: "VIT Campus Shuttle",
        resolved: false,
    },
    {
        id: 3,
        type: "offline",
        severity: "error",
        title: "Sensor Offline — Bus vellore_04",
        description: "Night Shuttle ESP32 module has not sent data for over 5 minutes. Connection timeout.",
        timestamp: new Date(Date.now() - 15 * 60000),
        bus: "Night Shuttle",
        resolved: false,
    },
    {
        id: 4,
        type: "info",
        severity: "info",
        title: "Peak Hours Detected",
        description: "Occupancy has exceeded 75% threshold for more than 10 consecutive readings.",
        timestamp: new Date(Date.now() - 22 * 60000),
        bus: "Katpadi Express",
        resolved: true,
    },
    {
        id: 5,
        type: "maintenance",
        severity: "warning",
        title: "Scheduled Maintenance",
        description: "Pressure sensor on Seat 4 requires recalibration. Last calibrated 30 days ago.",
        timestamp: new Date(Date.now() - 45 * 60000),
        bus: "Town Connector",
        resolved: false,
    },
    {
        id: 6,
        type: "info",
        severity: "info",
        title: "System Startup",
        description: "SeatSense monitoring system initialized. All sensors operational.",
        timestamp: new Date(Date.now() - 120 * 60000),
        bus: "All Buses",
        resolved: true,
    },
];

export default function AlertsPage() {
    const [alerts, setAlerts] = useState(MOCK_ALERTS);
    const [filter, setFilter] = useState("all");

    const filteredAlerts = filter === "all"
        ? alerts
        : filter === "unresolved"
            ? alerts.filter(a => !a.resolved)
            : alerts.filter(a => a.severity === filter);

    const unresolvedCount = alerts.filter(a => !a.resolved).length;

    const toggleResolved = (id) => {
        setAlerts(prev => prev.map(a =>
            a.id === id ? { ...a, resolved: !a.resolved } : a
        ));
    };

    const severityConfig = {
        error: { icon: "🔴", color: "border-red-500/20 bg-red-500/5", badge: "badge-red", dot: "bg-red-400" },
        warning: { icon: "🟡", color: "border-amber-500/20 bg-amber-500/5", badge: "badge-amber", dot: "bg-amber-400" },
        info: { icon: "🔵", color: "border-blue-500/20 bg-blue-500/5", badge: "badge-blue", dot: "bg-blue-400" },
    };

    const timeAgo = (date) => {
        const mins = Math.round((Date.now() - date.getTime()) / 60000);
        if (mins < 1) return "Just now";
        if (mins < 60) return `${mins}m ago`;
        return `${Math.round(mins / 60)}h ago`;
    };

    return (
        <Layout title="Alerts" subtitle="System Notifications">
            <div className="bg-mesh min-h-full relative">
                <div className="orb orb-2" />

                <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-5 relative z-10">

                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                                Alerts
                                {unresolvedCount > 0 && (
                                    <span className="w-6 h-6 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-[11px] font-bold text-red-400">
                                        {unresolvedCount}
                                    </span>
                                )}
                            </h2>
                            <p className="text-sm text-slate-500">Sensor alerts and system notifications</p>
                        </div>
                    </div>

                    {/* Filter tabs */}
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-900/80 border border-brand-500/10 w-fit">
                        {[
                            { key: "all", label: "All" },
                            { key: "unresolved", label: `Unresolved (${unresolvedCount})` },
                            { key: "error", label: "Errors" },
                            { key: "warning", label: "Warnings" },
                            { key: "info", label: "Info" },
                        ].map(f => (
                            <button
                                key={f.key}
                                onClick={() => setFilter(f.key)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter === f.key
                                        ? "bg-brand-600 text-white shadow-lg shadow-brand-500/30"
                                        : "text-slate-400 hover:text-white hover:bg-surface-800"
                                    }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    {/* Alert list */}
                    <div className="space-y-3">
                        {filteredAlerts.length === 0 ? (
                            <div className="glass-card p-8 text-center">
                                <p className="text-slate-500 text-sm">No alerts matching this filter</p>
                            </div>
                        ) : (
                            filteredAlerts.map(alert => {
                                const config = severityConfig[alert.severity] || severityConfig.info;

                                return (
                                    <div
                                        key={alert.id}
                                        className={`glass-card p-4 border ${config.color} ${alert.resolved ? "opacity-60" : ""
                                            } transition-all hover:translate-x-1`}
                                    >
                                        <div className="flex items-start gap-3">
                                            {/* Severity icon */}
                                            <div className="mt-0.5 text-lg">{config.icon}</div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between gap-2 mb-1">
                                                    <h4 className={`text-sm font-bold ${alert.resolved ? "text-slate-500 line-through" : "text-white"}`}>
                                                        {alert.title}
                                                    </h4>
                                                    <span className="text-[10px] text-slate-600 font-mono whitespace-nowrap">
                                                        {timeAgo(alert.timestamp)}
                                                    </span>
                                                </div>

                                                <p className="text-xs text-slate-400 mb-2 leading-relaxed">
                                                    {alert.description}
                                                </p>

                                                <div className="flex items-center gap-3">
                                                    <span className="badge badge-blue text-[10px]">
                                                        🚌 {alert.bus}
                                                    </span>
                                                    <span className={`badge ${config.badge} text-[10px]`}>
                                                        {alert.type}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Action */}
                                            <button
                                                onClick={() => toggleResolved(alert.id)}
                                                className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${alert.resolved
                                                        ? "bg-surface-800 text-slate-500 hover:bg-surface-700"
                                                        : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
                                                    }`}
                                            >
                                                {alert.resolved ? "Reopen" : "Resolve"}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
