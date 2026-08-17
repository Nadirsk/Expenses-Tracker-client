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
import { ChartLegend, ChartTooltip } from "./ChartTooltip";
import { AXIS_PROPS, CHART_MARGIN, GRID_PROPS, MARKS, SERIES } from "./chartTheme";
import { formatMoney, formatMoneyCompact } from "@/lib/format";
import type { TrendPoint } from "@/types/analysis";

interface Props {
  data: TrendPoint[];
  loading?: boolean;
}

/**
 * Grouped bars — the job is comparing two magnitudes per month.
 *
 * Deliberately a single y-axis: income and expense share a unit, so one scale
 * is the honest encoding. A second axis would let the bars be scaled
 * independently and imply crossings that are not in the data.
 */
export function IncomeExpenseChart({ data, loading = false }: Props) {
  const empty = !loading && data.every((point) => point.income === 0 && point.expense === 0);

  return (
    <ChartCard
      title="Income vs expense"
      subtitle="Last 6 months"
      loading={loading}
      empty={empty}
      emptyMessage="Record some income and expenses to see how they compare month to month."
      height={260}
      table={
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-ink-muted">
              <th scope="col" className="py-2 pr-3 font-medium">Month</th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">Income</th>
              <th scope="col" className="py-2 text-right font-medium">Expense</th>
            </tr>
          </thead>
          <tbody>
            {data.map((point) => (
              <tr key={point.month} className="border-b border-border last:border-0">
                <td className="py-2 pr-3 whitespace-nowrap text-ink-muted">{point.label}</td>
                <td className="tabular py-2 pr-3 text-right text-ink">
                  {formatMoney(point.income)}
                </td>
                <td className="tabular py-2 text-right text-ink">{formatMoney(point.expense)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={CHART_MARGIN} barGap={2}>
          <CartesianGrid {...GRID_PROPS} />
          <XAxis dataKey="short_label" {...AXIS_PROPS} />
          <YAxis
            {...AXIS_PROPS}
            width={52}
            tickFormatter={(value: number) => formatMoneyCompact(value)}
          />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ fill: "rgba(15, 23, 42, 0.04)" }}
          />
          <Bar
            dataKey="income"
            name="Income"
            fill={SERIES.income}
            radius={MARKS.barRadius}
            maxBarSize={26}
          />
          <Bar
            dataKey="expense"
            name="Expense"
            fill={SERIES.expense}
            radius={MARKS.barRadius}
            maxBarSize={26}
          />
        </BarChart>
      </ResponsiveContainer>

      {/* Legend is always present for two or more series. */}
      <ChartLegend
        items={[
          { label: "Income", color: SERIES.income },
          { label: "Expense", color: SERIES.expense },
        ]}
      />
    </ChartCard>
  );
}
