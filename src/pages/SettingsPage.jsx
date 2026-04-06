// SettingsPage.jsx — Configuration and preferences
import { useState } from "react";
import Layout from "../components/Layout.jsx";

export default function SettingsPage() {
    const [settings, setSettings] = useState({
        refreshInterval: 2.5,
        peakThreshold: 75,
        notifications: true,
        seatChangeAlerts: true,
        sensorMismatchAlerts: true,
        overcrowdingAlerts: true,
        soundEnabled: false,
        autoReconnect: true,
        darkMode: true,
    });

    const updateSetting = (key, value) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    const Toggle = ({ checked, onChange }) => (
        <button
            onClick={() => onChange(!checked)}
            className={`relative w-11 h-6 rounded-full transition-all duration-300 ${checked
                    ? "bg-brand-500 shadow-lg shadow-brand-500/30"
                    : "bg-surface-700"
                }`}
        >
            <div
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${checked ? "left-[22px]" : "left-0.5"
                    }`}
            />
        </button>
    );

    return (
        <Layout title="Settings" subtitle="Configuration">
            <div className="bg-mesh min-h-full relative">
                <div className="orb orb-1" />

                <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-5 relative z-10">

                    {/* Header */}
                    <div>
                        <h2 className="text-xl font-bold text-white tracking-tight">Settings</h2>
                        <p className="text-sm text-slate-500">Configure your SeatSense dashboard preferences</p>
                    </div>

                    {/* Monitoring Settings */}
                    <div className="glass-card p-5">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-sm shadow-lg shadow-blue-500/20">
                                ⚡
                            </span>
                            Monitoring
                        </h3>

                        <div className="space-y-4">
                            {/* Refresh interval */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-300 font-medium">Refresh Interval</p>
                                    <p className="text-[11px] text-slate-500">How often to poll sensor data</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="range"
                                        min="1"
                                        max="10"
                                        step="0.5"
                                        value={settings.refreshInterval}
                                        onChange={e => updateSetting("refreshInterval", parseFloat(e.target.value))}
                                        className="w-24 accent-brand-500"
                                    />
                                    <span className="text-xs font-mono text-brand-400 w-10 text-right">{settings.refreshInterval}s</span>
                                </div>
                            </div>

                            {/* Peak threshold */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-300 font-medium">Peak Threshold</p>
                                    <p className="text-[11px] text-slate-500">Occupancy % to trigger peak status</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="range"
                                        min="50"
                                        max="100"
                                        step="5"
                                        value={settings.peakThreshold}
                                        onChange={e => updateSetting("peakThreshold", parseInt(e.target.value))}
                                        className="w-24 accent-brand-500"
                                    />
                                    <span className="text-xs font-mono text-brand-400 w-10 text-right">{settings.peakThreshold}%</span>
                                </div>
                            </div>

                            {/* Auto reconnect */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-300 font-medium">Auto Reconnect</p>
                                    <p className="text-[11px] text-slate-500">Automatically reconnect on connection loss</p>
                                </div>
                                <Toggle checked={settings.autoReconnect} onChange={v => updateSetting("autoReconnect", v)} />
                            </div>
                        </div>
                    </div>

                    {/* Notification Settings */}
                    <div className="glass-card p-5">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-sm shadow-lg shadow-amber-500/20">
                                🔔
                            </span>
                            Notifications
                        </h3>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-300 font-medium">Enable Notifications</p>
                                    <p className="text-[11px] text-slate-500">Show toast notifications in dashboard</p>
                                </div>
                                <Toggle checked={settings.notifications} onChange={v => updateSetting("notifications", v)} />
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-300 font-medium">Seat Change Alerts</p>
                                    <p className="text-[11px] text-slate-500">Notify when a seat becomes occupied/free</p>
                                </div>
                                <Toggle checked={settings.seatChangeAlerts} onChange={v => updateSetting("seatChangeAlerts", v)} />
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-300 font-medium">Sensor Mismatch Alerts</p>
                                    <p className="text-[11px] text-slate-500">Alert when IR and Pressure disagree</p>
                                </div>
                                <Toggle checked={settings.sensorMismatchAlerts} onChange={v => updateSetting("sensorMismatchAlerts", v)} />
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-300 font-medium">Overcrowding Alerts</p>
                                    <p className="text-[11px] text-slate-500">Alert when all seats are occupied</p>
                                </div>
                                <Toggle checked={settings.overcrowdingAlerts} onChange={v => updateSetting("overcrowdingAlerts", v)} />
                            </div>

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-300 font-medium">Sound Effects</p>
                                    <p className="text-[11px] text-slate-500">Play sound on critical alerts</p>
                                </div>
                                <Toggle checked={settings.soundEnabled} onChange={v => updateSetting("soundEnabled", v)} />
                            </div>
                        </div>
                    </div>

                    {/* Appearance */}
                    <div className="glass-card p-5">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-sm shadow-lg shadow-violet-500/20">
                                🎨
                            </span>
                            Appearance
                        </h3>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-300 font-medium">Dark Mode</p>
                                    <p className="text-[11px] text-slate-500">Use dark theme (recommended for IoT dashboards)</p>
                                </div>
                                <Toggle checked={settings.darkMode} onChange={v => updateSetting("darkMode", v)} />
                            </div>
                        </div>
                    </div>

                    {/* Export & About */}
                    <div className="glass-card p-5">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-sm shadow-lg shadow-emerald-500/20">
                                📦
                            </span>
                            Data & About
                        </h3>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-300 font-medium">Export Data</p>
                                    <p className="text-[11px] text-slate-500">Download occupancy data as CSV</p>
                                </div>
                                <button className="btn-premium px-4 py-2 bg-surface-800 hover:bg-surface-700 border border-brand-500/15 text-xs font-semibold text-slate-300 rounded-xl transition-all">
                                    Export CSV
                                </button>
                            </div>

                            <div className="border-t border-brand-500/10 pt-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-2xl shadow-lg shadow-brand-500/20">
                                        🚌
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-white">SeatSense IoT v2.0</p>
                                        <p className="text-[11px] text-slate-500">Real-time Bus Seat Monitor</p>
                                        <p className="text-[10px] text-slate-600 mt-0.5">ESP32 + Firebase + React</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </Layout>
    );
}
