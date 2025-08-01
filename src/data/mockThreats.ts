export interface ThreatEvent {
  id: string;
  latitude: number;
  longitude: number;
  type: 'Protest' | 'Fire' | 'Accident' | 'Natural Disaster' | 'Security Alert' | 'Cyber Attack';
  score: number;
  timestamp: string;
  summary: string;
  image_url: string;
  location: string;
}

export const mockThreats: ThreatEvent[] = [
  {
    id: "event001",
    latitude: 37.7749,
    longitude: -122.4194,
    type: "Protest",
    score: 8.5,
    timestamp: "2025-08-01T14:25:00Z",
    summary: "Large protest forming near Market St, San Francisco. Estimated 500+ participants.",
    image_url: "/placeholder.svg",
    location: "San Francisco, CA"
  },
  {
    id: "event002", 
    latitude: 40.7128,
    longitude: -74.0060,
    type: "Security Alert",
    score: 9.2,
    timestamp: "2025-08-01T13:45:00Z",
    summary: "Suspicious package reported at Times Square subway station. Area being evacuated.",
    image_url: "/placeholder.svg",
    location: "New York, NY"
  },
  {
    id: "event003",
    latitude: 34.0522,
    longitude: -118.2437,
    type: "Fire",
    score: 7.8,
    timestamp: "2025-08-01T12:30:00Z",
    summary: "Wildfire spreading rapidly in Hollywood Hills. 50 acres burned, evacuation orders issued.",
    image_url: "/placeholder.svg",
    location: "Los Angeles, CA"
  },
  {
    id: "event004",
    latitude: 51.5074,
    longitude: -0.1278,
    type: "Accident",
    score: 6.5,
    timestamp: "2025-08-01T11:15:00Z",
    summary: "Multi-vehicle collision on London Bridge blocking traffic. 3 casualties reported.",
    image_url: "/placeholder.svg",
    location: "London, UK"
  },
  {
    id: "event005",
    latitude: 35.6762,
    longitude: 139.6503,
    type: "Natural Disaster",
    score: 9.8,
    timestamp: "2025-08-01T10:00:00Z",
    summary: "6.2 magnitude earthquake detected. Tsunami warning issued for coastal areas.",
    image_url: "/placeholder.svg",
    location: "Tokyo, Japan"
  },
  {
    id: "event006",
    latitude: 48.8566,
    longitude: 2.3522,
    type: "Cyber Attack",
    score: 8.1,
    timestamp: "2025-08-01T09:30:00Z",
    summary: "Major DDoS attack targeting financial institutions. Several banks affected.",
    image_url: "/placeholder.svg",
    location: "Paris, France"
  },
  {
    id: "event007",
    latitude: -33.8688,
    longitude: 151.2093,
    type: "Fire",
    score: 7.2,
    timestamp: "2025-08-01T08:45:00Z",
    summary: "Building fire in Sydney CBD. Fire department responding, residents evacuating.",
    image_url: "/placeholder.svg",
    location: "Sydney, Australia"
  },
  {
    id: "event008",
    latitude: 55.7558,
    longitude: 37.6176,
    type: "Protest",
    score: 6.8,
    timestamp: "2025-08-01T07:20:00Z",
    summary: "Anti-government demonstration in Red Square. Police monitoring situation.",
    image_url: "/placeholder.svg",
    location: "Moscow, Russia"
  }
];

export const getThreatColor = (score: number) => {
  if (score >= 8) return 'hsl(var(--destructive))'; // Red
  if (score >= 6) return 'hsl(var(--warning))'; // Yellow/Orange
  return 'hsl(var(--success))'; // Green
};

export const getThreatSeverity = (score: number) => {
  if (score >= 8) return 'High';
  if (score >= 6) return 'Medium';
  return 'Low';
};