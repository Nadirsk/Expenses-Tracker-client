"use client";

import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/States";
import { StatCards } from "@/components/dashboard/StatCards";
import { HealthBanner } from "@/components/dashboard/HealthBanner";
import { InsightsPanel } from "@/components/dashboard/InsightsPanel";
import { BaselineCards } from "@/components/analysis/BaselineCards";
import { CategoryBreakdownTable } from "@/components/analysis/CategoryBreakdownTable";
import { AnomalyList } from "@/components/analysis/AnomalyList";
import { ExpenseTrendChart } from "@/components/charts/ExpenseTrendChart";
import { CategoryComparisonChart } from "@/components/charts/CategoryComparisonChart";
import { useMonthlyAnalysis } from "@/hooks/useAnalytics";
import { useMonth } from "@/providers/MonthProvider";
import { formatMonthLabel } from "@/lib/dates";
import { formatDate, formatMoney } from "@/lib/format";

export default function AnalysisPage() {
  const { month } = useMonth();
  const { data, isLoading, isError, refetch } = useMonthlyAnalysis(month);

  if (isError) {
    return (
      <Card>
        <ErrorState
          title="Could not load the analysis"
          onRetry={() => void refetch()}
        />
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold text-ink">Monthly analysis</h1>
        <p className="mt-0.5 text-sm text-ink-muted">
          A closer look at {formatMonthLabel(month)}.
        </p>
      </div>

      <StatCards
        summary={data?.summary}
        previousMonth={data?.baselines.previous_month}
        loading={isLoading}
      />

      <HealthBanner health={data?.health} loading={isLoading} />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink">
          Spending compared with your baselines
        </h2>
        <BaselineCards baselines={data?.baselines} loading={isLoading} />
      </section>

      <AnomalyList anomalies={data?.anomalies} loading={isLoading} />

      <div className="grid gap-4 lg:grid-cols-2">
        <ExpenseTrendChart
          data={data?.trend ?? []}
          loading={isLoading}
          subtitle="Last 6 months"
        />
        <CategoryComparisonChart categories={data?.categories ?? []} loading={isLoading} />
      </div>

      <CategoryBreakdownTable categories={data?.categories} loading={isLoading} />

      {data?.largest_expense && (
        <Card className="p-5">
          <p className="text-sm font-semibold text-ink">Largest single expense</p>
          <div className="mt-3 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl text-lg"
              style={{ backgroundColor: `${data.largest_expense.category.color}1a` }}
            >
              {data.largest_expense.category.icon}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">
                {data.largest_expense.category.name}
              </p>
              <p className="truncate text-xs text-ink-muted">
                {formatDate(data.largest_expense.expense_date)}
                {data.largest_expense.note ? ` · ${data.largest_expense.note}` : ""}
              </p>
            </div>
            <span className="tabular text-lg font-semibold text-ink">
              {formatMoney(data.largest_expense.amount)}
            </span>
          </div>
        </Card>
      )}

      <InsightsPanel insights={data?.insights} loading={isLoading} />
    </div>
  );
}
