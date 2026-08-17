"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "./ChartCard";
import { ChartTooltip } from "./ChartTooltip";
import { AXIS_PROPS, CHART_MARGIN, GRID_PROPS, SERIES } from "./chartTheme";
import { formatMoney, formatMoneyCompact, formatMoneyDelta, formatPercent } from "@/lib/format";
import type { CategoryBreakdown } from "@/types/analysis";

interface Props {
  categories: CategoryBreakdown[];
  loading?: boolean;
  limit?: number;
}

/**
 * How each category moved against last month.
 *
 * Diverging by sign: increases in the expense hue, decreases in the savings
 * hue, with the zero baseline doing the work. Categories with no previous
 * month are excluded — a bar for "new" would imply a measured change.
 */
export function CategoryComparisonChart({ categories, loading = false, limit = 8 }: Props) {
  const movable = categories
    .filter((category) => category.delta !== null && category.previous_total !== null)
    .sort((a, b) => Math.abs(b.delta ?? 0) - Math.abs(a.delta ?? 0))
    .slice(0, limit)
    .map((category) => ({
      ...category,
      // Split by sign so each direction gets its own rounded data-end; a bar
      // rounded on the wrong side reads as pointing the wrong way.
      increase: (category.delta ?? 0) > 0 ? category.delta : null,
      decrease: (category.delta ?? 0) < 0 ? category.delta : null,
    }));

  return (
    <ChartCard
      title="Category movement"
      subtitle="Change against the previous month"
      loading={loading}
      empty={movable.length === 0}
      emptyMessage="Once a category has two months of history, its movement appears here."
      height={Math.max(200, movable.length * 34)}
      table={
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-ink-muted">
              <th scope="col" className="py-2 pr-3 font-medium">Category</th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">Previous</th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">This month</th>
              <th scope="col" className="py-2 text-right font-medium">Change</th>
            </tr>
          </thead>
          <tbody>
            {movable.map((category) => (
              <tr key={category.id} className="border-b border-border last:border-0">
                <td className="py-2 pr-3 text-ink">{category.name}</td>
                <td className="tabular py-2 pr-3 text-right text-ink-muted">
                  {formatMoney(category.previous_total)}
                </td>
                <td className="tabular py-2 pr-3 text-right text-ink">
                  {formatMoney(category.total)}
                </td>
                <td className="tabular py-2 text-right text-ink">
                  {formatMoneyDelta(category.delta)}{" "}
                  <span className="text-ink-subtle">({formatPercent(category.percent, { signed: true })})</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={movable} layout="vertical" margin={{ ...CHART_MARGIN, left: 4 }}>
          <CartesianGrid {...GRID_PROPS} vertical horizontal={false} />
          <XAxis
            type="number"
            {...AXIS_PROPS}
            tickFormatter={(value: number) => formatMoneyCompact(value)}
          />
          <YAxis type="category" dataKey="name" {...AXIS_PROPS} width={92} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(15, 23, 42, 0.04)" }} />
          <Bar
            dataKey="increase"
            name="Increase"
            fill={SERIES.expense}
            radius={[0, 4, 4, 0]}
            maxBarSize={18}
          />
          <Bar
            dataKey="decrease"
            name="Reduction"
            fill={SERIES.savings}
            radius={[4, 0, 0, 4]}
            maxBarSize={18}
          />
        </BarChart>
      </ResponsiveContainer>

      <p className="mt-2 text-center text-xs text-ink-subtle">
        Bars to the right are increases; bars to the left are reductions.
      </p>
    </ChartCard>
  );
}
