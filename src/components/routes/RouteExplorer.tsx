"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Radio, Search, SlidersHorizontal, X } from "lucide-react";
import type { RouteRecord } from "@/types/route";
import { RouteCard } from "@/components/routes/RouteCard";

type SortKey = "popular" | "price-asc" | "price-desc" | "duration";

const SORT_LABELS: Record<SortKey, string> = {
  popular: "Most popular",
  "price-asc": "Fare: low to high",
  "price-desc": "Fare: high to low",
  duration: "Shortest journey",
};

export function RouteExplorer({ routes }: { routes: RouteRecord[] }) {
  const [query, setQuery] = useState("");
  const [destination, setDestination] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("popular");

  const destinations = useMemo(
    () => Array.from(new Set(routes.map((r) => r.to))),
    [routes],
  );

  const filtered = useMemo(() => {
    let list = routes.filter((route) => {
      const matchesQuery =
        query.trim().length === 0 ||
        `${route.from} ${route.to}`.toLowerCase().includes(query.trim().toLowerCase());
      const matchesDestination = destination === "all" || route.to === destination;
      return matchesQuery && matchesDestination;
    });

    list = [...list].sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.classicFareUGX - b.classicFareUGX;
        case "price-desc":
          return b.classicFareUGX - a.classicFareUGX;
        case "duration":
          return a.durationMinutes - b.durationMinutes;
        case "popular":
        default:
          return b.departuresPerDay - a.departuresPerDay;
      }
    });

    return list;
  }, [routes, query, destination, sort]);

  const hasActiveFilters = query.trim().length > 0 || destination !== "all";

  return (
    <div className="network-explorer">
      <header className="explorer-head">
        <div>
          <span><Radio size={13} /> LIVE ROUTE DIRECTORY</span>
          <h2>Find the right departure.</h2>
        </div>
        <p><i /> Schedules and seat counts update live</p>
      </header>
      <div className="filter-bar" role="search">
        <label className="filter-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by destination, e.g. Koboko"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search routes"
          />
          {query && (
            <button
              type="button"
              className="filter-clear"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </label>

        <label className="filter-select">
          <span>Destination</span>
          <select value={destination} onChange={(e) => setDestination(e.target.value)}>
            <option value="all">All destinations</option>
            {destinations.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <ChevronDown className="filter-chevron" size={15} />
        </label>

        <label className="filter-select">
          <span>
            <SlidersHorizontal size={13} /> Sort
          </span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                {SORT_LABELS[key]}
              </option>
            ))}
          </select>
          <ChevronDown className="filter-chevron" size={15} />
        </label>
      </div>

      <div className="results-meta" aria-live="polite">
        <span>
          <b>{filtered.length}</b> route{filtered.length === 1 ? "" : "s"} ready to book
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setQuery("");
              setDestination("all");
            }}
          >
            <X size={13} /> Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>No routes match &ldquo;{query}&rdquo;. Try a different destination.</p>
        </div>
      ) : (
        <div className="route-grid">
          {filtered.map((route, index) => (
            <RouteCard key={route.slug} route={route} highlight={sort === "popular" && index === 0} />
          ))}
        </div>
      )}
    </div>
  );
}
