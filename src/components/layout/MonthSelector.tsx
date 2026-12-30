"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMonth } from "@/providers/MonthProvider";
import { formatMonthLabel, isCurrentMonth, isFutureMonth, shiftMonth } from "@/lib/dates";
import { cn } from "@/lib/cn";

/**
 * The app-wide month scope control.
 *
 * The "next" arrow is disabled once it would land in the future — there is no
 * data ahead of today, and an empty month reached by accident reads as a bug.
 */
export function MonthSelector({ className }: { className?: string }) {
  const { month, goToPreviousMonth, goToNextMonth, resetToCurrentMonth } = useMonth();

  const nextDisabled = isFutureMonth(shiftMonth(month, 1));
  const showTodayShortcut = !isCurrentMonth(month);

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <button
        type="button"
        onClick={goToPreviousMonth}
        aria-label="Previous month"
        className="flex size-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>

      <div className="min-w-[7.25rem] text-center sm:min-w-[9.5rem]">
        <p className="text-sm font-semibold text-ink" aria-live="polite">
          {formatMonthLabel(month)}
        </p>
      </div>

      <button
        type="button"
        onClick={goToNextMonth}
        disabled={nextDisabled}
        aria-label="Next month"
        className="flex size-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>

      {showTodayShortcut && (
        <button
          type="button"
          onClick={resetToCurrentMonth}
          className="ml-1 hidden rounded-lg px-2 py-1 text-xs font-medium text-brand transition-colors hover:bg-brand-soft sm:block"
        >
          This month
        </button>
      )}
    </div>
  );
}
