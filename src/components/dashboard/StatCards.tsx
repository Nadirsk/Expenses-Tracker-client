"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/States";
import { cn } from "@/lib/cn";
import { EMPTY_VALUE, formatMoney, formatPercent } from "@/lib/format";
import type { BaselineComparison, MonthlySummary } from "@/types/analysis";

interface Props {
  summary?: MonthlySummary;
  previousMonth?: BaselineComparison;
  loading?: boolean;
}

/**
 * The four headline figures.
 *
 * Every one of them is computed on the server; nothing here derives a number.
 * A null savings rate renders as an em dash with an explanation — never as 0%,
 * which would assert something false about the household's finances.
 */
export function StatCards({ summary, previousMonth, loading = false }: Props) {
  if (loading || !summary) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="p-4">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-2.5 h-7 w-24" />
            <Skeleton className="mt-2 h-3 w-20" />
          </Card>
        ))}
      </div>
    );
  }

  const changes = previousMonth?.available ? previousMonth.changes : null;
  const savingsPositive = summary.savings >= 0;

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        label="Income"
        value={formatMoney(summary.income)}
        percent={changes?.income?.percent ?? null}
        comparedTo={previousMonth?.label}
        // More income is good.
        goodDirection="up"
      />

      <StatCard
        label="Expenses"
        value={formatMoney(summary.expense)}
        percent={changes?.expense?.percent ?? null}
        comparedTo={previousMonth?.label}
        goodDirection="down"
      />

      <StatCard
        label="Remaining"
        value={formatMoney(summary.remaining)}
        percent={changes?.savings?.percent ?? null}
        comparedTo={previousMonth?.label}
        goodDirection="up"
        valueTone={savingsPositive ? "default" : "negative"}
      />

      <StatCard
        label="Savings rate"
        value={formatPercent(summary.savings_rate)}
        hint={
          summary.savings_rate === null
            ? "Add income for this month to see your savings rate."
            : undefined
        }
        valueTone={
          summary.savings_rate === null
            ? "muted"
            : summary.savings_rate >= 0
              ? "default"
              : "negative"
        }
      />
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  percent?: number | null;
  comparedTo?: string;
  hint?: string;
  goodDirection?: "up" | "down";
  valueTone?: "default" | "negative" | "muted";
}

function StatCard({
  label,
  value,
  percent = null,
  comparedTo,
  hint,
  goodDirection,
  valueTone = "default",
}: StatCardProps) {
  const hasChange = percent !== null && Number.isFinite(percent);
  const rising = hasChange && percent > 0;
  const flat = hasChange && Math.abs(percent) < 0.05;

  /*
   * "Good" depends on the metric, not the direction: expenses rising is bad,
   * income rising is good. Colouring by direction alone would praise a
   * spending increase.
   */
  const tone = !hasChange || flat || !goodDirection
    ? "neutral"
    : (rising && goodDirection === "up") || (!rising && goodDirection === "down")
      ? "positive"
      : "negative";

  const Icon = flat ? Minus : rising ? ArrowUpRight : ArrowDownRight;

  return (
    <Card className="p-4">
      <p className="text-xs font-medium text-ink-muted">{label}</p>

      <p
        className={cn(
          "tabular mt-1.5 text-xl font-semibold sm:text-2xl",
          valueTone === "negative" && "text-negative",
          valueTone === "muted" && "text-ink-subtle",
          valueTone === "default" && "text-ink",
        )}
      >
        {value}
      </p>

      {hasChange ? (
        <p
          className={cn(
            "mt-1.5 flex items-center gap-1 text-xs",
            tone === "positive" && "text-positive",
            tone === "negative" && "text-negative",
            tone === "neutral" && "text-ink-subtle",
          )}
        >
          <Icon className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="tabular">{formatPercent(Math.abs(percent))}</span>
          {comparedTo && <span className="truncate text-ink-subtle">vs {comparedTo}</span>}
        </p>
      ) : (
        <p className="mt-1.5 text-xs text-ink-subtle">
          {hint ?? (comparedTo ? "No prior month to compare" : EMPTY_VALUE)}
        </p>
      )}
    </Card>
  );
}
