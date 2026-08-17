"use client";

import { ArrowDownRight, ArrowUpRight, PackageOpen, Sparkle } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { EmptyState, Skeleton } from "@/components/ui/States";
import { formatMoney, formatPercent } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { AnomalyItem, AnomalySeverity } from "@/types/analysis";

const SEVERITY: Record<AnomalySeverity, { label: string; tone: BadgeTone }> = {
  high: { label: "High increase", tone: "negative" },
  unusual: { label: "Unusual increase", tone: "warning" },
  potential: { label: "Potential increase", tone: "warning" },
  improvement: { label: "Improvement", tone: "positive" },
  info: { label: "Note", tone: "info" },
};

const TYPE_ICON = {
  category_increase: ArrowUpRight,
  category_decrease: ArrowDownRight,
  one_time_expense: PackageOpen,
  new_category_spending: Sparkle,
} as const;

interface Props {
  anomalies?: AnomalyItem[];
  loading?: boolean;
}

/**
 * Unusual spending.
 *
 * Every row states the baseline it was measured against and how many months
 * that baseline covers — a finding without a stated comparison is not a
 * finding, it is an assertion.
 */
export function AnomalyList({ anomalies, loading = false }: Props) {
  const items = anomalies ?? [];

  return (
    <Card>
      <CardHeader
        title="Unusual spending"
        subtitle="Measured against your own recent averages"
      />

      <div className="p-5 pt-4">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            compact
            title="Nothing unusual this month"
            message="Your spending is in line with your recent averages in every category."
          />
        ) : (
          <ul className="space-y-2.5">
            {items.map((anomaly, index) => {
              const severity = SEVERITY[anomaly.severity];
              const Icon = TYPE_ICON[anomaly.type];

              return (
                <li
                  key={`${anomaly.category.id}-${anomaly.type}-${index}`}
                  className="rounded-lg border border-border p-3"
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg text-base"
                      style={{ backgroundColor: `${anomaly.category.color}1a` }}
                    >
                      {anomaly.category.icon}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-medium text-ink">
                          {anomaly.category.name}
                        </span>
                        <Badge tone={severity.tone}>
                          <Icon className="size-3" aria-hidden="true" />
                          {severity.label}
                        </Badge>
                      </div>

                      <p className="mt-1 text-sm text-ink-muted">{anomaly.message}</p>

                      {/* The comparison itself, stated explicitly. */}
                      <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                        <div className="flex gap-1">
                          <dt className="text-ink-subtle">This month</dt>
                          <dd className="tabular font-medium text-ink">
                            {formatMoney(anomaly.current)}
                          </dd>
                        </div>

                        {anomaly.baseline_months > 0 && (
                          <div className="flex gap-1">
                            <dt className="text-ink-subtle">
                              {anomaly.baseline_label}
                              {anomaly.baseline_months < 3 && ` (${anomaly.baseline_months} mo)`}
                            </dt>
                            <dd className="tabular font-medium text-ink">
                              {formatMoney(anomaly.baseline)}
                            </dd>
                          </div>
                        )}

                        {anomaly.percent !== null && (
                          <div className="flex gap-1">
                            <dt className="text-ink-subtle">Change</dt>
                            <dd
                              className={cn(
                                "tabular font-medium",
                                anomaly.delta >= 0 ? "text-negative" : "text-positive",
                              )}
                            >
                              {formatPercent(anomaly.percent, { signed: true })}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Card>
  );
}
