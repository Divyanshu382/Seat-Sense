// MapPage.jsx — Live GPS-simulated bus on VIT campus route
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { ref, onValue, off } from "firebase/database";
import { db } from "../firebase.js";
import Layout from "../components/Layout.jsx";
import { useGPSSimulator, VIT_ROUTE } from "../utils/gpsSimulator.js";

const BUS_INFO = {
  id: "vellore_01",
  name: "VIT Campus Shuttle",
  route: "VIT Campus Loop",
  number: "TN23 AB 1234",
  status: "Active",
};

// Custom animated bus icon (rotates with heading)
function createBusIcon(heading = 0, speed = 25) {
  const color = speed > 20 ? "#6366f1" : "#fbbf24";
  return L.divIcon({
    className: "",
    html: `
      <div style="
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
        transform: rotate(${heading}deg);
        transition: transform 0.5s ease;
      ">
        <div style="
          width: 48px; height: 48px;
          background: linear-gradient(135deg, ${color}, #4f46e5);
          border-radius: 50%;
          border: 3px solid rgba(255,255,255,0.9);
          box-shadow: 0 4px 24px ${color}99, 0 0 0 6px ${color}22;
          display: flex; align-items: center; justify-content: center;
          font-size: 22px;
          animation: markerPulse 2.5s ease-in-out infinite;
        ">🚌</div>
        <div style="
          width: 0; height: 0;
          border-left: 7px solid transparent;
          border-right: 7px solid transparent;
          border-top: 10px solid ${color};
          margin-top: -1px;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));
        "></div>
      </div>
    `,
    iconSize: [48, 60],
    iconAnchor: [24, 60],
    popupAnchor: [0, -65],
  });
}

// The route coordinate array for Polyline
const ROUTE_COORDS = VIT_ROUTE.map(s => [s.lat, s.lng]);

// Trail — last N GPS positions
const TRAIL_LENGTH = 12;

function SetView({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true, duration: 0.5 });
  }, [center, map]);
  return null;
}

function countOccupied(ir = [], pressure = []) {
  let c = 0;
  for (let i = 0; i < 4; i++) {
    if (i < 2) { if (ir[i]) c++; }
    else { if (ir[i] || pressure[i - 2]) c++; }
  }
  return c;
}

export default function MapPage() {
  const navigate = useNavigate();

  // Live GPS simulation
  const gpsPosition = useGPSSimulator(true);
  const [trail, setTrail] = useState([]);

  useEffect(() => {
    setTrail(prev => {
      const next = [...prev, [gpsPosition.lat, gpsPosition.lng]];
      return next.slice(-TRAIL_LENGTH);
    });
  }, [gpsPosition.lat, gpsPosition.lng]);

  const busIcon = createBusIcon(gpsPosition.heading, gpsPosition.speed);

  // Firebase seat data
  const [sensorData, setSensorData] = useState(null);

  useEffect(() => {
    const busRef = ref(db, `buses/${BUS_INFO.id}`);
    const unsub = onValue(busRef, snap => {
      const data = snap.val();
      if (data) setSensorData({ ir: data.ir ?? [], pressure: data.pressure ?? [] });
    });
    return () => { off(busRef); unsub?.(); };
  }, []);

  const occupied = sensorData ? countOccupied(sensorData.ir, sensorData.pressure) : 0;
  const available = sensorData ? 4 - occupied : 4;

  // Map center follows bus
  const mapCenter = [gpsPosition.lat, gpsPosition.lng];

  return (
    <Layout title="SeatSense" subtitle="IoT Bus Monitor">
      <div className="flex flex-col h-[calc(100vh-57px)] relative">

        {/* Info bar */}
        <div className="bg-surface-950/80 backdrop-blur-xl border-b border-brand-500/10 px-4 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-sm">📍</span>
              <p className="text-sm text-slate-400">
                <span className="text-white font-semibold">{gpsPosition.prevStop?.name ?? "VIT Campus"}</span>
                <span className="hidden sm:inline text-slate-500"> → </span>
                <span className="hidden sm:inline text-amber-400 font-semibold">{gpsPosition.nextStop?.name}</span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="badge badge-green">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                GPS Live
              </div>
              <div className="badge badge-blue">
                ⚡ {gpsPosition.speed} km/h
              </div>
              <div className="badge badge-blue">
                🪑 {available}/4 Seats Free
              </div>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer
            center={[12.9693, 79.1559]}
            zoom={16}
            style={{ height: "100%", width: "100%" }}
            zoomControl={true}
          >
            <SetView center={mapCenter} />

            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />

            {/* Full route polyline (semi-transparent) */}
            <Polyline
              positions={ROUTE_COORDS}
              pathOptions={{
                color: "#6366f1",
                weight: 3,
                opacity: 0.35,
                dashArray: "8 6",
              }}
            />

            {/* GPS trail (past positions — glowing) */}
            {trail.length > 1 && (
              <Polyline
                positions={trail}
                pathOptions={{
                  color: "#34d399",
                  weight: 4,
                  opacity: 0.8,
                }}
              />
            )}

            {/* Stop markers */}
            {VIT_ROUTE.slice(0, VIT_ROUTE.length - 1).map((stop, idx) => (
              <Marker
                key={idx}
                position={[stop.lat, stop.lng]}
                icon={L.divIcon({
                  className: "",
                  html: `<div style="
                    width: ${stop.stopType === "major" ? 12 : 8}px;
                    height: ${stop.stopType === "major" ? 12 : 8}px;
                    background: ${stop.stopType === "major" ? "#a78bfa" : "#64748b"};
                    border-radius: 50%;
                    border: 2px solid rgba(255,255,255,0.6);
                    box-shadow: 0 0 8px ${stop.stopType === "major" ? "#a78bfa88" : "transparent"};
                  "></div>`,
                  iconSize: [12, 12],
                  iconAnchor: [6, 6],
                })}
              >
                <Popup closeButton={false}>
                  <div className="p-1">
                    <p className="font-bold text-white text-xs">{stop.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{stop.stopType === "major" ? "🚏 Major Stop" : "📍 Stop"}</p>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Live moving bus marker */}
            <Marker
              position={[gpsPosition.lat, gpsPosition.lng]}
              icon={busIcon}
              eventHandlers={{
                click: () => navigate(`/bus/${BUS_INFO.id}`),
              }}
            >
              <Popup closeButton={false}>
                <div className="p-1 min-w-[220px]">
                  <div className="flex items-center justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">🚌</span>
                      <span className="font-bold text-white text-sm">{BUS_INFO.name}</span>
                    </div>
                    <span className="badge badge-green">{BUS_INFO.status}</span>
                  </div>

                  <div className="space-y-1.5 mb-3">
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <span>📍</span>
                      <span className="text-slate-300">{gpsPosition.prevStop?.name ?? "En route"}</span>
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <span>🧭</span>
                      <span className="text-amber-300">Next: {gpsPosition.nextStop?.name}</span>
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <span>⚡</span>
                      <span className="text-brand-300">{gpsPosition.speed} km/h</span>
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <span>🪑</span>
                      <span className="text-emerald-400 font-semibold">
                        {sensorData ? `${available}/4 seats free` : "Loading..."}
                      </span>
                    </p>
                  </div>

                  {/* Seat bar */}
                  <div className="h-2 bg-surface-800 rounded-full overflow-hidden mb-3">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all"
                      style={{ width: `${(available / 4) * 100}%` }}
                    />
                  </div>

                  <button
                    onClick={() => navigate(`/bus/${BUS_INFO.id}`)}
                    className="btn-premium w-full py-2.5 px-4 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white text-xs font-bold rounded-xl transition-all duration-200 shadow-lg shadow-brand-500/30"
                  >
                    View Live Dashboard →
                  </button>
                </div>
              </Popup>
            </Marker>
          </MapContainer>

          {/* Legend overlay */}
          <div className="absolute bottom-4 left-4 z-[500] glass-card p-3.5">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2.5">Legend</p>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-indigo-400 flex-shrink-0 animate-pulse" />
                <span className="text-[11px] text-slate-300">GPS Route</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-emerald-400 flex-shrink-0" />
                <span className="text-[11px] text-slate-300">Bus Trail</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-violet-400 flex-shrink-0" />
                <span className="text-[11px] text-slate-300">Major Stop</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-slate-500 flex-shrink-0" />
                <span className="text-[11px] text-slate-300">Minor Stop</span>
              </div>
            </div>
          </div>

          {/* Live GPS stats overlay */}
          <div className="absolute top-4 right-4 z-[500] glass-card p-3.5 min-w-[160px]">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">GPS Tracker</p>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[11px] text-slate-400">Status</span>
                <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                  Tracking
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[11px] text-slate-400">Speed</span>
                <span className="text-[11px] font-bold text-brand-400">{gpsPosition.speed} km/h</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[11px] text-slate-400">At Stop</span>
                <span className="text-[11px] font-bold text-white text-right max-w-[80px] truncate">
                  {gpsPosition.prevStop?.name?.split(" ")[0]}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[11px] text-slate-400">Seats Free</span>
                <span className="text-[11px] font-bold text-emerald-400">{available}/4</span>
              </div>
              <div className="pt-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[9px] text-slate-500">Route</span>
                  <span className="text-[9px] text-brand-400">{Math.round(gpsPosition.progress * 100)}%</span>
                </div>
                <div className="h-1 bg-surface-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500 transition-all duration-300"
                    style={{ width: `${gpsPosition.progress * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
