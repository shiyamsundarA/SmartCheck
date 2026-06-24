// AI Decision Logic based on the specified formulas
// Ta = d / v  (Arrival Time)
// Tc = N / μ  (Lane Clearance Time)
// δ = buffer time constant
// IF Ta ≤ Tc + δ → Activate Green Corridor

import { haversineDistance } from './haversine';
import type { DecisionResult } from '../types';

const DELTA = 30; // buffer time in seconds
const AVERAGE_SERVICE_RATE = 0.8; // μ: vehicles cleared per second (clearance rate)

/**
 * Calculate estimated arrival time (seconds)
 * Ta = d / v
 * d = distance in meters, v = speed in m/s
 */
export function calculateArrivalTime(
  currentLat: number,
  currentLng: number,
  destLat: number,
  destLng: number,
  speedKmh: number
): number {
  const distanceKm = haversineDistance(currentLat, currentLng, destLat, destLng);
  const distanceM = distanceKm * 1000;
  const speedMs = speedKmh / 3.6;
  return distanceM / speedMs; // seconds
}

/**
 * Calculate lane clearance time (seconds)
 * Tc = N / μ
 * N = number of vehicles at intersection, μ = service rate
 */
export function calculateClearanceTime(vehicleCount: number): number {
  return vehicleCount / AVERAGE_SERVICE_RATE;
}

/**
 * Green Corridor Decision
 * IF Ta ≤ Tc + δ → Activate
 */
export function makeGreenCorridorDecision(
  currentLat: number,
  currentLng: number,
  destLat: number,
  destLng: number,
  speedKmh: number,
  vehicleCount: number
): DecisionResult {
  const ta = calculateArrivalTime(currentLat, currentLng, destLat, destLng, speedKmh);
  const tc = calculateClearanceTime(vehicleCount);
  const activateGreenCorridor = ta <= tc + DELTA;

  return {
    activateGreenCorridor,
    ta: Math.round(ta),
    tc: Math.round(tc),
    delta: DELTA,
    reason: activateGreenCorridor
      ? `Emergency arrival (${Math.round(ta)}s) within clearance window (${Math.round(tc + DELTA)}s). Green Corridor activated.`
      : `Arrival time (${Math.round(ta)}s) exceeds clearance window (${Math.round(tc + DELTA)}s). Adaptive optimization engaged.`,
  };
}

/**
 * Get congestion severity label from score
 */
export function getCongestionSeverity(score: number): string {
  if (score < 30) return 'Low';
  if (score < 60) return 'Moderate';
  if (score < 80) return 'High';
  return 'Critical';
}

/**
 * Estimate environmental impact
 */
export function estimateCarbonRisk(vehicleCount: number, waitTime: number): string {
  const emissionIndex = (vehicleCount * waitTime) / 1000;
  if (emissionIndex < 5) return 'Low';
  if (emissionIndex < 15) return 'Moderate';
  if (emissionIndex < 30) return 'High';
  return 'Severe';
}
