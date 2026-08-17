"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "./ChartCard";
import { ChartTooltip } from "./ChartTooltip";
import { AXIS_PROPS, CHART_CHROME, CHART_MARGIN, GRID_PROPS, MARKS, SERIES } from "./chartTheme";
import { formatMoney, formatMoneyCompact, formatPercent } from "@/lib/format";
import type { TrendPoint } from "@/types/analysis";

interface Props {
  data: TrendPoint[];
  loading?: boolean;
}

/**
 * Savings over time, with an explicit zero baseline.
 *
 * The baseline matters: savings go negative, and a line chart without a marked
 * zero makes an overspending month look merely "low" rather than below water.
 */
export function SavingsTrendChart({ data, loading = false }: Props) {
  const empty = !loading && data.every((point) => point.transactions === 0);
  const hasDeficit = data.some((point) => point.savings < 0);

  return (
    <ChartCard
      title="Savings trend"
      subtitle="Income minus expenses, last 6 months"
      loading={loading}
      empty={empty}
      emptyMessage="Once you have a couple of months recorded, your savings trend appears here."
      height={220}
      table={
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-ink-muted">
              <th scope="col" className="py-2 pr-3 font-medium">Month</th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">Savings</th>
              <th scope="col" className="py-2 text-right font-medium">Rate</th>
            </tr>
          </thead>
          <tbody>
            {data.map((point) => (
              <tr key={point.month} className="border-b border-border last:border-0">
                <td className="py-2 pr-3 whitespace-nowrap text-ink-muted">{point.label}</td>
                <td className="tabular py-2 pr-3 text-right text-ink">
                  {formatMoney(point.savings)}
                </td>
                <td className="tabular py-2 text-right text-ink-muted">
                  {formatPercent(point.savings_rate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={CHART_MARGIN}>
          <CartesianGrid {...GRID_PROPS} />
          <XAxis dataKey="short_label" {...AXIS_PROPS} />
          <YAxis
            {...AXIS_PROPS}
            width={52}
            tickFormatter={(value: number) => formatMoneyCompact(value)}
          />
          {/* Emphasised only when the data actually crosses it. */}
          <ReferenceLine
            y={0}
            stroke={hasDeficit ? SERIES.deficit : CHART_CHROME.axis}
            strokeWidth={hasDeficit ? 1.5 : 1}
            strokeDasharray={hasDeficit ? undefined : "3 3"}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: CHART_CHROME.axis }} />
          <Line
            type="monotone"
            dataKey="savings"
            name="Savings"
            stroke={SERIES.savings}
            strokeWidth={MARKS.lineWidth}
            dot={{
              r: MARKS.dotRadius,
              fill: SERIES.savings,
              // Surface ring keeps overlapping points separable.
              stroke: CHART_CHROME.surface,
              strokeWidth: MARKS.dotStroke,
            }}
            activeDot={{ r: MARKS.activeDotRadius }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
