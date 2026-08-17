"use client";

import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/States";
import { formatMoney, formatMoneyDelta, formatPercent } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { BaselineComparison } from "@/types/analysis";

interface Props {
  baselines?: {
    previous_month: BaselineComparison;
    average_3m: BaselineComparison;
    average_6m: BaselineComparison;
  };
  loading?: boolean;
}

export function BaselineCards({ baselines, loading = false }: Props) {
  if (loading || !baselines) {
    return (
      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} className="p-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-5 w-32" />
            <Skeleton className="mt-2 h-3 w-20" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <BaselineCard baseline={baselines.previous_month} />
      <BaselineCard baseline={baselines.average_3m} />
      <BaselineCard baseline={baselines.average_6m} />
    </div>
  );
}

function BaselineCard({ baseline }: { baseline: BaselineComparison }) {
  const expense = baseline.changes.expense;

  return (
    <Card className="p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-xs font-medium text-ink-muted">{baseline.label}</p>

        {/*
          How many months the average actually covers. A "6-month average" over
          four months of history is stated as such rather than quietly divided
          by six.
        */}
        {baseline.key !== "previous_month" && baseline.available && (
          <span className="text-[0.6875rem] text-ink-subtle">
            {baseline.months_used} mo
          </span>
        )}
      </div>

      {baseline.available ? (
        <>
          <p className="tabular mt-1.5 text-lg font-semibold text-ink">
            {formatMoney(baseline.expense)}
          </p>

          {expense ? (
            <p
              className={cn(
                "tabular mt-1 text-xs font-medium",
                expense.delta > 0 ? "text-negative" : expense.delta < 0 ? "text-positive" : "text-ink-subtle",
              )}
            >
              {formatMoneyDelta(expense.delta)}
              {expense.percent !== null && (
                <span className="ml-1 text-ink-subtle">
                  ({formatPercent(expense.percent, { signed: true })})
                </span>
              )}
            </p>
          ) : (
            <p className="mt-1 text-xs text-ink-subtle">No change to report</p>
          )}
        </>
      ) : (
        <>
          <p className="mt-1.5 text-lg font-semibold text-ink-subtle">—</p>
          <p className="mt-1 text-xs text-ink-subtle">Not enough history yet</p>
        </>
      )}
    </Card>
  );
}
