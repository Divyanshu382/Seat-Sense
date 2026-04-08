// gpsSimulator.js — DEMO MODE: Bus parked at PRP Building, VIT Vellore
// GPS is frozen at PRP Building (speed = 0) since the hardware model is physically there.
// The next stop shown is SMV Block to indicate the upcoming route.

import { useState } from "react";

// PRP Building, VIT Vellore — actual coordinates
const PRP_LAT = 12.9718;
const PRP_LNG = 79.1551;

// Full VIT campus shuttle route (includes PRP building)
export const VIT_ROUTE = [
  { name: "VIT Main Gate",      lat: 12.9693, lng: 79.1559, stopType: "major" },
  { name: "Technology Tower",   lat: 12.9709, lng: 79.1548, stopType: "minor" },
  { name: "PRP Building",       lat: PRP_LAT,  lng: PRP_LNG,  stopType: "major" },  // ← CURRENT STOP
  { name: "SMV Block",          lat: 12.9725, lng: 79.1492, stopType: "major" },
  { name: "GDN Block",          lat: 12.9735, lng: 79.1505, stopType: "minor" },
  { name: "Anna Auditorium",    lat: 12.9730, lng: 79.1520, stopType: "minor" },
  { name: "SJT Block",          lat: 12.9723, lng: 79.1535, stopType: "major" },
  { name: "MB Block",           lat: 12.9685, lng: 79.1508, stopType: "major" },
  { name: "Sports Ground",      lat: 12.9695, lng: 79.1495, stopType: "minor" },
  { name: "VIT Main Gate",      lat: 12.9693, lng: 79.1559, stopType: "major" },
];

// STATIC position — bus is parked at PRP Building
// Speed = 0, heading = 0 (stationary at stop #2 in route, index 2)
const PRP_STOP = VIT_ROUTE[2]; // PRP Building
const NEXT_STOP = VIT_ROUTE[3]; // SMV Block — next stop after PRP

const STATIC_POSITION = {
  lat: PRP_LAT,
  lng: PRP_LNG,
  heading: 0,
  speed: 0,                  // ← 0 km/h — bus is at a stop
  prevStop: PRP_STOP,        // current stop = PRP Building
  nextStop: NEXT_STOP,       // next stop = SMV Block
  progress: 2 / (VIT_ROUTE.length - 1), // stop index 2 out of 9 stops
};

/**
 * useGPSSimulator — Returns static GPS position at PRP Building.
 * The bus is physically present here for the demo.
 */
export function useGPSSimulator() {
  // Always returns the same frozen position — no animation needed
  const [position] = useState(STATIC_POSITION);
  return position;
}

/**
 * getNearestStopIndex — PRP is always stop index 2
 */
export function getNearestStopIndex() {
  return 2; // PRP Building = index 2 in VIT_ROUTE
}
