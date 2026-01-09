export interface AqiData {
  aqi: number
  category: "Good" | "Moderate" | "Poor" | "Very Poor"
  pm25: number
  pm10: number
  trend: "increasing" | "decreasing" | "stable"
  advisory: string
}

export interface PollutionZone {
  center: { lat: number; lng: number }
  radius: number
  level: "good" | "moderate" | "poor" | "very-poor"
  aqi: number
}

// Generate pollution zones around a center point
export function getPollutionZones(center: { lat: number; lng: number }): PollutionZone[] {
  const zones: PollutionZone[] = [
    // Good zones (green)
    {
      center: { lat: center.lat + 0.008, lng: center.lng - 0.008 },
      radius: 400,
      level: "good",
      aqi: 35,
    },
    {
      center: { lat: center.lat - 0.006, lng: center.lng + 0.01 },
      radius: 350,
      level: "good",
      aqi: 42,
    },
    // Moderate zones (yellow)
    {
      center: { lat: center.lat + 0.012, lng: center.lng + 0.006 },
      radius: 450,
      level: "moderate",
      aqi: 75,
    },
    {
      center: { lat: center.lat - 0.01, lng: center.lng - 0.005 },
      radius: 380,
      level: "moderate",
      aqi: 88,
    },
    // Poor zones (orange)
    {
      center: { lat: center.lat + 0.005, lng: center.lng + 0.015 },
      radius: 300,
      level: "poor",
      aqi: 125,
    },
    {
      center: { lat: center.lat - 0.015, lng: center.lng + 0.003 },
      radius: 350,
      level: "poor",
      aqi: 138,
    },
    // Very Poor zones (red)
    {
      center: { lat: center.lat + 0.018, lng: center.lng - 0.003 },
      radius: 280,
      level: "very-poor",
      aqi: 175,
    },
    {
      center: { lat: center.lat - 0.003, lng: center.lng - 0.018 },
      radius: 320,
      level: "very-poor",
      aqi: 195,
    },
  ]

  return zones
}

// Calculate distance between two points in meters
function getDistance(point1: { lat: number; lng: number }, point2: { lat: number; lng: number }): number {
  const R = 6371000 // Earth's radius in meters
  const dLat = ((point2.lat - point1.lat) * Math.PI) / 180
  const dLng = ((point2.lng - point1.lng) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((point1.lat * Math.PI) / 180) *
      Math.cos((point2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Get AQI data based on user location
export function getAqiData(userLocation: { lat: number; lng: number }, zones: PollutionZone[]): AqiData {
  // Find which zone the user is in
  let closestZone: PollutionZone | null = null
  let minDistance = Number.POSITIVE_INFINITY

  for (const zone of zones) {
    const distance = getDistance(userLocation, zone.center)
    if (distance < zone.radius && distance < minDistance) {
      closestZone = zone
      minDistance = distance
    }
  }

  // Default values if not in any zone
  let aqi = 45
  let category: AqiData["category"] = "Good"

  if (closestZone) {
    aqi = closestZone.aqi
    if (aqi <= 50) category = "Good"
    else if (aqi <= 100) category = "Moderate"
    else if (aqi <= 150) category = "Poor"
    else category = "Very Poor"
  }

  // Calculate PM values (rough approximation)
  const pm25 = Math.round(aqi * 0.4 + Math.random() * 10)
  const pm10 = Math.round(aqi * 0.6 + Math.random() * 15)

  // Random trend
  const trends: AqiData["trend"][] = ["increasing", "decreasing", "stable"]
  const trend = trends[Math.floor(Math.random() * trends.length)]

  // Advisory based on category
  const advisories: Record<AqiData["category"], string> = {
    Good: "Air quality is satisfactory. Enjoy outdoor activities!",
    Moderate: "Air quality is acceptable. Sensitive individuals should limit prolonged outdoor exertion.",
    Poor: "Health effects possible for everyone. Reduce prolonged outdoor activities.",
    "Very Poor": "Health warning! Avoid outdoor activities and stay indoors if possible.",
  }

  return {
    aqi,
    category,
    pm25,
    pm10,
    trend,
    advisory: advisories[category],
  }
}
