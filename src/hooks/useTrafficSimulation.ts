import { useState, useEffect, useCallback } from 'react';
import type { Intersection, DensityLevel, SignalState, CarbonRisk } from '../types';
import { INTERSECTIONS } from '../data/simulatedData';

function randomDelta(base: number, range: number): number {
  return Math.max(0, base + Math.floor((Math.random() - 0.5) * range));
}

function scoreToDensity(score: number): DensityLevel {
  if (score < 30) return 'Low';
  if (score < 60) return 'Medium';
  if (score < 80) return 'High';
  return 'Critical';
}

function scoreToCarbon(score: number): CarbonRisk {
  if (score < 30) return 'Low';
  if (score < 55) return 'Moderate';
  if (score < 80) return 'High';
  return 'Severe';
}

function scoreToSignal(score: number): SignalState {
  if (score < 40) return 'green';
  if (score < 65) return 'yellow';
  return 'red';
}

export function useTrafficSimulation(intervalMs = 5000) {
  const [intersections, setIntersections] = useState<Intersection[]>(INTERSECTIONS);
  const [totalVehicles, setTotalVehicles] = useState(0);
  const [activeIntersections] = useState(INTERSECTIONS.length);
  const [congestionIndex, setCongestionIndex] = useState(0);
  const [carbonScore, setCarbonScore] = useState(0);
  const [emergencyAlerts, setEmergencyAlerts] = useState(2);
  const [avgResponseTime, setAvgResponseTime] = useState(8.4);

  const tick = useCallback(() => {
    setIntersections((prev) =>
      prev.map((int) => {
        const newScore = Math.min(100, Math.max(0, randomDelta(int.congestionScore, 12)));
        const newVehicles = Math.max(20, randomDelta(int.vehicleCount, 40));
        const newWaitTime = Math.max(5, randomDelta(int.waitTime, 20));
        return {
          ...int,
          congestionScore: newScore,
          vehicleCount: newVehicles,
          waitTime: newWaitTime,
          density: scoreToDensity(newScore),
          carbonRisk: scoreToCarbon(newScore),
          activeSignal: scoreToSignal(newScore),
          lastUpdated: new Date(),
        };
      })
    );

    setEmergencyAlerts(Math.floor(Math.random() * 3) + 1);
    setAvgResponseTime(+(7.2 + Math.random() * 2.5).toFixed(1));
  }, []);

  useEffect(() => {
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [tick, intervalMs]);

  useEffect(() => {
    const total = intersections.reduce((sum, i) => sum + i.vehicleCount, 0);
    setTotalVehicles(total);
    const avgScore = Math.round(
      intersections.reduce((sum, i) => sum + i.congestionScore, 0) / intersections.length
    );
    setCongestionIndex(avgScore);
    setCarbonScore(Math.round(avgScore * 0.85));
  }, [intersections]);

  return {
    intersections,
    totalVehicles,
    activeIntersections,
    congestionIndex,
    carbonScore,
    emergencyAlerts,
    avgResponseTime,
  };
}
