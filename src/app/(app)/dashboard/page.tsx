"use client";

import Link from "next/link";
import { PiggyBank, Plus, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/States";
import { StatCards } from "@/components/dashboard/StatCards";
import { GuidanceRail } from "@/components/dashboard/GuidanceRail";
import { InsightsPanel } from "@/components/dashboard/InsightsPanel";
import { RecentExpenses } from "@/components/dashboard/RecentExpenses";
import { MonthlyComparisonTable } from "@/components/dashboard/MonthlyComparisonTable";
import { IncomeExpenseChart } from "@/components/charts/IncomeExpenseChart";
import { CategoryDonut } from "@/components/charts/CategoryDonut";
import { SavingsTrendChart } from "@/components/charts/SavingsTrendChart";
import { useDashboard, useComparison } from "@/hooks/useAnalytics";
import { useMonth } from "@/providers/MonthProvider";
import { formatMonthLabel } from "@/lib/dates";

export default function DashboardPage() {
  const { month } = useMonth();

  const { data, isLoading, isError, refetch } = useDashboard(month);
  // The 12-month history table needs a longer window than the dashboard's own
  // 6-month trend, so it is fetched alongside rather than widening the payload.
  const { data: comparison, isLoading: comparisonLoading } = useComparison(month, 12);

  if (isError) {
    return (
      <Card>
        <ErrorState
          title="Could not load your dashboard"
          message="Check that the API is running, then try again."
          onRetry={() => void refetch()}
        />
      </Card>
    );
  }

  const summary = data?.summary;
  const hasNoActivity = !isLoading && summary !== undefined && summary.transactions === 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold text-ink">{formatMonthLabel(month)}</h1>
        <p className="mt-0.5 text-sm text-ink-muted">Your household finances at a glance.</p>
      </div>

      {hasNoActivity ? (
        <FirstRunPanel month={month} />
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="contents lg:block lg:min-w-0 lg:space-y-5">
              <div className="order-1 min-w-0">
              <StatCards
                summary={summary}
                previousMonth={data?.comparison.previous_month}
                health={data?.health}
                loading={isLoading}
              />
              </div>

              <div className="order-3 min-w-0 space-y-5 lg:order-none">
              <IncomeExpenseChart data={data?.trend ?? []} loading={isLoading} />

              <div className="grid gap-4 xl:grid-cols-2">
                <CategoryDonut
                  categories={data?.categories ?? []}
                  total={summary?.expense ?? 0}
                  loading={isLoading}
                />
                <SavingsTrendChart data={data?.trend ?? []} loading={isLoading} />
              </div>

              <RecentExpenses
                expenses={data?.recent_expenses}
                month={month}
                loading={isLoading}
              />
              </div>
            </div>

            <GuidanceRail month={month} />
          </div>

          <InsightsPanel insights={data?.insights} loading={isLoading} />

          <MonthlyComparisonTable
            history={comparison?.history}
            currentMonth={month}
            bestMonth={comparison?.best_month?.month ?? null}
            worstMonth={comparison?.worst_month?.month ?? null}
            loading={comparisonLoading}
          />
        </>
      )}
    </div>
  );
}

/**
 * The first-run experience.
 *
 * A dashboard full of zeroes is a dead end; this explains what to do next and
 * links directly to both entry points.
 */
function FirstRunPanel({ month }: { month: string }) {
  return (
    <Card className="p-8 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
        <Sparkles className="size-5" aria-hidden="true" />
      </span>

      <h2 className="mt-3 text-base font-semibold text-ink">
        Nothing recorded for {formatMonthLabel(month)} yet
      </h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">
        Add your income and a few expenses. Savings, spending health and month-to-month
        comparisons are calculated automatically as soon as there is something to work with.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <Link
          href={`/incomes?month=${month}`}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
        >
          <PiggyBank className="size-4" aria-hidden="true" />
          Add income
        </Link>
        <Link
          href={`/expenses?month=${month}`}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-muted"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add expense
        </Link>
      </div>
    </Card>
  );
}
