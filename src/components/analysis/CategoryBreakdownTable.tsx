"use client";

import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState, Skeleton } from "@/components/ui/States";
import { formatMoney, formatMoneyDelta, formatPercent } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { CategoryBreakdown } from "@/types/analysis";

interface Props {
  categories?: CategoryBreakdown[];
  loading?: boolean;
}

export function CategoryBreakdownTable({ categories, loading = false }: Props) {
  const rows = categories ?? [];

  return (
    <Card className="overflow-hidden">
      <CardHeader title="Category breakdown" subtitle="Sorted by amount spent" />

      {loading ? (
        <div className="space-y-2 p-5 pt-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState compact title="No spending this month" />
      ) : (
        <>
        <ul className="mt-2 divide-y divide-border border-t border-border sm:hidden">
          {rows.map((row) => (
            <li key={row.id} className="flex items-center gap-3 px-5 py-3">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg text-base"
                style={{ backgroundColor: `${row.color}1a` }}
              >
                {row.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{row.name}</p>
                <p className="text-xs text-ink-muted">
                  {formatPercent(row.share)} of spending · {row.transactions} entries
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="figure text-base font-semibold text-ink">{formatMoney(row.total)}</p>
                {row.previous_total === null ? (
                  <Badge tone="info">New</Badge>
                ) : row.delta === 0 ? (
                  <p className="text-xs text-ink-subtle">No change</p>
                ) : (
                  <p
                    className={cn(
                      "tabular text-xs font-medium",
                      (row.delta ?? 0) > 0 ? "text-negative" : "text-positive",
                    )}
                  >
                    {formatMoneyDelta(row.delta)}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[32rem] text-sm">
            <thead>
              <tr className="border-y border-border text-left text-xs text-ink-muted">
                <th scope="col" className="px-5 py-2.5 font-medium">Category</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Amount</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Share</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Entries</th>
                <th scope="col" className="px-5 py-2.5 text-right font-medium">vs last month</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-2.5">
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="flex size-6 items-center justify-center rounded-md text-xs"
                        style={{ backgroundColor: `${row.color}1a` }}
                      >
                        {row.icon}
                      </span>
                      <span className="text-ink">{row.name}</span>
                    </span>
                  </td>

                  <td className="tabular px-3 py-2.5 text-right font-medium text-ink">
                    {formatMoney(row.total)}
                  </td>

                  <td className="tabular px-3 py-2.5 text-right text-ink-muted">
                    {formatPercent(row.share)}
                  </td>

                  <td className="tabular px-3 py-2.5 text-right text-ink-muted">
                    {row.transactions}
                  </td>

                  <td className="px-5 py-2.5 text-right">
                    {/*
                      A category with no previous month is labelled "new" rather
                      than shown as +100% — there is no baseline to divide by.
                    */}
                    {row.previous_total === null ? (
                      <Badge tone="info">New</Badge>
                    ) : row.delta === 0 ? (
                      <span className="text-xs text-ink-subtle">No change</span>
                    ) : (
                      <span
                        className={cn(
                          "tabular text-xs font-medium",
                          (row.delta ?? 0) > 0 ? "text-negative" : "text-positive",
                        )}
                      >
                        {formatMoneyDelta(row.delta)}
                        {row.percent !== null && (
                          <span className="ml-1 text-ink-subtle">
                            ({formatPercent(row.percent, { signed: true })})
                          </span>
                        )}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </Card>
  );
}
