import type { Expense } from "./models";

/** Shapes returned by the dashboard, analysis and report endpoints. */

export interface MonthlySummary {
  income: number;
  expense: number;
  remaining: number;
  savings: number;
  /** Null when income is zero — the rate is undefined, not zero. */
  savings_rate: number | null;
  expense_ratio: number | null;
  transactions: number;
  expense_transactions: number;
  income_transactions: number;
}

export type HealthStatus =
  | "healthy"
  | "watch"
  | "overspending"
  | "no_income"
  | "no_data";

export interface Health {
  status: HealthStatus;
  label: string;
  tone: "positive" | "warning" | "negative" | "neutral";
  expense_ratio: number | null;
  message: string;
}

export interface DeltaValue {
  value: number;
  baseline: number;
  delta: number;
  /** Null when the baseline is zero — no percentage exists. */
  percent: number | null;
  is_new: boolean;
}

export interface BaselineComparison {
  key: string;
  label: string;
  /** How many months the average actually covers. Shown in the UI. */
  months_used: number;
  income: number;
  expense: number;
  savings: number;
  available: boolean;
  changes: {
    income: DeltaValue | null;
    expense: DeltaValue | null;
    savings: DeltaValue | null;
  };
}

export interface CategoryBreakdown {
  id: number;
  name: string;
  icon: string;
  color: string;
  total: number;
  transactions: number;
  share: number | null;
  previous_total: number | null;
  delta: number | null;
  percent: number | null;
  is_new: boolean;
}

export type AnomalySeverity =
  | "high"
  | "unusual"
  | "potential"
  | "improvement"
  | "info";

export interface AnomalyItem {
  type:
    | "category_increase"
    | "category_decrease"
    | "one_time_expense"
    | "new_category_spending";
  severity: AnomalySeverity;
  category: { id: number; name: string; icon: string; color: string };
  current: number;
  baseline: number;
  baseline_label: string;
  baseline_months: number;
  delta: number;
  percent: number | null;
  message: string;
  largest_expense: number | null;
  largest_expense_note: string | null;
}

export type InsightSeverity = "critical" | "warning" | "positive" | "info";

export interface InsightItem {
  code: string;
  severity: InsightSeverity;
  title: string;
  message: string;
  value: number | null;
  meta: Record<string, unknown> | null;
}

export interface TrendPoint {
  month: string;
  label: string;
  short_label: string;
  income: number;
  expense: number;
  savings: number;
  savings_rate: number | null;
  transactions: number;
}

export interface HistoryPoint extends TrendPoint {
  health: Health;
}

export interface LargestExpense {
  id: number;
  amount: number;
  note: string | null;
  expense_date: string;
  payment_method: string;
  category: { id: number; name: string; icon: string; color: string };
}

export interface DashboardData {
  month: string;
  month_label: string;
  currency: { code: string; symbol: string; locale: string; decimals: number };
  summary: MonthlySummary;
  health: Health;
  comparison: {
    previous_month: BaselineComparison;
    average_3m: BaselineComparison;
    average_6m: BaselineComparison;
  };
  categories: CategoryBreakdown[];
  top_category: CategoryBreakdown | null;
  largest_expense: LargestExpense | null;
  anomalies: AnomalyItem[];
  insights: InsightItem[];
  trend: TrendPoint[];
  recent_expenses: Expense[];
}

export interface MonthlyAnalysisData {
  month: string;
  month_label: string;
  summary: MonthlySummary;
  health: Health;
  categories: CategoryBreakdown[];
  top_category: CategoryBreakdown | null;
  largest_expense: LargestExpense | null;
  baselines: {
    previous_month: BaselineComparison;
    average_3m: BaselineComparison;
    average_6m: BaselineComparison;
  };
  anomalies: AnomalyItem[];
  insights: InsightItem[];
  trend: TrendPoint[];
}

export interface ComparisonData {
  month: string;
  month_label: string;
  summary: MonthlySummary;
  baselines: {
    previous_month: BaselineComparison;
    average_3m: BaselineComparison;
    average_6m: BaselineComparison;
  };
  category_movement: {
    rows: CategoryBreakdown[];
    largest_increase: CategoryBreakdown | null;
    largest_decrease: CategoryBreakdown | null;
  };
  history: HistoryPoint[];
  best_month: TrendPoint | null;
  worst_month: TrendPoint | null;
}

export interface MonthlyReportData extends MonthlyAnalysisData {
  top_expenses: Expense[];
  unusual_expenses: AnomalyItem[];
  comparison: {
    previous_month: BaselineComparison;
    average_3m: BaselineComparison;
    average_6m: BaselineComparison;
  };
}

export interface YearlyReportData {
  year: number;
  months_with_data: number;
  summary: {
    income: number;
    expense: number;
    savings: number;
    savings_rate: number | null;
    average_monthly_income: number;
    average_monthly_expense: number;
    average_monthly_savings: number;
    transactions: number;
  };
  best_month: TrendPoint | null;
  worst_month: TrendPoint | null;
  monthly: HistoryPoint[];
  categories: {
    id: number;
    name: string;
    icon: string;
    color: string;
    total: number;
    transactions: number;
    active_months: number;
    average_per_active_month: number;
    share: number | null;
  }[];
}

export interface CategoryReportRow {
  category: { id: number; name: string; icon: string; color: string; status: string };
  total: number;
  transactions: number;
  active_months: number;
  average_per_active_month: number;
  share: number | null;
  current_month: number;
  previous_month: number | null;
  change: number | null;
  change_percent: number | null;
  series: { month: string; label: string; total: number }[];
}

export interface CategoryReportData {
  month: string;
  months: number;
  overall_total: number;
  categories: CategoryReportRow[];
}
