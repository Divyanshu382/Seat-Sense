// Dashboard.jsx — Real-time dashboard (Firebase only, no demo data)
import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { ref, onValue, off } from "firebase/database";
import { db } from "../firebase.js";

import Layout from "../components/Layout.jsx";
import StatCard from "../components/StatCard.jsx";
import OccupancyRing from "../components/OccupancyRing.jsx";
import BusLayout from "../components/BusLayout.jsx";
import PredictionCard from "../components/PredictionCard.jsx";
import OccupancyChart from "../components/OccupancyChart.jsx";
import ETA from "../components/ETA.jsx";
import SensorHealthCard from "../components/SensorHealthCard.jsx";
import RouteTimeline from "../components/RouteTimeline.jsx";
import { useToast } from "../components/NotificationToast.jsx";

export default function Dashboard() {
  const { busId } = useParams();
  const addToast = useToast();

  const [sensorData, setSensorData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [history, setHistory] = useState([]);
  const [seatUsage, setSeatUsage] = useState([0, 0, 0, 0]);
  const prevOccupied = useRef(null);

  // Firebase real-time listener
  useEffect(() => {
    const busRef = ref(db, `buses/${busId}`);

    const unsub = onValue(busRef, snap => {
      const data = snap.val();
      if (data) {
        setSensorData({ ir: data.ir ?? [], pressure: data.pressure ?? [] });
        setLastUpdated(new Date());
        setOnline(true);
      } else {
        setOnline(false);
      }
      setLoading(false);
    }, (error) => {
      console.error("Firebase error:", error);
      setOnline(false);
      setLoading(false);
    });

    return () => {
      off(busRef);
      unsub?.();
    };
  }, [busId]);

  const TOTAL = 4;

  const countOccupied = (ir = [], pressure = []) => {
    let c = 0;
    for (let i = 0; i < 4; i++) {
      if (i < 2) { if (ir[i]) c++; }
      else { if (ir[i] || pressure[i - 2]) c++; }
    }
    return c;
  };

  const occupied = sensorData ? countOccupied(sensorData.ir, sensorData.pressure) : 0;
  const available = TOTAL - occupied;

  // Toast on seat change
  useEffect(() => {
    if (prevOccupied.current !== null && prevOccupied.current !== occupied) {
      if (occupied > prevOccupied.current) {
        addToast?.(`Seat taken — ${occupied}/${TOTAL} occupied`, "warning");
      } else {
        addToast?.(`Seat freed — ${available} now available!`, "success");
      }
    }
    prevOccupied.current = occupied;
  }, [occupied]);

  // History tracking (from live Firebase data)
  useEffect(() => {
    if (!sensorData) return;
    const now = Date.now();
    setHistory(prev => [...prev, { time: now, value: occupied }].slice(-100));
  }, [occupied, sensorData]);

  // Peak detection
  const peakCount = history.filter(h => h.value >= 3).length;
  const isPeak = history.length > 5 && peakCount > history.length * 0.4;

  // Seat usage accumulation (from live data)
  useEffect(() => {
    if (!sensorData) return;
    setSeatUsage(prev => {
      const u = [...prev];
      for (let i = 0; i < 4; i++) {
        if (i < 2) { if (sensorData.ir[i]) u[i]++; }
        else { if (sensorData.ir[i] || sensorData.pressure[i - 2]) u[i]++; }
      }
      return u;
    });
  }, [sensorData]);

  if (loading) {
    return (
      <Layout title="Loading..." subtitle="SeatSense">
        <div className="flex items-center justify-center h-96">
          <div className="spinner" />
        </div>
      </Layout>
    );
  }

  if (!sensorData) {
    return (
      <Layout title={`Bus ${busId}`} subtitle="SeatSense Dashboard" showBack>
        <div className="flex flex-col items-center justify-center h-96 gap-4">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-3xl">
            📡
          </div>
          <p className="text-lg font-bold text-white">No Data Available</p>
          <p className="text-sm text-slate-500 text-center max-w-md">
            Waiting for sensor data from Firebase. Make sure the ESP32 hardware is powered on and connected.
          </p>
          <div className="flex items-center gap-2 mt-2">
            <div className="status-dot status-dot-red" />
            <span className="text-xs text-red-400 font-semibold">Offline</span>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={`Bus ${busId}`} subtitle="Real-time Dashboard" showBack>
      <div className="bg-mesh min-h-full relative">
        {/* Floating orbs */}
        <div className="orb orb-1" />
        <div className="orb orb-2" />

        <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-5 relative z-10">

          {/* Status bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`badge ${online ? "badge-green" : "badge-red"}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${online ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
                {online ? "Live — Firebase Connected" : "Offline"}
              </div>
              {isPeak && (
                <div className="badge badge-red">
                  <span>🔥</span> Peak Hours
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="status-dot status-dot-blue" />
              Real-time updates
              {lastUpdated && (
                <span className="text-slate-600 ml-2">
                  Last: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Total Seats" value={TOTAL} icon="🪑" color="brand" />
            <StatCard label="Available" value={available} icon="✅" color="emerald" trend={available > 2 ? 12 : -8} />
            <StatCard label="Occupied" value={occupied} icon="🚫" color="red" trend={occupied > 2 ? 15 : -5} />
            <StatCard label="Peak Events" value={peakCount} icon="🔥" color="amber" />
          </div>

          {/* Main grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="space-y-4">
              <OccupancyRing occupied={occupied} total={TOTAL} />
              <PredictionCard ir={sensorData.ir} pressure={sensorData.pressure} />
            </div>

            <div className="lg:col-span-2">
              <BusLayout
                ir={sensorData.ir}
                pressure={sensorData.pressure}
                usage={seatUsage}
              />
            </div>
          </div>

          {/* Bottom grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <OccupancyChart occupied={occupied} />
            <ETA occupied={occupied} />
            <SensorHealthCard ir={sensorData.ir} pressure={sensorData.pressure} />
          </div>

          {/* Route Timeline */}
          <RouteTimeline />

          {/* Session Summary */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-lg">
                  📈
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Session Summary</p>
                  <p className="text-[11px] text-slate-500">Live data from Firebase sensors</p>
                </div>
              </div>
              <div className="flex items-center gap-6 text-center">
                <div>
                  <p className="text-lg font-bold text-brand-400">
                    {history.length ? Math.round(history.reduce((a, b) => a + b.value, 0) / history.length) : 0}
                  </p>
                  <p className="text-[10px] text-slate-500">Avg Occupied</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-amber-400">{peakCount}</p>
                  <p className="text-[10px] text-slate-500">Peak Events</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-emerald-400">{history.length}</p>
                  <p className="text-[10px] text-slate-500">Data Points</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}