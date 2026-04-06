// MapPage.jsx — Map with single hardware-integrated bus
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { ref, onValue, off } from "firebase/database";
import { db } from "../firebase.js";
import Layout from "../components/Layout.jsx";

// VIT Vellore coordinates
const VIT_LAT = 12.9693;
const VIT_LNG = 79.1559;

// Single bus — the one with actual hardware
const BUS_INFO = {
  id: "vellore_01",
  name: "VIT Campus Bus",
  route: "VIT → Vellore Town",
  number: "TN23 AB 1234",
  lat: 12.9693,
  lng: 79.1559,
  status: "Active",
};

// Custom SVG marker icon
function createBusIcon() {
  return L.divIcon({
    className: "",
    html: `
      <div class="custom-marker" style="
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
      ">
        <div style="
          width: 46px; height: 46px;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          border-radius: 50%;
          border: 3px solid rgba(255,255,255,0.9);
          box-shadow: 0 4px 20px rgba(99,102,241,0.6);
          display: flex; align-items: center; justify-content: center;
          font-size: 22px;
        ">🚌</div>
        <div style="
          width: 0; height: 0;
          border-left: 7px solid transparent;
          border-right: 7px solid transparent;
          border-top: 10px solid #6366f1;
          margin-top: -1px;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));
        "></div>
      </div>
    `,
    iconSize: [46, 58],
    iconAnchor: [23, 58],
    popupAnchor: [0, -60],
  });
}

function SetView({ center, zoom }) {
  const map = useMap();
  useEffect(() => { map.setView(center, zoom); }, [center, zoom, map]);
  return null;
}

// Count occupied from real sensor data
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
  const busIcon = createBusIcon();

  // Pull live seat data from Firebase
  const [sensorData, setSensorData] = useState(null);

  useEffect(() => {
    const busRef = ref(db, `buses/${BUS_INFO.id}`);
    const unsub = onValue(busRef, snap => {
      const data = snap.val();
      if (data) {
        setSensorData({ ir: data.ir ?? [], pressure: data.pressure ?? [] });
      }
    });
    return () => { off(busRef); unsub?.(); };
  }, []);

  const occupied = sensorData ? countOccupied(sensorData.ir, sensorData.pressure) : 0;
  const available = sensorData ? 4 - occupied : 4;

  return (
    <Layout title="SeatSense" subtitle="IoT Bus Monitor">
      <div className="flex flex-col h-[calc(100vh-57px)] relative">

        {/* Info bar */}
        <div className="bg-surface-950/80 backdrop-blur-xl border-b border-brand-500/10 px-4 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm">📍</span>
              <p className="text-sm text-slate-400">
                <span className="text-white font-semibold">Vellore, Tamil Nadu</span>
                <span className="hidden sm:inline"> — Click the bus marker to view live seats</span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="badge badge-green">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                1 Active Bus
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
            center={[VIT_LAT, VIT_LNG]}
            zoom={15}
            style={{ height: "100%", width: "100%" }}
            zoomControl={true}
          >
            <SetView center={[VIT_LAT, VIT_LNG]} zoom={15} />

            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />

            <Marker
              position={[BUS_INFO.lat, BUS_INFO.lng]}
              icon={busIcon}
              eventHandlers={{
                click: () => navigate(`/bus/${BUS_INFO.id}`),
              }}
            >
              <Popup closeButton={false}>
                <div className="p-1 min-w-[200px]">
                  {/* Header */}
                  <div className="flex items-center justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">🚌</span>
                      <span className="font-bold text-white text-sm">{BUS_INFO.name}</span>
                    </div>
                    <span className="badge badge-green">{BUS_INFO.status}</span>
                  </div>

                  {/* Details */}
                  <div className="space-y-1.5 mb-3">
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <span>📍</span>
                      <span className="text-slate-300">{BUS_INFO.route}</span>
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <span>🔖</span>
                      <span className="text-slate-300 font-mono">{BUS_INFO.number}</span>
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

                  {/* CTA */}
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
                <span className="w-3 h-3 rounded-full bg-emerald-400 flex-shrink-0" />
                <span className="text-[11px] text-slate-300">Available Seats</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-red-400 flex-shrink-0" />
                <span className="text-[11px] text-slate-300">Occupied Seats</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-brand-400 flex-shrink-0 animate-pulse" />
                <span className="text-[11px] text-slate-300">Active Bus</span>
              </div>
            </div>
          </div>

          {/* Live stats overlay */}
          <div className="absolute top-4 right-4 z-[500] glass-card p-3.5">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Live Status</p>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[11px] text-slate-400">Bus</span>
                <span className="text-[11px] font-bold text-emerald-400">{BUS_INFO.name}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[11px] text-slate-400">Occupied</span>
                <span className="text-[11px] font-bold text-red-400">{occupied}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[11px] text-slate-400">Available</span>
                <span className="text-[11px] font-bold text-emerald-400">{available}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
