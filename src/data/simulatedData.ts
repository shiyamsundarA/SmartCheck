import type {
  Intersection,
  Ambulance,
  TrafficSignal,
  SustainabilityMetric,
  TrendDataPoint,
  HeatmapPoint,
} from '../types';

// Thoothukudi city intersections
export const INTERSECTIONS: Intersection[] = [
  {
    id: 'INT-001', name: 'Bus Stand Junction', location: 'Thoothukudi Bus Stand',
    coordinates: { lat: 8.7642, lng: 78.1348 },
    vehicleCount: 342, density: 'High', congestionScore: 78, waitTime: 90,
    carbonRisk: 'High', activeSignal: 'red', lastUpdated: new Date(),
  },
  {
    id: 'INT-002', name: 'VOC Port Road Junction', location: 'VOC Port, Thoothukudi',
    coordinates: { lat: 8.7800, lng: 78.1500 },
    vehicleCount: 210, density: 'Medium', congestionScore: 54, waitTime: 55,
    carbonRisk: 'Moderate', activeSignal: 'green', lastUpdated: new Date(),
  },
  {
    id: 'INT-003', name: 'Millerpuram Junction', location: 'Millerpuram, Thoothukudi',
    coordinates: { lat: 8.7900, lng: 78.1400 },
    vehicleCount: 489, density: 'Critical', congestionScore: 94, waitTime: 140,
    carbonRisk: 'Severe', activeSignal: 'red', lastUpdated: new Date(),
  },
  {
    id: 'INT-004', name: 'Caldwell Colony Signal', location: 'Caldwell Colony, Thoothukudi',
    coordinates: { lat: 8.7500, lng: 78.1200 },
    vehicleCount: 156, density: 'Low', congestionScore: 28, waitTime: 25,
    carbonRisk: 'Low', activeSignal: 'green', lastUpdated: new Date(),
  },
  {
    id: 'INT-005', name: 'Korampallam Junction', location: 'Korampallam, Thoothukudi',
    coordinates: { lat: 8.8100, lng: 78.1300 },
    vehicleCount: 376, density: 'High', congestionScore: 82, waitTime: 110,
    carbonRisk: 'High', activeSignal: 'yellow', lastUpdated: new Date(),
  },
  {
    id: 'INT-006', name: 'SIPCOT Road Junction', location: 'SIPCOT, Thoothukudi',
    coordinates: { lat: 8.7300, lng: 78.1600 },
    vehicleCount: 198, density: 'Medium', congestionScore: 47, waitTime: 48,
    carbonRisk: 'Moderate', activeSignal: 'green', lastUpdated: new Date(),
  },
  {
    id: 'INT-007', name: 'Mattayiruppu Signal', location: 'Mattayiruppu, Thoothukudi',
    coordinates: { lat: 8.7700, lng: 78.1100 },
    vehicleCount: 280, density: 'High', congestionScore: 71, waitTime: 80,
    carbonRisk: 'High', activeSignal: 'red', lastUpdated: new Date(),
  },
  {
    id: 'INT-008', name: 'Beach Road Junction', location: 'Seashore, Thoothukudi',
    coordinates: { lat: 8.8000, lng: 78.1620 },
    vehicleCount: 134, density: 'Low', congestionScore: 22, waitTime: 18,
    carbonRisk: 'Low', activeSignal: 'green', lastUpdated: new Date(),
  },
  {
    id: 'INT-009', name: 'Railway Station Road', location: 'Thoothukudi Railway Station',
    coordinates: { lat: 8.7600, lng: 78.1440 },
    vehicleCount: 321, density: 'High', congestionScore: 76, waitTime: 95,
    carbonRisk: 'High', activeSignal: 'red', lastUpdated: new Date(),
  },
  {
    id: 'INT-010', name: 'Gandhi Nagar Junction', location: 'Gandhi Nagar, Thoothukudi',
    coordinates: { lat: 8.7850, lng: 78.1250 },
    vehicleCount: 245, density: 'Medium', congestionScore: 61, waitTime: 65,
    carbonRisk: 'Moderate', activeSignal: 'yellow', lastUpdated: new Date(),
  },
  {
    id: 'INT-011', name: 'VOC Nagar Signal', location: 'VOC Nagar, Thoothukudi',
    coordinates: { lat: 8.7450, lng: 78.1550 },
    vehicleCount: 187, density: 'Medium', congestionScore: 43, waitTime: 40,
    carbonRisk: 'Moderate', activeSignal: 'green', lastUpdated: new Date(),
  },
  {
    id: 'INT-012', name: 'Nazareth Road Junction', location: 'Nazareth, Thoothukudi',
    coordinates: { lat: 8.6800, lng: 78.1700 },
    vehicleCount: 412, density: 'Critical', congestionScore: 89, waitTime: 125,
    carbonRisk: 'Severe', activeSignal: 'red', lastUpdated: new Date(),
  },
];

// Thoothukudi ambulance routes
export const AMBULANCE_ROUTES: { start: { lat: number; lng: number }; end: { lat: number; lng: number } }[] = [
  {
    start: { lat: 8.7642, lng: 78.1348 },
    end: { lat: 8.7900, lng: 78.1400 },  // Millerpuram
  },
  {
    start: { lat: 8.7700, lng: 78.1100 },
    end: { lat: 8.7500, lng: 78.1550 },  // VOC Nagar
  },
  {
    start: { lat: 8.6800, lng: 78.1700 },
    end: { lat: 8.8100, lng: 78.1300 },  // Korampallam
  },
];

export const INITIAL_AMBULANCES: Ambulance[] = [
  {
    id: 'AMB-001', callSign: 'Tamil Nadu 108 — Alpha',
    currentLocation: { lat: 8.7642, lng: 78.1348 },
    currentAddress: 'Bus Stand Junction, Thoothukudi',
    destination: { lat: 8.7900, lng: 78.1400 },
    destinationAddress: 'Government Hospital, Millerpuram',
    estimatedArrivalTime: 420, speed: 55, status: 'En Route',
    greenCorridorActive: true, priority: 'P1',
    routePoints: [
      { lat: 8.7642, lng: 78.1348 },
      { lat: 8.7720, lng: 78.1360 },
      { lat: 8.7820, lng: 78.1380 },
      { lat: 8.7900, lng: 78.1400 },
    ],
    distanceRemaining: 3.1,
  },
  {
    id: 'AMB-002', callSign: 'Tamil Nadu 108 — Bravo',
    currentLocation: { lat: 8.7700, lng: 78.1100 },
    currentAddress: 'Mattayiruppu Signal, Thoothukudi',
    destination: { lat: 8.7450, lng: 78.1550 },
    destinationAddress: 'VOC Nagar Primary Health Centre',
    estimatedArrivalTime: 780, speed: 40, status: 'En Route',
    greenCorridorActive: false, priority: 'P2',
    routePoints: [
      { lat: 8.7700, lng: 78.1100 },
      { lat: 8.7620, lng: 78.1250 },
      { lat: 8.7530, lng: 78.1400 },
      { lat: 8.7450, lng: 78.1550 },
    ],
    distanceRemaining: 6.4,
  },
  {
    id: 'AMB-003', callSign: 'Tamil Nadu 108 — Charlie',
    currentLocation: { lat: 8.6800, lng: 78.1700 },
    currentAddress: 'Nazareth Road Junction, Thoothukudi',
    destination: { lat: 8.8100, lng: 78.1300 },
    destinationAddress: 'Korampallam District Hospital',
    estimatedArrivalTime: 1140, speed: 50, status: 'Active',
    greenCorridorActive: false, priority: 'P3',
    routePoints: [
      { lat: 8.6800, lng: 78.1700 },
      { lat: 8.7200, lng: 78.1600 },
      { lat: 8.7700, lng: 78.1450 },
      { lat: 8.8100, lng: 78.1300 },
    ],
    distanceRemaining: 14.8,
  },
];

export const INITIAL_SIGNALS: TrafficSignal[] = INTERSECTIONS.slice(0, 8).map((int, i) => ({
  id: `SIG-${String(i + 1).padStart(3, '0')}`,
  intersectionId: int.id,
  intersectionName: int.name,
  coordinates: int.coordinates,
  currentState: int.activeSignal,
  timer: Math.floor(Math.random() * 40) + 10,
  vehicleCount: int.vehicleCount,
  waitingTime: int.waitTime,
  mode: i === 0 ? 'emergency' : i % 3 === 0 ? 'manual' : 'ai',
  greenCorridorActive: i === 0,
  lastOptimized: new Date(),
}));

export const INITIAL_SUSTAINABILITY: SustainabilityMetric = {
  co2Reduction: 18.4,
  idleTimeReduction: 42,
  fuelSavings: 3240,
  efficiencyScore: 78,
  emissionsAvoided: 18400,
};

export function generateTrendData(period: 'daily' | 'weekly' | 'monthly'): TrendDataPoint[] {
  const labels = {
    daily: ['6AM', '8AM', '10AM', '12PM', '2PM', '4PM', '6PM', '8PM'],
    weekly: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    monthly: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  };

  return labels[period].map((label) => {
    const traditional = Math.floor(Math.random() * 60) + 60;
    const smart = Math.floor(traditional * (0.3 + Math.random() * 0.2));
    return {
      label,
      traditional,
      smart,
      co2Saved: +(traditional * 0.08 - smart * 0.08).toFixed(1),
      fuelSaved: Math.floor((traditional - smart) * 0.5),
    };
  });
}

export function generateHeatmapPoints(): HeatmapPoint[] {
  return INTERSECTIONS.map((int) => ({
    lat: int.coordinates.lat,
    lng: int.coordinates.lng,
    intensity: int.congestionScore / 100,
  }));
}

export const DENSITY_DELAYS = {
  Low:      { traditional: 45,  smart: 15 },
  Medium:   { traditional: 70,  smart: 25 },
  High:     { traditional: 120, smart: 45 },
  Critical: { traditional: 180, smart: 65 },
};

export const DENSITY_COLORS = {
  Low: '#22c55e',
  Medium: '#eab308',
  High: '#f97316',
  Critical: '#ef4444',
};

export const CARBON_RISK_COLORS = {
  Low: '#22c55e',
  Moderate: '#eab308',
  High: '#f97316',
  Severe: '#ef4444',
};

export const SDG_GOALS = [
  { number: 3, label: 'Good Health', color: '#4ade80', icon: '🏥' },
  { number: 11, label: 'Sustainable Cities', color: '#0ea5e9', icon: '🏙️' },
  { number: 13, label: 'Climate Action', color: '#22c55e', icon: '🌍' },
];
