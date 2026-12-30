"use client";

import { Card, CardHeader } from "@/components/ui/Card";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { EmptyState, Skeleton } from "@/components/ui/States";
import { formatMoney, formatPercent } from "@/lib/format";
import { formatMonthLabelShort } from "@/lib/dates";
import { cn } from "@/lib/cn";
import type { Health, HistoryPoint } from "@/types/analysis";

const TONE_MAP: Record<Health["tone"], BadgeTone> = {
  positive: "positive",
  warning: "warning",
  negative: "negative",
  neutral: "neutral",
};

interface Props {
  history?: HistoryPoint[];
  currentMonth?: string;
  bestMonth?: string | null;
  worstMonth?: string | null;
  loading?: boolean;
}

export function MonthlyComparisonTable({
  history,
  currentMonth,
  bestMonth,
  worstMonth,
  loading = false,
}: Props) {
  // Newest first reads more naturally than a chart's oldest-first axis.
  const rows = [...(history ?? [])].reverse().filter((row) => row.transactions > 0);

  return (
    <Card className="overflow-hidden">
      <CardHeader title="Monthly comparison" subtitle="Months with recorded activity" />

      {loading ? (
        <div className="space-y-2 p-5 pt-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          compact
          title="No months to compare yet"
          message="Record income and expenses across a couple of months to build a history."
        />
      ) : (
        <>
        <ul className="mt-2 divide-y divide-border border-t border-border sm:hidden">
          {rows.map((row) => (
            <li
              key={row.month}
              className={cn(
                "flex items-center justify-between gap-3 px-5 py-3",
                row.month === currentMonth && "bg-brand-soft/40",
              )}
            >
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-ink">
                  {formatMonthLabelShort(row.month)}
                  {row.month === bestMonth && <Badge tone="positive">Best</Badge>}
                  {row.month === worstMonth && <Badge tone="negative">Worst</Badge>}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {formatMoney(row.income)} aaya · {formatMoney(row.expense)} gaya
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p
                  className={cn(
                    "figure text-base font-semibold",
                    row.savings < 0 ? "text-negative" : "text-ink",
                  )}
                >
                  {formatMoney(row.savings)}
                </p>
                <p className="text-xs text-ink-muted">{formatPercent(row.savings_rate)} saved</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[34rem] text-sm">
            <thead>
              <tr className="border-y border-border text-left text-xs text-ink-muted">
                <th scope="col" className="px-5 py-2.5 font-medium">Month</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Income</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Expense</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Savings</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Rate</th>
                <th scope="col" className="px-5 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isCurrent = row.month === currentMonth;

                return (
                  <tr
                    key={row.month}
                    className={cn(
                      "border-b border-border last:border-0",
                      isCurrent && "bg-brand-soft/40",
                    )}
                  >
                    <td className="px-5 py-2.5 whitespace-nowrap">
                      <span className="flex items-center gap-1.5">
                        <span className={cn("text-ink", isCurrent && "font-semibold")}>
                          {formatMonthLabelShort(row.month)}
                        </span>
                        {row.month === bestMonth && <Badge tone="positive">Best</Badge>}
                        {row.month === worstMonth && <Badge tone="negative">Worst</Badge>}
                      </span>
                    </td>
                    <td className="tabular px-3 py-2.5 text-right text-ink-muted">
                      {formatMoney(row.income)}
                    </td>
                    <td className="tabular px-3 py-2.5 text-right text-ink-muted">
                      {formatMoney(row.expense)}
                    </td>
                    <td
                      className={cn(
                        "tabular px-3 py-2.5 text-right font-medium",
                        row.savings < 0 ? "text-negative" : "text-ink",
                      )}
                    >
                      {formatMoney(row.savings)}
                    </td>
                    <td className="tabular px-3 py-2.5 text-right text-ink-muted">
                      {formatPercent(row.savings_rate)}
                    </td>
                    <td className="px-5 py-2.5">
                      <Badge tone={TONE_MAP[row.health.tone]}>{row.health.label}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}
    </Card>
  );
}
