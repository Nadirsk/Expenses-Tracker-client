import type { MonthKey } from "./dates";

/**
 * Central query-key registry.
 *
 * Keys are hierarchical so a single mutation can invalidate everything it
 * affects. Adding an expense, for example, invalidates `expenses`, `dashboard`
 * and `analysis` in one call each — there is no chance of the dashboard
 * showing a stale total after a save.
 */
export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },

  meta: ["meta"] as const,

  categories: {
    all: ["categories"] as const,
    list: (filters: Record<string, unknown> = {}) => ["categories", "list", filters] as const,
  },

  incomes: {
    all: ["incomes"] as const,
    list: (filters: Record<string, unknown> = {}) => ["incomes", "list", filters] as const,
    detail: (id: number) => ["incomes", "detail", id] as const,
  },

  expenses: {
    all: ["expenses"] as const,
    list: (filters: Record<string, unknown> = {}) => ["expenses", "list", filters] as const,
    detail: (id: number) => ["expenses", "detail", id] as const,
  },

  dashboard: {
    all: ["dashboard"] as const,
    month: (month: MonthKey) => ["dashboard", month] as const,
  },

  analysis: {
    all: ["analysis"] as const,
    monthly: (month: MonthKey) => ["analysis", "monthly", month] as const,
    comparison: (month: MonthKey, months: number) =>
      ["analysis", "comparison", month, months] as const,
    category: (categoryId: number, months: number) =>
      ["analysis", "category", categoryId, months] as const,
    bestWorst: (year: number | "all") => ["analysis", "best-worst", year] as const,
  },

  planning: {
    all: ["planning"] as const,
    month: (month: MonthKey) => ["planning", month] as const,
  },

  reports: {
    all: ["reports"] as const,
    monthly: (month: MonthKey) => ["reports", "monthly", month] as const,
    yearly: (year: number) => ["reports", "yearly", year] as const,
    category: (categoryId: number | null, months: number) =>
      ["reports", "category", categoryId, months] as const,
  },
} as const;

/**
 * Everything that becomes stale when a transaction is created, edited or
 * deleted. Used by every income/expense mutation.
 */
export const TRANSACTION_DEPENDENT_KEYS = [
  queryKeys.dashboard.all,
  queryKeys.analysis.all,
  queryKeys.reports.all,
  queryKeys.planning.all,
] as const;
