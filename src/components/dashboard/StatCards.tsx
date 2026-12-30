"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/States";
import { cn } from "@/lib/cn";
import { EMPTY_VALUE, formatMoney, formatPercent } from "@/lib/format";
import type { BaselineComparison, Health, MonthlySummary } from "@/types/analysis";

interface Props {
  summary?: MonthlySummary;
  previousMonth?: BaselineComparison;
  health?: Health;
  loading?: boolean;
}

/**
 * The four headline figures.
 *
 * Every one of them is computed on the server; nothing here derives a number.
 * A null savings rate renders as an em dash with an explanation — never as 0%,
 * which would assert something false about the household's finances.
 */
export function StatCards({ summary, previousMonth, health, loading = false }: Props) {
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

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <SavingsHero summary={summary} change={changes?.savings?.percent ?? null} health={health} />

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

    </div>
  );
}

function SavingsHero({
  summary,
  change,
  health,
}: {
  summary: MonthlySummary;
  change: number | null;
  health?: Health;
}) {
  const positive = summary.remaining >= 0;
  const rate = summary.savings_rate;

  return (
    <div className="relative col-span-2 overflow-hidden rounded-card bg-forest p-5 text-forest-ink sm:row-span-2 sm:p-7">
      <p className="text-sm font-medium text-forest-ink/80">
        {positive ? "Is mahine bachat" : "Is mahine ghata"}
      </p>
      <p
        className={cn(
          "figure mt-3 text-5xl font-semibold sm:text-6xl",
          positive ? "text-marigold" : "text-[#ff9a86]",
        )}
      >
        {formatMoney(summary.remaining)}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <span>
          <span className="figure text-lg font-semibold text-white">{formatPercent(rate)}</span>{" "}
          <span className="text-forest-ink/70">income ki saving</span>
        </span>
        {change !== null && Number.isFinite(change) && (
          <span className="text-forest-ink/70">
            pichle mahine se{" "}
            <span className="font-semibold text-white">
              {change >= 0 ? "+" : "-"}
              {formatPercent(Math.abs(change))}
            </span>
          </span>
        )}
      </div>

      {health && health.expense_ratio !== null && (
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-forest-ink/70">
            <span>
              Income ka {formatPercent(health.expense_ratio)} kharch hua · {health.label}
            </span>
          </div>
          <div
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuenow={Math.round(health.expense_ratio)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Percentage of income spent"
          >
            <div
              className={cn(
                "h-full rounded-full",
                health.expense_ratio > 100 ? "bg-[#ff9a86]" : "bg-marigold",
              )}
              style={{ width: `${Math.min(100, Math.max(0, health.expense_ratio))}%` }}
            />
          </div>
        </div>
      )}

      {rate === null && (
        <p className="mt-3 text-sm text-forest-ink/70">
          Is mahine ki income add karo, tabhi saving rate dikhega.
        </p>
      )}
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
    <Card className="p-5">
      <p className="text-sm font-medium text-ink-muted">{label}</p>

      <p
        className={cn(
          "figure mt-1.5 text-2xl font-semibold sm:text-3xl",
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
