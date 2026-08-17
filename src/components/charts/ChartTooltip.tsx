"use client";

import type { TooltipProps } from "recharts";
import { formatMoney, formatPercent } from "@/lib/format";

interface Row {
  name: string;
  value: number | null;
  color: string;
  /** Rendered as a percentage instead of a currency amount. */
  isPercent?: boolean;
}

/**
 * One tooltip for every chart in the app.
 *
 * Values are always currency-formatted, and a null renders as an em dash —
 * a tooltip must never be the place a "0%" appears where the value is actually
 * undefined.
 */
export function ChartTooltip({
  active,
  payload,
  label,
  percentKeys = [],
}: TooltipProps<number, string> & { percentKeys?: string[] }) {
  if (!active || !payload || payload.length === 0) return null;

  const rows: Row[] = payload
    .filter((entry) => entry.value !== undefined)
    .map((entry) => ({
      name: entry.name ?? "",
      value: entry.value === null || entry.value === undefined ? null : Number(entry.value),
      color: entry.color ?? "#64748B",
      isPercent: percentKeys.includes(String(entry.dataKey)),
    }));

  if (rows.length === 0) return null;

  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 shadow-pop">
      {label !== undefined && (
        <p className="mb-1.5 text-xs font-medium text-ink">{String(label)}</p>
      )}
      <ul className="space-y-1">
        {rows.map((row) => (
          <li key={row.name} className="flex items-center gap-2 text-xs">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: row.color }}
            />
            {/* Label stays in ink, never in the series colour. */}
            <span className="text-ink-muted">{row.name}</span>
            <span className="tabular ml-auto font-semibold text-ink">
              {row.isPercent ? formatPercent(row.value) : formatMoney(row.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Legend rendered as plain ink text with a colour chip — never coloured text. */
export function ChartLegend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5 text-xs text-ink-muted">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-sm"
            style={{ backgroundColor: item.color }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
