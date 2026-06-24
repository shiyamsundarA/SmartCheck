import { useState, useEffect, useCallback } from 'react';
import type { Ambulance } from '../types';
import { INITIAL_AMBULANCES } from '../data/simulatedData';
import { makeGreenCorridorDecision } from '../utils/aiDecisionLogic';
import { interpolatePosition } from '../utils/haversine';

export function useEmergencyVehicles(intervalMs = 3000) {
  const [ambulances, setAmbulances] = useState<Ambulance[]>(INITIAL_AMBULANCES);
  const [_progress, setProgress] = useState<number[]>(INITIAL_AMBULANCES.map(() => 0));

  const tick = useCallback(() => {
    setProgress((prev) => {
      const next = prev.map((p, i) => {
        const amb = INITIAL_AMBULANCES[i];
        if (amb.status === 'Standby') return p;
        return Math.min(1, p + 0.02 + Math.random() * 0.01);
      });

      setAmbulances((prevAmbs) =>
        prevAmbs.map((amb, i) => {
          if (amb.status === 'Standby') return amb;
          const fraction = next[i];
          const start = amb.routePoints[0];
          const end = amb.routePoints[amb.routePoints.length - 1];
          const pos = interpolatePosition(start, end, fraction);

          const remainingKm = (1 - fraction) * (amb.distanceRemaining / (fraction || 0.01));
          const etaSec = Math.max(0, (remainingKm * 1000) / (amb.speed / 3.6));

          const decision = makeGreenCorridorDecision(
            pos.lat, pos.lng,
            end.lat, end.lng,
            amb.speed,
            150 + Math.floor(Math.random() * 100)
          );

          return {
            ...amb,
            currentLocation: pos,
            estimatedArrivalTime: etaSec,
            distanceRemaining: +((1 - fraction) * amb.distanceRemaining * 10).toFixed(1),
            greenCorridorActive: decision.activateGreenCorridor,
            status: fraction >= 0.99 ? 'Standby' : amb.status,
            speed: Math.max(20, amb.speed + Math.floor((Math.random() - 0.5) * 10)),
          };
        })
      );

      return next;
    });
  }, []);

  useEffect(() => {
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [tick, intervalMs]);

  return { ambulances };
}
