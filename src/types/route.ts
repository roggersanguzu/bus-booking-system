export type StopKind = "origin" | "waypoint" | "risk" | "destination";

export interface RouteStop {
  id: string;
  name: string;
  /** Minutes from departure at the origin terminal. */
  offsetMinutes: number;
  kind: StopKind;
  /** Only present for kind === "risk" — shown in the corridor safety panel. */
  riskNote?: string;
}

export type BusClass = "Classic" | "Premium";

export interface Departure {
  id: string;
  time: string; // "HH:mm"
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
  onTimePerformance: number; // 0-100
  rating: number; // 0-5
  crossBorder?: boolean;
  summary: string;
  heroNote: string;
  stops: RouteStop[];
  departures: Departure[];
  safetyNotes: string[];
  faqs: RouteFaq[];
}
