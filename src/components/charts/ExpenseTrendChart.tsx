"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "./ChartCard";
import { ChartTooltip } from "./ChartTooltip";
import { AXIS_PROPS, CHART_CHROME, CHART_MARGIN, GRID_PROPS, MARKS, SERIES } from "./chartTheme";
import { formatMoney, formatMoneyCompact } from "@/lib/format";
import type { HistoryPoint, TrendPoint } from "@/types/analysis";

interface Props {
  data: (TrendPoint | HistoryPoint)[];
  loading?: boolean;
  title?: string;
  subtitle?: string;
}

/** Monthly expense trend. One series, so the title names it and no legend box is needed. */
export function ExpenseTrendChart({
  data,
  loading = false,
  title = "Monthly expense trend",
  subtitle,
}: Props) {
  const empty = !loading && data.every((point) => point.expense === 0);

  return (
    <ChartCard
      title={title}
      subtitle={subtitle}
      loading={loading}
      empty={empty}
      emptyMessage="Your spending trend appears once you have recorded expenses."
      height={220}
      table={
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-ink-muted">
              <th scope="col" className="py-2 pr-3 font-medium">Month</th>
              <th scope="col" className="py-2 text-right font-medium">Expense</th>
            </tr>
          </thead>
          <tbody>
            {data.map((point) => (
              <tr key={point.month} className="border-b border-border last:border-0">
                <td className="py-2 pr-3 whitespace-nowrap text-ink-muted">{point.label}</td>
                <td className="tabular py-2 text-right text-ink">{formatMoney(point.expense)}</td>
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
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: CHART_CHROME.axis }} />
          <Line
            type="monotone"
            dataKey="expense"
            name="Expense"
            stroke={SERIES.expense}
            strokeWidth={MARKS.lineWidth}
            dot={{
              r: MARKS.dotRadius,
              fill: SERIES.expense,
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
