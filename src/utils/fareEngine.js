// fareEngine.js — Seat Fare Calculator
// Tracks how long each seat is occupied and computes ₹-based fares
import { useState, useEffect, useRef, useCallback } from "react";

const RATE_PER_MINUTE = 0.50;  // ₹0.50 per minute per seat
const MIN_FARE = 1.00;          // Minimum fare even for brief sits
const INACTIVITY_TIMEOUT_MS = 60_000; // 1 minute before "fare settled" fires

// Compute the fare for a given duration
function calcFare(durationMs) {
  if (durationMs <= 0) return 0;
  const mins = durationMs / 60_000;
  return Math.max(MIN_FARE, parseFloat((mins * RATE_PER_MINUTE).toFixed(2)));
}

/**
 * useFareEngine — tracks per-seat fares based on live sensor data
 *
 * @param {object|null} sensorData — { ir: boolean[], pressure: boolean[] }
 * @param {number} numSeats — total seats (default 4)
 * @param {function} onInactivityFare — callback(seatIndex, settledFare) after 1-min empty
 * @returns {object} fare state
 */
export function useFareEngine(sensorData, numSeats = 4, onInactivityFare = null) {
  // Per-seat state
  const [settledFares, setSettledFares] = useState(() => Array(numSeats).fill(0));
  const [activeFareMs, setActiveFareMs] = useState(() => Array(numSeats).fill(0));
  const [emptyMsLeft, setEmptyMsLeft] = useState(() => Array(numSeats).fill(null)); // null = not counting

  const occupiedSince = useRef(Array(numSeats).fill(null)); // timestamps
  const emptyAt = useRef(Array(numSeats).fill(null));       // when seat went empty
  const inactivityFired = useRef(Array(numSeats).fill(false));
  const sensorRef = useRef(sensorData);
  sensorRef.current = sensorData;

  // Work out which seats are currently occupied
  const getOccupied = useCallback((data) => {
    if (!data) return Array(numSeats).fill(false);
    const { ir = [], pressure = [] } = data;
    return Array.from({ length: numSeats }, (_, i) => {
      if (i < 2) return !!ir[i];
      return !!(ir[i] || pressure[i - 2]);
    });
  }, [numSeats]);

  // On every sensor update: handle seat state transitions
  useEffect(() => {
    if (!sensorData) return;
    const now = Date.now();
    const occupied = getOccupied(sensorData);

    occupied.forEach((isOcc, i) => {
      if (isOcc) {
        // Seat just got occupied (wasn't before)
        if (occupiedSince.current[i] === null) {
          occupiedSince.current[i] = now;
          emptyAt.current[i] = null;
          inactivityFired.current[i] = false;
        }
      } else {
        // Seat is empty — was it occupied before?
        if (occupiedSince.current[i] !== null) {
          // Calculate and settle the fare
          const duration = now - occupiedSince.current[i];
          const fare = calcFare(duration);
          setSettledFares(prev => {
            const next = [...prev];
            next[i] += fare;
            return next;
          });
          occupiedSince.current[i] = null;
          emptyAt.current[i] = now;
          inactivityFired.current[i] = false;
        }
      }
    });
  }, [sensorData, getOccupied]);

  // Tick: update active fare amounts + inactivity countdown
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const occupied = getOccupied(sensorRef.current);

      // Update active fares (how much is accruing right now)
      setActiveFareMs(() =>
        Array.from({ length: numSeats }, (_, i) => {
          if (occupiedSince.current[i] !== null) {
            return now - occupiedSince.current[i];
          }
          return 0;
        })
      );

      // Update inactivity countdowns and fire callbacks
      setEmptyMsLeft(() =>
        Array.from({ length: numSeats }, (_, i) => {
          if (!occupied[i] && emptyAt.current[i] !== null && !inactivityFired.current[i]) {
            const elapsed = now - emptyAt.current[i];
            const left = INACTIVITY_TIMEOUT_MS - elapsed;
            if (left <= 0) {
              inactivityFired.current[i] = true;
              // Get the settled fare for this seat for the callback
              const fare = settledFares[i]; // might be stale but close enough
              if (onInactivityFare) onInactivityFare(i, fare);
              emptyAt.current[i] = null;
              return null;
            }
            return Math.ceil(left / 1000); // seconds remaining
          }
          return null;
        })
      );
    }, 500); // Update every 500ms for smooth ticking

    return () => clearInterval(interval);
  }, [numSeats, getOccupied, onInactivityFare, settledFares]);

  // Compute active fares in ₹
  const activeFareRs = activeFareMs.map(ms => calcFare(ms));

  // Total revenue (settled only; active is in-flight)
  const totalRevenue = settledFares.reduce((a, b) => a + b, 0);

  // Combined display fare per seat
  const displayFare = settledFares.map((s, i) => parseFloat((s + activeFareRs[i]).toFixed(2)));

  return {
    settledFares,       // ₹ — already settled
    activeFareRs,       // ₹ — currently accruing (live ticking)
    activeFareMs,       // ms — raw duration for display
    displayFare,        // settledFares + activeFare combined
    totalRevenue,       // sum of all settled fares
    emptyMsLeft,        // seconds left before inactivity fires (or null)
    RATE_PER_MINUTE,
  };
}
