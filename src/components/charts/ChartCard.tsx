"use client";

import { useState, type ReactNode } from "react";
import { BarChart3, Table2 } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, Skeleton } from "@/components/ui/States";
import { cn } from "@/lib/cn";

interface ChartCardProps {
  title: string;
  subtitle?: string;
  loading?: boolean;
  /** True when there is genuinely nothing to plot. */
  empty?: boolean;
  emptyMessage?: string;
  /**
   * The same data as a table. Required relief for the palette's low-contrast
   * steps, and the accessible fallback for anyone who cannot use the chart.
   */
  table?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  height?: number;
}

export function ChartCard({
  title,
  subtitle,
  loading = false,
  empty = false,
  emptyMessage = "There is nothing to chart for this month yet.",
  table,
  action,
  children,
  className,
  height = 240,
}: ChartCardProps) {
  const [view, setView] = useState<"chart" | "table">("chart");

  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader
        title={title}
        subtitle={subtitle}
        action={
          <div className="flex items-center gap-1.5">
            {action}
            {table && !empty && !loading && (
              <div
                role="group"
                aria-label="View as"
                className="flex rounded-lg border border-border p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setView("chart")}
                  aria-pressed={view === "chart"}
                  aria-label="View as chart"
                  className={cn(
                    "rounded-md p-1 transition-colors",
                    view === "chart"
                      ? "bg-brand-soft text-brand-ink"
                      : "text-ink-subtle hover:text-ink",
                  )}
                >
                  <BarChart3 className="size-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setView("table")}
                  aria-pressed={view === "table"}
                  aria-label="View as table"
                  className={cn(
                    "rounded-md p-1 transition-colors",
                    view === "table"
                      ? "bg-brand-soft text-brand-ink"
                      : "text-ink-subtle hover:text-ink",
                  )}
                >
                  <Table2 className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        }
      />

      <div className="flex-1 p-5 pt-4">
        {loading ? (
          <Skeleton className="w-full rounded-lg" style={{ height }} />
        ) : empty ? (
          <EmptyState compact title="Nothing to show yet" message={emptyMessage} />
        ) : view === "table" && table ? (
          <div className="overflow-x-auto">{table}</div>
        ) : (
          <div style={{ height }}>{children}</div>
        )}
      </div>
    </Card>
  );
}
