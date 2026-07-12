import type { RouteRecord } from "@/types/route";

/**
 * Placeholder operational data for the Kampala–West Nile corridor.
 * Swap for a `route.repository.ts` + MongoDB read once the Data Layer
 * phase lands — the shape (`RouteRecord`) is designed to map 1:1 onto
 * the eventual `Route` + `Schedule` Mongoose models.
 */
export const routes: RouteRecord[] = [
  {
    slug: "kampala-arua",
    from: "Kampala",
    to: "Arua",
    fromTerminal: "Bombo Road Terminal",
    toTerminal: "Oli River Terminal",
    distanceKm: 505,
    durationLabel: "7–8 hrs",
    durationMinutes: 450,
    classicFareUGX: 55000,
    premiumFareUGX: 72000,
    departuresPerDay: 6,
    onTimePerformance: 91,
    rating: 4.6,
    summary:
      "Our flagship route and the backbone of the West Nile corridor — six daily departures connecting the capital to Arua City.",
    heroNote: "The route most families rely on every week.",
    stops: [
      { id: "kla", name: "Kampala", offsetMinutes: 0, kind: "origin" },
      { id: "bwy", name: "Bweyale", offsetMinutes: 180, kind: "waypoint" },
      {
        id: "karuma",
        name: "Karuma Bridge",
        offsetMinutes: 225,
        kind: "risk",
        riskNote: "Sharp bends and a shared single-lane bridge crossing.",
      },
      {
        id: "purongo",
        name: "Purongo",
        offsetMinutes: 270,
        kind: "risk",
        riskNote: "Blind rises through the park boundary — overtaking reports logged here.",
      },
      {
        id: "pakwach",
        name: "Pakwach",
        offsetMinutes: 315,
        kind: "risk",
        riskNote: "Nile bridge crossing with frequent heavy-truck congestion.",
      },
      { id: "arua", name: "Arua City", offsetMinutes: 450, kind: "destination" },
    ],
    departures: [
      { id: "kla-arua-0600", time: "06:00", busClass: "Premium", busPlate: "UBH 214X", totalSeats: 60, availableSeats: 37 },
      { id: "kla-arua-0800", time: "08:00", busClass: "Classic", busPlate: "UBG 552K", totalSeats: 60, availableSeats: 21 },
      { id: "kla-arua-1030", time: "10:30", busClass: "Classic", busPlate: "UBH 087M", totalSeats: 60, availableSeats: 3 },
      { id: "kla-arua-1400", time: "14:00", busClass: "Premium", busPlate: "UBJ 761T", totalSeats: 60, availableSeats: 45 },
      { id: "kla-arua-1800", time: "18:00", busClass: "Classic", busPlate: "UBH 330P", totalSeats: 60, availableSeats: 0 },
      { id: "kla-arua-2200", time: "22:00", busClass: "Classic", busPlate: "UBG 981D", totalSeats: 60, availableSeats: 26 },
    ],
    safetyNotes: [
      "The Karuma–Purongo–Pakwach stretch is monitored under our high-risk corridor programme after a rise in reckless-driving reports.",
      "Every Premium departure on this route now runs with a co-driver on the Karuma–Pakwach leg.",
      "GPS trip data on this corridor is reviewed daily; two drivers were retrained after passenger reports this quarter.",
    ],
    faqs: [
      {
        question: "Where exactly do I board in Kampala?",
        answer:
          "All Arua departures leave from our Bombo Road terminal. Arrive at least 30 minutes before departure — boarding closes 10 minutes prior.",
      },
      {
        question: "Can I choose Premium seating for extra legroom?",
        answer:
          "Yes. Premium coaches run three times daily on this route with 2+1 seating, USB charging, and a dedicated co-driver on the flagged corridor segment.",
      },
      {
        question: "What if I need to report something during the trip?",
        answer:
          "Tap \u201cReport a safety concern\u201d from your digital ticket at any point in the journey. Your GPS location and trip ID are attached automatically.",
      },
    ],
  },
  {
    slug: "kampala-koboko",
    from: "Kampala",
    to: "Koboko",
    fromTerminal: "Bombo Road Terminal",
    toTerminal: "Koboko Stage",
    distanceKm: 537,
    durationLabel: "9 hrs",
    durationMinutes: 540,
    classicFareUGX: 65000,
    premiumFareUGX: 85000,
    departuresPerDay: 2,
    onTimePerformance: 88,
    rating: 4.4,
    crossBorder: true,
    summary:
      "An extension of the Arua trunk route continuing north to Koboko, close to the South Sudan border crossing.",
    heroNote: "Popular with cross-border traders and returning students.",
    stops: [
      { id: "kla", name: "Kampala", offsetMinutes: 0, kind: "origin" },
      { id: "bwy", name: "Bweyale", offsetMinutes: 180, kind: "waypoint" },
      {
        id: "karuma",
        name: "Karuma Bridge",
        offsetMinutes: 225,
        kind: "risk",
        riskNote: "Sharp bends and a shared single-lane bridge crossing.",
      },
      {
        id: "purongo",
        name: "Purongo",
        offsetMinutes: 270,
        kind: "risk",
        riskNote: "Blind rises through the park boundary — overtaking reports logged here.",
      },
      {
        id: "pakwach",
        name: "Pakwach",
        offsetMinutes: 315,
        kind: "risk",
        riskNote: "Nile bridge crossing with frequent heavy-truck congestion.",
      },
      { id: "arua", name: "Arua City", offsetMinutes: 450, kind: "waypoint" },
      { id: "koboko", name: "Koboko", offsetMinutes: 540, kind: "destination" },
    ],
    departures: [
      { id: "kla-koboko-0700", time: "07:00", busClass: "Classic", busPlate: "UBJ 402L", totalSeats: 60, availableSeats: 14 },
      { id: "kla-koboko-1930", time: "19:30", busClass: "Premium", busPlate: "UBK 118N", totalSeats: 60, availableSeats: 34 },
    ],
    safetyNotes: [
      "Shares the flagged Karuma–Pakwach segment with the Arua trunk route — the same monitoring protocol applies.",
      "Border-adjacent evening departure runs with an additional conductor for the Arua–Koboko leg.",
    ],
    faqs: [
      {
        question: "Does this bus continue to the South Sudan border?",
        answer:
          "The coach terminates at Koboko Stage. Onward travel to the Oraba border post is by local connection, roughly 15 minutes further.",
      },
      {
        question: "Is the night departure safe for solo travellers?",
        answer:
          "The 19:30 Premium departure carries an additional conductor and is tracked live end to end. You can follow your bus from your ticket page.",
      },
      {
        question: "What documents do I need for cross-border connections?",
        answer:
          "A valid national ID or passport. Nile Star does not process border formalities — please confirm requirements with immigration in advance.",
      },
    ],
  },
  {
    slug: "kampala-yumbe",
    from: "Kampala",
    to: "Yumbe",
    fromTerminal: "Bombo Road Terminal",
    toTerminal: "Yumbe Taxi Park",
    distanceKm: 526,
    durationLabel: "9–10 hrs",
    durationMinutes: 570,
    classicFareUGX: 65000,
    premiumFareUGX: 85000,
    departuresPerDay: 2,
    onTimePerformance: 86,
    rating: 4.3,
    summary:
      "Serving Yumbe district and the refugee-settlement corridor west of Arua, with two dependable daily departures.",
    heroNote: "A lifeline route for humanitarian and NGO staff commuting west.",
    stops: [
      { id: "kla", name: "Kampala", offsetMinutes: 0, kind: "origin" },
      { id: "bwy", name: "Bweyale", offsetMinutes: 180, kind: "waypoint" },
      {
        id: "karuma",
        name: "Karuma Bridge",
        offsetMinutes: 225,
        kind: "risk",
        riskNote: "Sharp bends and a shared single-lane bridge crossing.",
      },
      {
        id: "purongo",
        name: "Purongo",
        offsetMinutes: 270,
        kind: "risk",
        riskNote: "Blind rises through the park boundary — overtaking reports logged here.",
      },
      {
        id: "pakwach",
        name: "Pakwach",
        offsetMinutes: 315,
        kind: "risk",
        riskNote: "Nile bridge crossing with frequent heavy-truck congestion.",
      },
      { id: "arua", name: "Arua City", offsetMinutes: 450, kind: "waypoint" },
      { id: "yumbe", name: "Yumbe", offsetMinutes: 570, kind: "destination" },
    ],
    departures: [
      { id: "kla-yumbe-0730", time: "07:30", busClass: "Classic", busPlate: "UBJ 640R", totalSeats: 60, availableSeats: 19 },
      { id: "kla-yumbe-2000", time: "20:00", busClass: "Classic", busPlate: "UBH 275W", totalSeats: 60, availableSeats: 8 },
    ],
    safetyNotes: [
      "Shares the flagged Karuma–Pakwach segment with the Arua trunk route — the same monitoring protocol applies.",
      "Drivers on this route rotate every 5 hours on the return leg to reduce fatigue-related risk.",
    ],
    faqs: [
      {
        question: "Is luggage space guaranteed for NGO equipment?",
        answer:
          "Standard luggage allowance is 20kg. For bulk or equipment transport, contact our Kampala office ahead of travel to reserve hold space.",
      },
      {
        question: "How far is Yumbe Taxi Park from the town centre?",
        answer: "It sits in the centre of Yumbe town, a short walk from most guesthouses and NGO compounds.",
      },
      {
        question: "Can I reschedule if my departure changes?",
        answer:
          "Yes, tickets can be moved to another departure on the same route up to 3 hours before travel from your booking page.",
      },
    ],
  },
  {
    slug: "kampala-paidha",
    from: "Kampala",
    to: "Paidha",
    fromTerminal: "Bombo Road Terminal",
    toTerminal: "Paidha Main Stage",
    distanceKm: 498,
    durationLabel: "8–9 hrs",
    durationMinutes: 510,
    classicFareUGX: 60000,
    premiumFareUGX: 78000,
    departuresPerDay: 2,
    onTimePerformance: 89,
    rating: 4.5,
    summary:
      "Runs via Nebbi to Paidha in Zombo district, close to the Democratic Republic of Congo border.",
    heroNote: "The scenic western branch, skirting the Albertine escarpment.",
    stops: [
      { id: "kla", name: "Kampala", offsetMinutes: 0, kind: "origin" },
      { id: "bwy", name: "Bweyale", offsetMinutes: 180, kind: "waypoint" },
      {
        id: "karuma",
        name: "Karuma Bridge",
        offsetMinutes: 225,
        kind: "risk",
        riskNote: "Sharp bends and a shared single-lane bridge crossing.",
      },
      {
        id: "pakwach",
        name: "Pakwach",
        offsetMinutes: 300,
        kind: "risk",
        riskNote: "Nile bridge crossing with frequent heavy-truck congestion.",
      },
      { id: "nebbi", name: "Nebbi", offsetMinutes: 390, kind: "waypoint" },
      { id: "paidha", name: "Paidha", offsetMinutes: 510, kind: "destination" },
    ],
    departures: [
      { id: "kla-paidha-0800", time: "08:00", busClass: "Classic", busPlate: "UBG 803Y", totalSeats: 60, availableSeats: 24 },
      { id: "kla-paidha-1900", time: "19:00", busClass: "Premium", busPlate: "UBK 054Z", totalSeats: 60, availableSeats: 39 },
    ],
    safetyNotes: [
      "Shares the flagged Karuma–Pakwach segment with the Arua trunk route — the same monitoring protocol applies.",
      "The Nebbi–Paidha escarpment leg has a 60km/h speed cap enforced via telematics.",
    ],
    faqs: [
      {
        question: "Does the bus pass through Nebbi town?",
        answer: "Yes — Nebbi is a scheduled stop with a short break for passengers roughly 6.5 hours into the journey.",
      },
      {
        question: "Is this route affected by seasonal rains?",
        answer:
          "The escarpment section can slow travel times in April–May and October–November. Check your ticket page for live delay notices.",
      },
      {
        question: "Can I track the bus once it leaves Nebbi?",
        answer: "Yes, live tracking covers the full route and is available from your ticket once the trip has started.",
      },
    ],
  },
];

export function getAllRoutes(): RouteRecord[] {
  return routes;
}

export function getRouteBySlug(slug: string): RouteRecord | undefined {
  return routes.find((route) => route.slug === slug);
}

export function getRelatedRoutes(slug: string, limit = 3): RouteRecord[] {
  return routes.filter((route) => route.slug !== slug).slice(0, limit);
}

export function getCorridorStats() {
  const totalDepartures = routes.reduce((sum, r) => sum + r.departuresPerDay, 0);
  const avgOnTime = Math.round(
    routes.reduce((sum, r) => sum + r.onTimePerformance, 0) / routes.length,
  );
  const avgRating = (
    routes.reduce((sum, r) => sum + r.rating, 0) / routes.length
  ).toFixed(1);
  const destinations = new Set(routes.map((r) => r.to)).size;
  return { totalDepartures, avgOnTime, avgRating, destinations };
}

export function formatUGX(amount: number): string {
  return `UGX ${amount.toLocaleString("en-UG")}`;
}

export function minutesToLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
