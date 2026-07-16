"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, LoaderCircle, Save } from "lucide-react";
type Kind = "bus" | "driver" | "station" | "route";
type StationOption = { id: string; name: string; city: string };
type Field = {
  n: string;
  l: string;
  p?: string;
  t?: "number" | "select" | "email" | "date" | "time" | "station" | "textarea";
  o?: string[];
};
const definitions: Record<Kind, Field[]> = {
  bus: [
    { n: "registrationNumber", l: "Registration number", p: "UAX 123A" },
    { n: "fleetNumber", l: "Fleet number", p: "NS-013" },
    { n: "manufacturer", l: "Manufacturer", p: "Scania" },
    { n: "model", l: "Model", p: "Touring HD" },
    { n: "year", l: "Manufacture year", t: "number" },
    { n: "busClass", l: "Coach class", t: "select", o: ["Classic", "Premium"] },
    { n: "amenities", l: "Amenities", p: "wifi, usb_power, air_conditioning" },
    {
      n: "status",
      l: "Status",
      t: "select",
      o: ["active", "maintenance", "out_of_service"],
    },
  ],
  driver: [
    { n: "employeeId", l: "Employee ID", p: "DRV-014" },
    { n: "firstName", l: "First name" },
    { n: "lastName", l: "Last name" },
    { n: "phone", l: "Phone", p: "+256772123456" },
    { n: "email", l: "Email", t: "email" },
    { n: "licenseNumber", l: "Licence number" },
    { n: "licenseClass", l: "Licence class", p: "DE" },
    { n: "licenseExpiresAt", l: "Licence expiry", t: "date" },
    { n: "safetyScore", l: "Starting safety score", t: "number" },
    {
      n: "status",
      l: "Status",
      t: "select",
      o: ["active", "suspended", "leave", "inactive"],
    },
  ],
  station: [
    { n: "code", l: "Station code", p: "ARU" },
    { n: "name", l: "Station name", p: "Bus Booking Arua Terminal" },
    { n: "city", l: "City" },
    { n: "address", l: "Street address" },
    { n: "phone", l: "Phone" },
    { n: "longitude", l: "Longitude", t: "number" },
    { n: "latitude", l: "Latitude", t: "number" },
    { n: "openingTime", l: "Opening time", t: "time" },
    { n: "closingTime", l: "Closing time", t: "time" },
    {
      n: "facilities",
      l: "Facilities",
      p: "waiting lounge, toilets, ticket desk",
    },
  ],
  route: [
    { n: "name", l: "Route name", p: "Kampala to Arua" },
    { n: "slug", l: "URL slug", p: "kampala-arua" },
    { n: "origin", l: "Origin station", t: "station" },
    { n: "destination", l: "Destination station", t: "station" },
    { n: "distanceKm", l: "Distance (km)", t: "number" },
    { n: "durationMinutes", l: "Duration (minutes)", t: "number" },
    { n: "classicFareUGX", l: "Classic fare (UGX)", t: "number" },
    { n: "premiumFareUGX", l: "Premium fare (UGX)", t: "number" },
    {
      n: "safetyNotes",
      l: "Safety notes",
      p: "One note per line",
      t: "textarea",
    },
  ],
};
export function EntityCreateForm({
  kind,
  stations = [],
}: {
  kind: Kind;
  stations?: StationOption[];
}) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>({
      busClass: "Classic",
      status: "active",
      year: String(new Date().getFullYear()),
      safetyScore: "100",
      openingTime: "05:00",
      closingTime: "22:00",
    }),
    [fields, setFields] = useState<Record<string, string>>({}),
    [error, setError] = useState(""),
    [saving, setSaving] = useState(false);
  const endpoint = {
    bus: "buses",
    driver: "drivers",
    station: "stations",
    route: "routes",
  }[kind];
  function update(name: string, value: string) {
    setValues((v) => ({ ...v, [name]: value }));
    setFields((v) => ({ ...v, [name]: "" }));
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setFields({});
    const v = { ...values };
    const payload: Record<string, unknown> = { ...v };
    [
      "year",
      "safetyScore",
      "longitude",
      "latitude",
      "distanceKm",
      "durationMinutes",
      "classicFareUGX",
      "premiumFareUGX",
    ].forEach((k) => {
      if (v[k] !== undefined && v[k] !== "") payload[k] = Number(v[k]);
    });
    if (kind === "bus") {
      payload.capacity = 60;
      payload.amenities = (v.amenities || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
    }
    if (kind === "station")
      payload.facilities = (v.facilities || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
    if (kind === "route") {
      const origin = stations.find((x) => x.id === v.origin),
        destination = stations.find((x) => x.id === v.destination),
        duration = Number(v.durationMinutes);
      payload.crossBorder = false;
      payload.active = true;
      payload.safetyNotes = (v.safetyNotes || "")
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
      payload.stops = [
        {
          station: v.origin,
          name: origin?.name || "Origin",
          offsetMinutes: 0,
          kind: "origin",
        },
        {
          station: v.destination,
          name: destination?.name || "Destination",
          offsetMinutes: duration,
          kind: "destination",
        },
      ];
    }
    const response = await fetch(`/api/${endpoint}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      }),
      data = await response.json();
    if (!response.ok) {
      setError(data.error || "Unable to create record");
      setFields(
        Object.fromEntries(
          Object.entries(data.details?.fieldErrors || {}).map(([k, val]) => [
            k,
            (val as string[])[0],
          ]),
        ),
      );
      setSaving(false);
      return;
    }
    router.push(kind === "route" ? "/admin/routes" : `/${endpoint}`);
    router.refresh();
  }
  return (
    <form className="dash-card entity-form" onSubmit={submit} noValidate>
      <header>
        <div>
          <span>NEW {kind.toUpperCase()}</span>
          <h2>Operational details</h2>
          <p>Fields are validated before being stored in MongoDB.</p>
        </div>
        <CheckCircle2 />
      </header>
      <div className="entity-fields">
        {definitions[kind].map((field) => (
          <label
            className={fields[field.n] ? "field-invalid" : ""}
            key={field.n}
          >
            <span>{field.l}</span>
            {field.t === "select" ? (
              <select
                value={values[field.n] || field.o?.[0]}
                onChange={(e) => update(field.n, e.target.value)}
              >
                {field.o?.map((o) => (
                  <option key={o} value={o}>
                    {o.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            ) : field.t === "station" ? (
              <select
                value={values[field.n] || ""}
                onChange={(e) => update(field.n, e.target.value)}
                required
              >
                <option value="">Select station</option>
                {stations.map((s) => (
                  <option value={s.id} key={s.id}>
                    {s.city} · {s.name}
                  </option>
                ))}
              </select>
            ) : field.t === "textarea" ? (
              <textarea
                rows={4}
                value={values[field.n] || ""}
                onChange={(e) => update(field.n, e.target.value)}
              />
            ) : (
              <input
                type={field.t || "text"}
                step={field.t === "number" ? "any" : undefined}
                placeholder={field.p}
                value={values[field.n] || ""}
                onChange={(e) => update(field.n, e.target.value)}
                required={
                  ![
                    "email",
                    "phone",
                    "amenities",
                    "facilities",
                    "safetyNotes",
                  ].includes(field.n)
                }
              />
            )}{" "}
            {fields[field.n] && <small>{fields[field.n]}</small>}
          </label>
        ))}
      </div>
      {error && <p className="entity-error">{error}</p>}
      <footer>
        <Link
          className="button secondary"
          href={kind === "route" ? "/admin/routes" : `/${endpoint}`}
        >
          <ArrowLeft /> Cancel
        </Link>
        <button className="button primary" disabled={saving}>
          {saving ? <LoaderCircle className="spin" /> : <Save />}Create {kind}
        </button>
      </footer>
    </form>
  );
}
