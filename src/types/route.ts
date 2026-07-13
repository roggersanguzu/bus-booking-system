export type StopKind = "origin" | "waypoint" | "risk" | "destination";

export interface RouteStop {
  id: string;
  name: string;
  offsetMinutes: number;
  kind: StopKind;
  riskNote?: string;
}

export type BusClass = "Classic" | "Premium";

export interface Departure {
  id: string;
  time: string;
  busClass: BusClass;
  busPlate: string;
  totalSeats: number;
  availableSeats: number;
}

export interface RouteFaq {
  question: string;
  answer: string;
}

export interface RouteRecord {
  slug: string;
  from: string;
  to: string;
  fromTerminal: string;
  toTerminal: string;
  distanceKm: number;
  durationLabel: string;
  durationMinutes: number;
  classicFareUGX: number;
  premiumFareUGX: number;
  departuresPerDay: number;
  onTimePerformance: number;
  rating: number;
  crossBorder?: boolean;
  summary: string;
  heroNote: string;
  stops: RouteStop[];
  departures: Departure[];
  safetyNotes: string[];
  faqs: RouteFaq[];
}
