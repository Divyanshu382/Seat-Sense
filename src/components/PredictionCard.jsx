// PredictionCard.jsx — Prediction based on live Firebase data
import { useEffect, useState } from "react";

export default function PredictionCard({ ir = [], pressure = [] }) {
  const [prediction, setPrediction] = useState(null);
  const [history, setHistory] = useState([]);

  // Accumulate real readings as history
  useEffect(() => {
    const currentOccupied = ir.filter(v => v === 1).length;
    setHistory(prev => [...prev, currentOccupied].slice(-20));
  }, [ir, pressure]);

  useEffect(() => {
    if (history.length < 2) return;

    const avg = history.reduce((a, b) => a + b, 0) / history.length;
    const recent = history.slice(-5);
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;

    const predicted = Math.round((avg + recentAvg) / 2);
    const available = Math.max(0, 4 - predicted);
    const confidence = Math.min(95, Math.round(50 + history.length * 2));

    setPrediction({
      available,
      trend: recentAvg > avg ? "Increasing" : recentAvg < avg ? "Decreasing" : "Stable",
      trendUp: recentAvg > avg,
      confidence,
    });
  }, [history]);

  if (!prediction) {
    return (
      <div className="glass-card p-5 text-center">
        <h3 className="text-sm font-bold text-white flex items-center justify-center gap-2 mb-2">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-sm shadow-lg shadow-violet-500/20">
            🔮
          </span>
          Prediction
        </h3>
        <p className="text-xs text-slate-500">Collecting sensor data...</p>
        <p className="text-[10px] text-slate-600 mt-1">Need at least 2 readings</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-5 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-sm shadow-lg shadow-violet-500/20">
              🔮
            </span>
            Next 10 min Prediction
          </h3>
        </div>

        <div className="flex items-end gap-6">
          {/* Main prediction */}
          <div>
            <p className="text-4xl font-bold text-white tracking-tight">
              {prediction.available}
              <span className="text-lg text-slate-500 font-medium ml-1">seats</span>
            </p>
            <p className={`text-xs font-semibold mt-1 flex items-center gap-1 ${
              prediction.trendUp ? "text-red-400" : "text-emerald-400"
            }`}>
              {prediction.trendUp ? "📈" : "📉"} {prediction.trend}
            </p>
          </div>

          {/* Confidence meter */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-slate-500 font-medium">Confidence</span>
              <span className="text-[11px] text-brand-400 font-bold">{prediction.confidence}%</span>
            </div>
            <div className="h-2 bg-surface-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500 transition-all duration-1000"
                style={{ width: `${prediction.confidence}%` }}
              />
            </div>
            <p className="text-[9px] text-slate-600 mt-1">Based on {history.length} live readings</p>
          </div>
        </div>
      </div>
    </div>
  );
}
