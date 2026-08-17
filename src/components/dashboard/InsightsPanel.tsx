"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, CircleAlert, Info, Lightbulb } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, Skeleton } from "@/components/ui/States";
import { cn } from "@/lib/cn";
import type { InsightItem, InsightSeverity } from "@/types/analysis";

const SEVERITY_STYLES: Record<
  InsightSeverity,
  { icon: typeof Info; chip: string; label: string }
> = {
  critical: { icon: CircleAlert, chip: "bg-negative-soft text-negative", label: "Needs attention" },
  warning: { icon: AlertTriangle, chip: "bg-warning-soft text-warning", label: "Watch" },
  positive: { icon: CheckCircle2, chip: "bg-positive-soft text-positive", label: "Good" },
  info: { icon: Info, chip: "bg-info-soft text-info", label: "Note" },
};

const INITIAL_LIMIT = 6;

interface Props {
  insights?: InsightItem[];
  loading?: boolean;
}

/**
 * Insights arrive already ranked by the backend (severity, then magnitude), so
 * this component only renders — it never decides what matters.
 */
export function InsightsPanel({ insights, loading = false }: Props) {
  const [expanded, setExpanded] = useState(false);

  const items = insights ?? [];
  const visible = expanded ? items : items.slice(0, INITIAL_LIMIT);

  return (
    <Card>
      <CardHeader
        title="Financial insights"
        subtitle={items.length > 0 ? `${items.length} findings this month` : undefined}
      />

      <div className="p-5 pt-4">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            compact
            icon={<Lightbulb className="size-5" aria-hidden="true" />}
            title="No insights yet"
            message="Insights appear once there is enough recorded activity to compare against."
          />
        ) : (
          <>
            <ul className="space-y-2">
              {visible.map((insight) => {
                const style = SEVERITY_STYLES[insight.severity];
                const Icon = style.icon;

                return (
                  <li
                    key={`${insight.code}-${insight.title}`}
                    className="flex items-start gap-2.5 rounded-lg border border-border p-3"
                  >
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-lg",
                        style.chip,
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink">{insight.title}</p>
                      <p className="mt-0.5 text-sm text-ink-muted">{insight.message}</p>
                    </div>

                    {/* Severity is stated in words, not only in colour. */}
                    <span className="sr-only">{style.label}</span>
                  </li>
                );
              })}
            </ul>

            {items.length > INITIAL_LIMIT && (
              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                className="mt-3 text-sm font-medium text-brand hover:underline"
              >
                {expanded ? "Show fewer" : `Show all ${items.length} insights`}
              </button>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
