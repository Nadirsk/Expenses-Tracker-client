"use client";

import { Award, TrendingDown } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ErrorState, Skeleton } from "@/components/ui/States";
import { BaselineCards } from "@/components/analysis/BaselineCards";
import { CategoryBreakdownTable } from "@/components/analysis/CategoryBreakdownTable";
import { MonthlyComparisonTable } from "@/components/dashboard/MonthlyComparisonTable";
import { CategoryComparisonChart } from "@/components/charts/CategoryComparisonChart";
import { ExpenseTrendChart } from "@/components/charts/ExpenseTrendChart";
import { useComparison } from "@/hooks/useAnalytics";
import { useMonth } from "@/providers/MonthProvider";
import { formatMonthLabel } from "@/lib/dates";
import { formatMoney, formatMoneyDelta, formatPercent } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { CategoryBreakdown, TrendPoint } from "@/types/analysis";

export default function ComparisonPage() {
  const { month } = useMonth();
  const { data, isLoading, isError, refetch } = useComparison(month, 12);

  if (isError) {
    return (
      <Card>
        <ErrorState title="Could not load the comparison" onRetry={() => void refetch()} />
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold text-ink">Monthly comparison</h1>
        <p className="mt-0.5 text-sm text-ink-muted">
          {formatMonthLabel(month)} against your previous month and recent averages.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink">Spending baselines</h2>
        <BaselineCards baselines={data?.baselines} loading={isLoading} />
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <MovementCard
          title="Largest increase"
          category={data?.category_movement.largest_increase ?? null}
          loading={isLoading}
          tone="negative"
        />
        <MovementCard
          title="Largest reduction"
          category={data?.category_movement.largest_decrease ?? null}
          loading={isLoading}
          tone="positive"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <CategoryComparisonChart
          categories={data?.category_movement.rows ?? []}
          loading={isLoading}
        />
        <ExpenseTrendChart
          data={data?.history ?? []}
          loading={isLoading}
          title="Expense history"
          subtitle="Last 12 months"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <RankedMonthCard
          title="Best financial month"
          month={data?.best_month ?? null}
          loading={isLoading}
          tone="positive"
        />
        <RankedMonthCard
          title="Weakest financial month"
          month={data?.worst_month ?? null}
          loading={isLoading}
          tone="negative"
        />
      </div>

      <MonthlyComparisonTable
        history={data?.history}
        currentMonth={month}
        bestMonth={data?.best_month?.month ?? null}
        worstMonth={data?.worst_month?.month ?? null}
        loading={isLoading}
      />

      <CategoryBreakdownTable
        categories={data?.category_movement.rows}
        loading={isLoading}
      />
    </div>
  );
}

interface MovementCardProps {
  title: string;
  category: CategoryBreakdown | null;
  loading: boolean;
  tone: "positive" | "negative";
}

function MovementCard({ title, category, loading, tone }: MovementCardProps) {
  if (loading) {
    return (
      <Card className="p-4">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="mt-3 h-6 w-40" />
      </Card>
    );
  }

  if (!category) {
    return (
      <Card className="p-4">
        <p className="text-xs font-medium text-ink-muted">{title}</p>
        <p className="mt-2 text-sm text-ink-subtle">
          No category has a comparable previous month yet.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <p className="text-xs font-medium text-ink-muted">{title}</p>

      <div className="mt-2 flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-base"
          style={{ backgroundColor: `${category.color}1a` }}
        >
          {category.icon}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{category.name}</p>
          <p className="text-xs text-ink-muted">
            {formatMoney(category.previous_total)} → {formatMoney(category.total)}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p
            className={cn(
              "tabular text-sm font-semibold",
              tone === "negative" ? "text-negative" : "text-positive",
            )}
          >
            {formatMoneyDelta(category.delta)}
          </p>
          <p className="tabular text-xs text-ink-subtle">
            {formatPercent(category.percent, { signed: true })}
          </p>
        </div>
      </div>
    </Card>
  );
}

interface RankedMonthCardProps {
  title: string;
  month: TrendPoint | null;
  loading: boolean;
  tone: "positive" | "negative";
}

function RankedMonthCard({ title, month, loading, tone }: RankedMonthCardProps) {
  if (loading) {
    return (
      <Card className="p-4">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="mt-3 h-6 w-40" />
      </Card>
    );
  }

  if (!month) {
    return (
      <Card className="p-4">
        <p className="text-xs font-medium text-ink-muted">{title}</p>
        <p className="mt-2 text-sm text-ink-subtle">Not enough history yet.</p>
      </Card>
    );
  }

  const Icon = tone === "positive" ? Award : TrendingDown;
  const saved = month.savings >= 0;

  return (
    <Card className="p-4">
      <div className="flex items-start gap-2.5">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg",
            tone === "positive"
              ? "bg-positive-soft text-positive"
              : "bg-negative-soft text-negative",
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-ink-muted">{title}</p>
          <p className="mt-0.5 text-sm font-semibold text-ink">{month.label}</p>

          <p className="mt-1 text-xs text-ink-muted">
            {/*
              Ranking is by savings rate, so the rate is what is shown — the
              absolute amount alone would not explain why this month ranks here.
            */}
            {saved ? "Saved" : "Overspent by"}{" "}
            <span className="tabular font-medium text-ink">
              {formatMoney(Math.abs(month.savings))}
            </span>{" "}
            on {formatMoney(month.income)} income
          </p>

          <Badge tone={tone === "positive" ? "positive" : "negative"} className="mt-1.5">
            {formatPercent(month.savings_rate)} savings rate
          </Badge>
        </div>
      </div>
    </Card>
  );
}
