"use client";

import { ExpenseForm } from "./ExpenseForm";
import { useMonth } from "@/providers/MonthProvider";
import { isCurrentMonth, todayISO } from "@/lib/dates";

/**
 * The globally-reachable "add expense" entry point (sidebar button on desktop,
 * header button on mobile).
 *
 * It is the same form the Expenses page uses rather than a reduced variant, so
 * there is exactly one place expense validation and defaults are defined.
 */
export function QuickAddExpense({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { month } = useMonth();

  return (
    <ExpenseForm
      open={open}
      onClose={onClose}
      defaultDate={isCurrentMonth(month) ? todayISO() : `${month}-01`}
    />
  );
}
