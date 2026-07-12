import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

import { connectDatabase } from "../src/lib/mongodb";
import { routes } from "../src/lib/data/routes";
import { Station } from "../src/models/Station";
import { Bus } from "../src/models/Bus";
import { Route } from "../src/models/Route";
import { Schedule } from "../src/models/Schedule";
import { Seat } from "../src/models/Seat";
import { Company } from "../src/models/Company";
import { Settings } from "../src/models/Settings";
import { Role } from "../src/models/Role";

const stationCoordinates: Record<string, [number, number]> = {
  Kampala: [32.5825, 0.3476], Arua: [30.9111, 3.0303], "Arua City": [30.9111, 3.0303], Koboko: [30.9599, 3.4136], Yumbe: [31.2469, 3.4651], Paidha: [30.9855, 2.4167], Bweyale: [32.1359, 2.1784], "Karuma Bridge": [32.2392, 2.2417], Purongo: [31.8028, 2.7156], Pakwach: [31.4983, 2.4607], Nebbi: [31.0889, 2.4783],
};

function stationCode(name: string) { return name.replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase(); }

async function seed() {
  await connectDatabase();
  const stationIds = new Map<string, string>();
  const terminalByCity = new Map<string, string>();

  for (const route of routes) {
    terminalByCity.set(route.from, route.fromTerminal); terminalByCity.set(route.to, route.toTerminal);
    for (const stop of route.stops) {
      const city = stop.name === "Arua City" ? "Arua" : stop.name;
      const coordinates = stationCoordinates[stop.name] || stationCoordinates[city] || [32.5825, 0.3476];
      const station = await Station.findOneAndUpdate({ code: stationCode(stop.name) }, { $set: { name: stop.name, city, address: terminalByCity.get(city) || `${stop.name} passenger stop`, location: { type: "Point", coordinates }, active: true }, $setOnInsert: { code: stationCode(stop.name), facilities: ["waiting_area", "ticket_counter"] } }, { upsert: true, new: true, runValidators: true });
      stationIds.set(stop.name, String(station._id)); if (stop.name === "Arua City") stationIds.set("Arua", String(station._id));
    }
  }

  const busIds = new Map<string, string>();
  for (const departure of routes.flatMap(route => route.departures)) {
    const bus = await Bus.findOneAndUpdate({ registrationNumber: departure.busPlate }, { $set: { busClass: departure.busClass, capacity: 60, seatLayout: departure.busClass === "Premium" ? "2+1" : "2+2", status: "active", amenities: ["usb_power", "air_conditioning", "reclining_seats", "luggage"] }, $setOnInsert: { registrationNumber: departure.busPlate, fleetNumber: `NS-${departure.busPlate.replace(/\s+/g, "-")}`, manufacturer: "Yutong", model: departure.busClass === "Premium" ? "Executive 6128" : "Intercity 6122", year: 2024 } }, { upsert: true, returnDocument: "after", runValidators: true });
    busIds.set(departure.busPlate, String(bus._id));
    const columns = departure.busClass === "Premium" ? ["A", "B", "C"] : ["A", "B", "C", "D"];
    const seats = Array.from({ length: 60 }, (_, index) => { const column=columns[index%columns.length];return { updateOne: { filter: { bus: bus._id, seatNumber: `${column}${Math.floor(index/columns.length)+1}` }, update: { $set: { row: Math.floor(index/columns.length)+1, column, type: departure.busClass === "Premium" ? "premium" : "standard", position: column === "A" || column === columns.at(-1) ? "window" : "aisle", active: true }, $setOnInsert: { bus: bus._id, seatNumber: `${column}${Math.floor(index/columns.length)+1}` } }, upsert: true } }; });
    await Seat.bulkWrite(seats);
  }

  for (const item of routes) {
    const dbRoute = await Route.findOneAndUpdate({ slug: item.slug }, { $set: { name: `${item.from} to ${item.to}`, origin: stationIds.get(item.from), destination: stationIds.get(item.to), distanceKm: item.distanceKm, durationMinutes: item.durationMinutes, classicFareUGX: item.classicFareUGX, premiumFareUGX: item.premiumFareUGX, crossBorder: item.crossBorder || false, stops: item.stops.map(stop => ({ station: stationIds.get(stop.name), name: stop.name, offsetMinutes: stop.offsetMinutes, kind: stop.kind, riskNote: stop.riskNote })), safetyNotes: item.safetyNotes, active: true } }, { upsert: true, new: true, runValidators: true });
    for (const departure of item.departures) await Schedule.findOneAndUpdate({ externalId: departure.id }, { $set: { route: dbRoute._id, bus: busIds.get(departure.busPlate), departureTime: departure.time, direction: "outbound", daysOfWeek: [0,1,2,3,4,5,6], effectiveFrom: new Date("2025-01-01"), status: "scheduled" } }, { upsert: true, new: true, runValidators: true });
  }

  await Company.findOneAndUpdate({ key: "primary" }, { $set: { name: "Nile Star Coaches", legalName: "Nile Star Coaches Uganda Limited", phone: "+256790805863", email: "support@nilestarcoaches.co.ug", headOffice: stationIds.get("Kampala"), active: true } }, { upsert: true });
  await Settings.findOneAndUpdate({ key: "platform" }, { $set: { bookingHoldMinutes: 15, maxSeatsPerBooking: 6, serviceFeeUGX: 0, boardingLeadMinutes: 30, paymentMethods: ["mtn_momo", "cash"], safetyEscalationThreshold: 3 } }, { upsert: true });
  const roles=[{name:"super_admin",label:"Super Administrator",permissions:["*"]},{name:"admin",label:"Administrator",permissions:["dashboard.read","bookings.manage","payments.manage","fleet.manage","users.manage","reports.read"]},{name:"manager",label:"Operations Manager",permissions:["dashboard.read","bookings.manage","payments.read","fleet.manage","reports.read","safety.manage"]},{name:"agent",label:"Booking Agent",permissions:["dashboard.read","bookings.manage","payments.read","passengers.read"]},{name:"driver",label:"Driver",permissions:["trips.read","tracking.update","safety.read"]},{name:"passenger",label:"Passenger",permissions:["bookings.own","tickets.own","safety.create"]}];
  await Promise.all(roles.map(role=>Role.findOneAndUpdate({name:role.name},{$set:{...role,system:true,active:true}},{upsert:true})));
  console.log(`Seeded ${routes.length} routes, ${busIds.size} 60-seat buses, ${stationIds.size} station aliases, schedules and seats.`);
}

seed().then(() => process.exit(0)).catch(error => { console.error(error); process.exit(1); });
