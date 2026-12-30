"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Field";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/States";
import { StatCards } from "@/components/dashboard/StatCards";
import { HealthBanner } from "@/components/dashboard/HealthBanner";
import { InsightsPanel } from "@/components/dashboard/InsightsPanel";
import { AnomalyList } from "@/components/analysis/AnomalyList";
import { CategoryBreakdownTable } from "@/components/analysis/CategoryBreakdownTable";
import { MonthlyComparisonTable } from "@/components/dashboard/MonthlyComparisonTable";
import { CategoryDonut } from "@/components/charts/CategoryDonut";
import { ExpenseTrendChart } from "@/components/charts/ExpenseTrendChart";
import { useCategoryReport, useMonthlyReport, useYearlyReport } from "@/hooks/useAnalytics";
import { useMonth } from "@/providers/MonthProvider";
import { formatMonthLabel, yearFromMonthKey } from "@/lib/dates";
import { formatDate, formatMoney, formatMoneyDelta, formatPercent } from "@/lib/format";
import { cn } from "@/lib/cn";

type Tab = "monthly" | "yearly" | "category";

const TABS: { value: Tab; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
  { value: "category", label: "Category" },
];

export default function ReportsPage() {
  const { month } = useMonth();
  const [tab, setTab] = useState<Tab>("monthly");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-ink">Reports</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Every figure here comes from the same calculations as your dashboard.
          </p>
        </div>

        <Button variant="secondary" onClick={() => window.print()} className="no-print shrink-0">
          <Printer className="size-4" aria-hidden="true" />
          Print
        </Button>
      </div>

      <div
        role="tablist"
        aria-label="Report type"
        className="no-print flex gap-1 rounded-lg border border-border bg-surface p-1"
      >
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={tab === item.value}
            onClick={() => setTab(item.value)}
            className={cn(
              "flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              tab === item.value
                ? "bg-brand-soft text-brand-ink"
                : "text-ink-muted hover:bg-surface-muted hover:text-ink",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "monthly" && <MonthlyReport month={month} />}
      {tab === "yearly" && <YearlyReport year={yearFromMonthKey(month)} />}
      {tab === "category" && <CategoryReport month={month} />}
    </div>
  );
}

/* ------------------------------------------------------------ Monthly */

function MonthlyReport({ month }: { month: string }) {
  const { data, isLoading, isError, refetch } = useMonthlyReport(month);

  if (isError) {
    return (
      <Card>
        <ErrorState onRetry={() => void refetch()} />
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="text-base font-semibold text-ink">{formatMonthLabel(month)}</h2>

      <StatCards
        summary={data?.summary}
        previousMonth={data?.comparison.previous_month}
        loading={isLoading}
      />
      <HealthBanner health={data?.health} loading={isLoading} />

      <div className="grid gap-4 lg:grid-cols-2">
        <CategoryDonut
          categories={data?.categories ?? []}
          total={data?.summary.expense ?? 0}
          loading={isLoading}
        />
        <ExpenseTrendChart data={data?.trend ?? []} loading={isLoading} subtitle="Last 6 months" />
      </div>

      <CategoryBreakdownTable categories={data?.categories} loading={isLoading} />

      <Card className="overflow-hidden">
        <CardHeader title="Top expenses" subtitle="The five largest single transactions" />
        {isLoading ? (
          <div className="space-y-2 p-5 pt-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-9 w-full" />
            ))}
          </div>
        ) : (data?.top_expenses ?? []).length === 0 ? (
          <EmptyState compact title="No expenses recorded this month" />
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {data?.top_expenses.map((expense) => (
              <li key={expense.id} className="flex items-center gap-3 px-5 py-2.5">
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-sm"
                  style={{ backgroundColor: `${expense.category.color}1a` }}
                >
                  {expense.category.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {expense.category.name}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {formatDate(expense.expense_date)}
                    {expense.note ? ` · ${expense.note}` : ""}
                  </p>
                </div>
                <span className="tabular shrink-0 text-sm font-semibold text-ink">
                  {formatMoney(expense.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <AnomalyList anomalies={data?.unusual_expenses} loading={isLoading} />
      <InsightsPanel insights={data?.insights} loading={isLoading} />
    </div>
  );
}

/* ------------------------------------------------------------- Yearly */

function YearlyReport({ year }: { year: number }) {
  const [selectedYear, setSelectedYear] = useState(year);
  const { data, isLoading, isError, refetch } = useYearlyReport(selectedYear);

  const yearOptions = Array.from({ length: 6 }, (_, index) => {
    const value = new Date().getFullYear() - index;
    return { value: String(value), label: String(value) };
  });

  if (isError) {
    return (
      <Card>
        <ErrorState onRetry={() => void refetch()} />
      </Card>
    );
  }

  const summary = data?.summary;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-base font-semibold text-ink">{selectedYear} annual report</h2>
        <Select
          label="Year"
          value={String(selectedYear)}
          onChange={(event) => setSelectedYear(Number(event.target.value))}
          options={yearOptions}
          className="no-print w-32"
        />
      </div>

      {!isLoading && data?.months_with_data === 0 ? (
        <Card>
          <EmptyState
            title={`Nothing recorded in ${selectedYear}`}
            message="Choose a different year, or start recording income and expenses."
          />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <YearStat label="Annual income" value={formatMoney(summary?.income)} loading={isLoading} />
            <YearStat label="Annual expenses" value={formatMoney(summary?.expense)} loading={isLoading} />
            <YearStat
              label="Annual savings"
              value={formatMoney(summary?.savings)}
              loading={isLoading}
              negative={(summary?.savings ?? 0) < 0}
            />
            <YearStat
              label="Savings rate"
              value={formatPercent(summary?.savings_rate ?? null)}
              loading={isLoading}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <YearStat
              label="Average monthly income"
              value={formatMoney(summary?.average_monthly_income)}
              loading={isLoading}
              hint={`Over ${data?.months_with_data ?? 0} months with data`}
            />
            <YearStat
              label="Average monthly expense"
              value={formatMoney(summary?.average_monthly_expense)}
              loading={isLoading}
              hint={`Over ${data?.months_with_data ?? 0} months with data`}
            />
            <YearStat
              label="Transactions"
              value={String(summary?.transactions ?? 0)}
              loading={isLoading}
            />
          </div>

          <ExpenseTrendChart
            data={data?.monthly ?? []}
            loading={isLoading}
            title="Monthly trend"
            subtitle={`${selectedYear} spending by month`}
          />

          <MonthlyComparisonTable
            history={data?.monthly}
            bestMonth={data?.best_month?.month ?? null}
            worstMonth={data?.worst_month?.month ?? null}
            loading={isLoading}
          />

          <Card className="overflow-hidden">
            <CardHeader title="Spending by category" subtitle={`Across ${selectedYear}`} />
            {isLoading ? (
              <div className="space-y-2 p-5 pt-4">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="h-9 w-full" />
                ))}
              </div>
            ) : (data?.categories ?? []).length === 0 ? (
              <EmptyState compact title="No spending recorded" />
            ) : (
              <>
              <ul className="mt-2 divide-y divide-border border-t border-border sm:hidden">
                {data?.categories.map((row) => (
                  <li key={row.id} className="flex items-center gap-3 px-5 py-3">
                    <span aria-hidden="true" className="text-lg">
                      {row.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{row.name}</p>
                      <p className="text-xs text-ink-muted">
                        {formatPercent(row.share)} · {row.active_months} active months
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="figure text-base font-semibold text-ink">
                        {formatMoney(row.total)}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {formatMoney(row.average_per_active_month)} / month
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full min-w-[32rem] text-sm">
                  <thead>
                    <tr className="border-y border-border text-left text-xs text-ink-muted">
                      <th scope="col" className="px-5 py-2.5 font-medium">Category</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-medium">Total</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-medium">Share</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-medium">Active months</th>
                      <th scope="col" className="px-5 py-2.5 text-right font-medium">Avg / active month</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.categories.map((row) => (
                      <tr key={row.id} className="border-b border-border last:border-0">
                        <td className="px-5 py-2.5">
                          <span className="flex items-center gap-2">
                            <span aria-hidden="true">{row.icon}</span>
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
                          {row.active_months}
                        </td>
                        <td className="tabular px-5 py-2.5 text-right text-ink-muted">
                          {formatMoney(row.average_per_active_month)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

function YearStat({
  label,
  value,
  loading,
  hint,
  negative = false,
}: {
  label: string;
  value: string;
  loading: boolean;
  hint?: string;
  negative?: boolean;
}) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      {loading ? (
        <Skeleton className="mt-2 h-6 w-24" />
      ) : (
        <p
          className={cn(
            "tabular mt-1.5 text-lg font-semibold sm:text-xl",
            negative ? "text-negative" : "text-ink",
          )}
        >
          {value}
        </p>
      )}
      {hint && <p className="mt-1 text-xs text-ink-subtle">{hint}</p>}
    </Card>
  );
}

/* ----------------------------------------------------------- Category */

function CategoryReport({ month }: { month: string }) {
  const { data, isLoading, isError, refetch } = useCategoryReport(month, 12);

  if (isError) {
    return (
      <Card>
        <ErrorState onRetry={() => void refetch()} />
      </Card>
    );
  }

  const rows = data?.categories ?? [];

  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold text-ink">
        Category report · last 12 months to {formatMonthLabel(month)}
      </h2>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="p-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="mt-3 h-12 w-full" />
            </Card>
          ))}
        </div>
      ) : rows.length === 0 ? (
        <Card>
          <EmptyState
            title="No spending in this window"
            message="Record some expenses to build a category history."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <Card key={row.category.id} className="p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl text-lg"
                  style={{ backgroundColor: `${row.category.color}1a` }}
                >
                  {row.category.icon}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-semibold text-ink">{row.category.name}</p>
                    {row.category.status === "inactive" && (
                      <Badge tone="neutral">Inactive</Badge>
                    )}
                  </div>
                  <p className="text-xs text-ink-muted">
                    {row.transactions} transaction{row.transactions === 1 ? "" : "s"} across{" "}
                    {row.active_months} month{row.active_months === 1 ? "" : "s"}
                  </p>
                </div>

                <div className="text-right">
                  <p className="tabular text-base font-semibold text-ink">
                    {formatMoney(row.total)}
                  </p>
                  <p className="tabular text-xs text-ink-subtle">
                    {formatPercent(row.share)} of all spending
                  </p>
                </div>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border pt-3 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-ink-subtle">This month</dt>
                  <dd className="tabular mt-0.5 font-medium text-ink">
                    {formatMoney(row.current_month)}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-subtle">Previous month</dt>
                  <dd className="tabular mt-0.5 font-medium text-ink">
                    {formatMoney(row.previous_month)}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-subtle">Change</dt>
                  <dd
                    className={cn(
                      "tabular mt-0.5 font-medium",
                      row.change === null
                        ? "text-ink-subtle"
                        : row.change > 0
                          ? "text-negative"
                          : "text-positive",
                    )}
                  >
                    {row.change === null ? "No prior data" : formatMoneyDelta(row.change)}
                    {row.change_percent !== null && (
                      <span className="ml-1 text-ink-subtle">
                        ({formatPercent(row.change_percent, { signed: true })})
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-subtle">Avg / active month</dt>
                  <dd className="tabular mt-0.5 font-medium text-ink">
                    {formatMoney(row.average_per_active_month)}
                  </dd>
                </div>
              </dl>

              {/* Sparkline: 12 months of this category at a glance. */}
              <MiniTrend series={row.series} color={row.category.color} />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function MiniTrend({
  series,
  color,
}: {
  series: { month: string; label: string; total: number }[];
  color: string;
}) {
  const max = Math.max(...series.map((point) => point.total), 1);

  return (
    <div className="mt-3 flex items-end gap-1" aria-hidden="true">
      {series.map((point) => (
        <div key={point.month} className="flex flex-1 flex-col items-center gap-1">
          <div
            className="w-full rounded-t"
            style={{
              // Minimum 2px so a zero month is still visible as a baseline tick.
              height: `${Math.max(2, (point.total / max) * 34)}px`,
              backgroundColor: point.total === 0 ? "#E6E8F0" : color,
              opacity: point.total === 0 ? 1 : 0.85,
            }}
            title={`${point.label}: ${formatMoney(point.total)}`}
          />
          <span className="text-[0.625rem] text-ink-subtle">{point.label.slice(0, 1)}</span>
        </div>
      ))}
    </div>
  );
}
