// IBM Granite-style AI Engine (High-fidelity simulation)
// Responds contextually using live simulated traffic data
// Production hook: replace processQuery() with IBM Watsonx API call

import type { AIOutput, Intersection, Ambulance } from '../types';
import { getCongestionSeverity, makeGreenCorridorDecision } from '../utils/aiDecisionLogic';

export interface GraniteResponse {
  message: string;
  output: AIOutput;
  suggestions: string[];
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m > 0 ? `${m} min ${s} sec` : `${s} sec`;
}

function getMostCongestedIntersection(intersections: Intersection[]): Intersection {
  return intersections.reduce((prev, curr) =>
    curr.congestionScore > prev.congestionScore ? curr : prev
  );
}

function getActiveAmbulance(ambulances: Ambulance[]): Ambulance | null {
  return ambulances.find((a) => a.status === 'En Route') || null;
}

export async function processGraniteQuery(
  query: string,
  intersections: Intersection[],
  ambulances: Ambulance[]
): Promise<GraniteResponse> {
  // Simulate API latency
  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 600));

  const q = query.toLowerCase();
  const mostCongested = getMostCongestedIntersection(intersections);
  const activeAmb = getActiveAmbulance(ambulances);
  const avgCongestion = Math.round(
    intersections.reduce((sum, i) => sum + i.congestionScore, 0) / intersections.length
  );

  // IBM Granite AI output (structured JSON)
  let output: AIOutput;
  let message: string;
  let suggestions: string[];

  if (q.includes('congested') || q.includes('congestion') || q.includes('intersection')) {
    const critical = intersections.filter((i) => i.density === 'Critical');
    const high = intersections.filter((i) => i.density === 'High');

    output = {
      location: mostCongested.name,
      congestion_severity: getCongestionSeverity(mostCongested.congestionScore),
      traffic_density: mostCongested.density,
      ambulance_detected: !!activeAmb,
      estimated_arrival_time: activeAmb ? formatSeconds(activeAmb.estimatedArrivalTime) : 'N/A',
      lane_clearance_time: formatSeconds(mostCongested.vehicleCount / 0.8),
      carbon_risk_level: mostCongested.carbonRisk,
      recommended_action: `Deploy traffic control officers to ${mostCongested.name}. Activate adaptive signal timing. Divert northbound traffic.`,
      alternative_route: `Use ${intersections[3].name} as bypass — current congestion score: ${intersections[3].congestionScore}`,
      system_status: `Monitoring ${intersections.length} intersections. ${critical.length} critical, ${high.length} high-density zones detected.`,
    };

    message = `🔴 **Critical Analysis Complete**\n\nI've identified **${critical.length} critical** and **${high.length} high-density** choke points across the Thoothukudi traffic network.\n\n**Most congested:** ${mostCongested.name} — ${mostCongested.vehicleCount} vehicles, ${mostCongested.congestionScore}% congestion index.\n\n${critical.map((i) => `• **${i.name}** — ${i.vehicleCount} vehicles, waiting: ${i.waitTime}s`).join('\n')}\n\n**IBM Granite Recommendation:** Activate adaptive signal synchronization across VOC Port Road corridor and reroute via Beach Road.`;

    suggestions = [
      'Show emergency vehicle routes',
      'Predict traffic for next hour',
      'Recommend eco-friendly routes',
      'Activate green corridor for AMB-001',
    ];

  } else if (q.includes('emergency') || q.includes('ambulance') || q.includes('route')) {
    const amb = activeAmb || ambulances[0];
    const decision = makeGreenCorridorDecision(
      amb.currentLocation.lat, amb.currentLocation.lng,
      amb.destination.lat, amb.destination.lng,
      amb.speed, mostCongested.vehicleCount
    );

    output = {
      location: amb.currentAddress,
      congestion_severity: decision.activateGreenCorridor ? 'High' : 'Moderate',
      traffic_density: decision.activateGreenCorridor ? 'High' : 'Medium',
      ambulance_detected: true,
      estimated_arrival_time: formatSeconds(amb.estimatedArrivalTime),
      lane_clearance_time: formatSeconds(decision.tc),
      carbon_risk_level: 'Moderate',
      recommended_action: decision.activateGreenCorridor
        ? `🚨 GREEN CORRIDOR ACTIVATED — Clear path from ${amb.currentAddress} to ${amb.destinationAddress}. Synchronize signals along route.`
        : `Continue monitoring ${amb.callSign}. Standard priority routing active.`,
      alternative_route: `Express corridor via Beach Road — estimated 2.3 min faster`,
      system_status: `${ambulances.filter((a) => a.status === 'En Route').length} ambulances active. Green Corridors: ${ambulances.filter((a) => a.greenCorridorActive).length}`,
    };

    message = `🚑 **Emergency Vehicle Tracking Active**\n\n**${amb.callSign}** is currently en route.\n\n📍 **From:** ${amb.currentAddress}\n🏥 **To:** ${amb.destinationAddress}\n⏱️ **ETA:** ${formatSeconds(amb.estimatedArrivalTime)}\n🚀 **Speed:** ${amb.speed} km/h\n📏 **Distance:** ${amb.distanceRemaining} km\n\n**Decision:** ${decision.reason}\n\n${decision.activateGreenCorridor ? '✅ GREEN CORRIDOR ACTIVATED — All signals along route synchronized.' : '⚡ Adaptive routing engaged — monitoring for Green Corridor trigger.'}`;

    suggestions = [
      'Which intersections are congested?',
      'Activate emergency override for all signals',
      'Show CO₂ emission impact',
      'Predict traffic for next hour',
    ];

  } else if (q.includes('predict') || q.includes('next hour') || q.includes('forecast')) {
    const nextHourCongestion = Math.min(100, avgCongestion + Math.floor(Math.random() * 20));

    output = {
      location: 'City-wide — Thoothukudi Metropolitan Area',
      congestion_severity: getCongestionSeverity(nextHourCongestion),
      traffic_density: nextHourCongestion > 75 ? 'Critical' : nextHourCongestion > 50 ? 'High' : 'Medium',
      ambulance_detected: Math.random() > 0.5,
      estimated_arrival_time: 'Peak in 45 min',
      lane_clearance_time: 'Avg 85 sec across network',
      carbon_risk_level: nextHourCongestion > 70 ? 'High' : 'Moderate',
      recommended_action: 'Pre-emptively adjust signal timing on VOC Port Road, Bus Stand Junction, and SIPCOT Road. Activate ramp metering at Korampallam.',
      alternative_route: 'Route through Beach Road — 28% less congestion predicted',
      system_status: `ML Confidence: 87% — Based on historical patterns, live IoT feeds, and weather data.`,
    };

    message = `📊 **1-Hour Traffic Forecast — IBM Granite Predictive Model**\n\nBased on historical patterns + live IoT sensor data:\n\n🔴 **T+30 min:** Peak hour buildup — congestion expected to rise to **${nextHourCongestion}%**\n🟡 **T+45 min:** Maximum congestion window at Bus Stand Junction and Millerpuram\n🟢 **T+60 min:** Gradual dispersal expected if signals are optimized\n\n**High-risk zones:**\n• Millerpuram Junction — Critical (94% → projected 97%)\n• Nazareth Road — Critical (89% → projected 93%)\n• Korampallam — High (82% → stable with AI optimization)\n\n**Confidence:** 87% | **Model:** IBM Granite-Traffic v2.1`;

    suggestions = [
      'Which intersections are congested?',
      'Recommend eco-friendly routes',
      'Show emergency vehicle routes',
      'Activate city-wide signal optimization',
    ];

  } else if (q.includes('eco') || q.includes('emission') || q.includes('carbon') || q.includes('sustainable') || q.includes('environment')) {
    output = {
      location: 'Chennai Metropolitan Area — Sustainability Analytics',
      congestion_severity: 'Moderate',
      traffic_density: 'Medium',
      ambulance_detected: false,
      estimated_arrival_time: 'N/A',
      lane_clearance_time: 'N/A',
      carbon_risk_level: 'Moderate',
      recommended_action: 'Activate Eco-Routing mode: reduce idle time by 42%. Recommend EV-priority lanes on VOC Port Road and Beach Road corridors.',
      alternative_route: `ECO-ROUTE: Beach Road → VOC Port Road → SIPCOT (CO₂ savings: 6.8 kg/trip)`,
      system_status: 'Sustainability Mode Active — CO₂ reduction: 18.4 tonnes today. SDG 13 progress: On track.',
    };

    message = `🌍 **Eco-Routing & Sustainability Report**\n\n**Today's Environmental Impact:**\n\n♻️ **CO₂ Reduced:** 18.4 tonnes (vs. unoptimized baseline)\n⛽ **Fuel Saved:** 3,240 litres\n⏱️ **Idle Time Reduced:** 42%\n📈 **Traffic Efficiency Score:** 78/100\n\n**Eco-Friendly Routes:**\n• 🟢 Beach Road via VOC Port — least emissions\n• 🟢 SIPCOT bypass — 31% less CO₂\n• 🟡 Bus Stand Road (peak hours) — moderate emissions\n\n**Supporting SDG Progress:**\n• 🏙️ SDG 11: Smart City integration active\n• 🌍 SDG 13: 18.4T CO₂ avoided today\n• 🏥 SDG 3: Emergency response time improved by 34%`;

    suggestions = [
      'Which intersections are congested?',
      'Show emergency vehicle routes',
      'Predict traffic for next hour',
      'Show weekly sustainability trends',
    ];

  } else {
    // General system status
    output = {
      location: 'Thoothukudi Smart Traffic Grid',
      congestion_severity: getCongestionSeverity(avgCongestion),
      traffic_density: avgCongestion > 70 ? 'High' : avgCongestion > 40 ? 'Medium' : 'Low',
      ambulance_detected: !!activeAmb,
      estimated_arrival_time: activeAmb ? formatSeconds(activeAmb.estimatedArrivalTime) : 'N/A',
      lane_clearance_time: formatSeconds(mostCongested.vehicleCount / 0.8),
      carbon_risk_level: avgCongestion > 70 ? 'High' : 'Moderate',
      recommended_action: 'Maintain adaptive signal optimization. Monitor Millerpuram and Nazareth zones. Activate pre-emptive signal sync on VOC Port Road corridor.',
      alternative_route: 'Beach Road recommended for north-south transit',
      system_status: `All ${intersections.length} intersections online. Network health: 94%. AI optimization active.`,
    };

    message = `🤖 **IBM Granite AI — Smart Traffic System Status**\n\nHello! I'm your AI Traffic Management Assistant powered by IBM Granite.\n\n**Current System Overview:**\n• 📍 Monitoring **${intersections.length} intersections** across Thoothukudi\n• 🚦 Average congestion: **${avgCongestion}%**\n• 🚑 Active ambulances: **${ambulances.filter((a) => a.status !== 'Standby').length}**\n• 🌡️ Network health: **94%**\n\nYou can ask me about:\n• Congestion analysis & choke points\n• Emergency vehicle tracking\n• Traffic predictions\n• Eco-friendly routing\n• Signal optimization`;

    suggestions = [
      'Which intersections are congested?',
      'Show emergency vehicle routes',
      'Predict traffic for next hour',
      'Recommend eco-friendly routes',
    ];
  }

  return { message, output, suggestions };
}
