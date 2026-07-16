"use client";
import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
export type ManagementRow = {
  id: string;
  cells: Array<{ value: string; sub?: string; badge?: string }>;
  href?: string;
};
export function ManagementPage({
  eyebrow,
  title,
  description,
  action,
  columns,
  rows,
  overview,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: { label: string; href: string };
  columns: string[];
  rows: ManagementRow[];
  overview?: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return term
      ? rows.filter((row) =>
          row.cells.some((cell) =>
            `${cell.value} ${cell.sub || ""}`.toLowerCase().includes(term),
          ),
        )
      : rows;
  }, [query, rows]);
  const style = { "--management-columns": columns.length } as CSSProperties;
  return (
    <>
      <div className="dash-page-head">
        <div>
          <span>{eyebrow}</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {action && (
          <Link className="button primary" href={action.href}>
            {action.label}
          </Link>
        )}
      </div>
      {overview}
      <section className="dash-card management-card">
        <header>
          <div className="management-search">
            <Search />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${title.toLowerCase()}…`}
              aria-label={`Search ${title}`}
            />
          </div>
          <span>{filtered.length} RECORDS</span>
        </header>
        {filtered.length ? (
          <div className="management-table" style={style}>
            <div className="management-row heading">
              {columns.map((column) => (
                <span key={column}>{column}</span>
              ))}
            </div>
            {filtered.map((row) => {
              const content = (
                <>
                  {row.cells.map((cell, index) => (
                    <span key={index}>
                      {cell.badge ? (
                        <b className={`management-badge ${cell.badge}`}>
                          {cell.value}
                        </b>
                      ) : (
                        <strong>{cell.value}</strong>
                      )}
                      {cell.sub && <small>{cell.sub}</small>}
                    </span>
                  ))}
                </>
              );
              return row.href ? (
                <Link className="management-row" href={row.href} key={row.id}>
                  {content}
                </Link>
              ) : (
                <div className="management-row" key={row.id}>
                  {content}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="dash-empty">
            {query
              ? "No records match your search."
              : "No records have been stored yet."}
          </div>
        )}
      </section>
    </>
  );
}
