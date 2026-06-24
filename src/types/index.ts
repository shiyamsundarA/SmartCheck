// Core Types for Smart Urban Traffic Management System

export type DensityLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type SignalState = 'red' | 'yellow' | 'green';
export type SignalMode = 'manual' | 'ai' | 'emergency';
export type CarbonRisk = 'Low' | 'Moderate' | 'High' | 'Severe';
export type AmbulanceStatus = 'Active' | 'En Route' | 'Standby';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Intersection {
  id: string;
  name: string;
  location: string;
  coordinates: Coordinates;
  vehicleCount: number;
  density: DensityLevel;
  congestionScore: number; // 0-100
  waitTime: number; // seconds
  carbonRisk: CarbonRisk;
  activeSignal: SignalState;
  lastUpdated: Date;
}

export interface Ambulance {
  id: string;
  callSign: string;
  currentLocation: Coordinates;
  currentAddress: string;
  destination: Coordinates;
  destinationAddress: string;
  estimatedArrivalTime: number; // seconds
  speed: number; // km/h
  status: AmbulanceStatus;
  greenCorridorActive: boolean;
  routePoints: Coordinates[];
  distanceRemaining: number; // km
  priority: 'P1' | 'P2' | 'P3';
}

export interface TrafficSignal {
  id: string;
  intersectionId: string;
  intersectionName: string;
  coordinates: Coordinates;
  currentState: SignalState;
  timer: number; // seconds remaining
  vehicleCount: number;
  waitingTime: number; // seconds
  mode: SignalMode;
  greenCorridorActive: boolean;
  lastOptimized: Date;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  aiOutput?: AIOutput;
  isTyping?: boolean;
}

export interface AIOutput {
  location: string;
  congestion_severity: string;
  traffic_density: string;
  ambulance_detected: boolean;
  estimated_arrival_time: string;
  lane_clearance_time: string;
  carbon_risk_level: string;
  recommended_action: string;
  alternative_route: string;
  system_status: string;
}

export interface SustainabilityMetric {
  co2Reduction: number; // tonnes
  idleTimeReduction: number; // %
  fuelSavings: number; // litres
  efficiencyScore: number; // 0-100
  emissionsAvoided: number; // kg
}

export interface TrendDataPoint {
  label: string;
  traditional: number;
  smart: number;
  co2Saved: number;
  fuelSaved: number;
}

export interface MetricCard {
  id: string;
  title: string;
  value: string | number;
  unit?: string;
  change: number; // % change
  trend: 'up' | 'down' | 'stable';
  icon: string;
  color: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'cyan';
}

export interface HeatmapPoint {
  lat: number;
  lng: number;
  intensity: number; // 0-1
}

export interface DecisionResult {
  activateGreenCorridor: boolean;
  ta: number;
  tc: number;
  delta: number;
  reason: string;
}
