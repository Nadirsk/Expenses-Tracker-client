"use client";

import { AlertTriangle, CheckCircle2, CircleAlert, Info } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/States";
import { cn } from "@/lib/cn";
import { formatPercent } from "@/lib/format";
import type { Health } from "@/types/analysis";

const TONE_STYLES = {
  positive: {
    card: "border-positive/25 bg-positive-soft",
    text: "text-positive-ink",
    bar: "bg-positive",
    Icon: CheckCircle2,
  },
  warning: {
    card: "border-warning/25 bg-warning-soft",
    text: "text-warning-ink",
    bar: "bg-warning",
    Icon: AlertTriangle,
  },
  negative: {
    card: "border-negative/25 bg-negative-soft",
    text: "text-negative-ink",
    bar: "bg-negative",
    Icon: CircleAlert,
  },
  neutral: {
    card: "border-border bg-surface-muted",
    text: "text-ink-muted",
    bar: "bg-ink-subtle",
    Icon: Info,
  },
} as const;

/**
 * The month's verdict.
 *
 * Status is carried by an icon and a written label as well as colour, so the
 * meaning survives for colourblind readers and in forced-colors mode.
 */
export function HealthBanner({ health, loading = false }: { health?: Health; loading?: boolean }) {
  if (loading || !health) {
    return (
      <Card className="p-4">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="mt-2 h-3 w-full max-w-md" />
      </Card>
    );
  }

  const style = TONE_STYLES[health.tone];
  const { Icon } = style;

  // The meter is capped at 100% width; the number beside it carries the
  // overshoot so an overspending month is not visually clipped into looking fine.
  const meterWidth =
    health.expense_ratio === null ? 0 : Math.min(100, Math.max(0, health.expense_ratio));

  return (
    <Card className={cn("border p-4", style.card)}>
      <div className="flex items-start gap-3">
        <Icon className={cn("mt-0.5 size-5 shrink-0", style.text)} aria-hidden="true" />

        <div className="min-w-0 flex-1">
          <p className={cn("text-sm font-semibold", style.text)}>{health.label}</p>
          <p className="mt-0.5 text-sm text-ink-muted">{health.message}</p>

          {health.expense_ratio !== null && (
            <div className="mt-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-muted">Income used</span>
                <span className={cn("tabular font-semibold", style.text)}>
                  {formatPercent(health.expense_ratio)}
                </span>
              </div>
              <div
                className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface"
                role="progressbar"
                aria-valuenow={Math.round(health.expense_ratio)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Percentage of income spent"
              >
                <div
                  className={cn("h-full rounded-full transition-all", style.bar)}
                  style={{ width: `${meterWidth}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
