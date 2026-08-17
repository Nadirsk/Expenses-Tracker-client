"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { MonthKey } from "@/lib/dates";
import type {
  CategoryReportData,
  ComparisonData,
  DashboardData,
  MonthlyAnalysisData,
  MonthlyReportData,
  YearlyReportData,
} from "@/types/analysis";

/**
 * All analytical reads.
 *
 * Each is a single request returning a fully-computed payload — the components
 * that consume these never derive a financial figure of their own.
 */

export function useDashboard(month: MonthKey) {
  return useQuery({
    queryKey: queryKeys.dashboard.month(month),
    queryFn: () => api.get<DashboardData>("/dashboard", { month }),
    // Keep the previous month's dashboard on screen while the next loads, so
    // switching months does not blank the page.
    placeholderData: (previous) => previous,
  });
}

export function useMonthlyAnalysis(month: MonthKey) {
  return useQuery({
    queryKey: queryKeys.analysis.monthly(month),
    queryFn: () => api.get<MonthlyAnalysisData>("/analysis/monthly", { month }),
    placeholderData: (previous) => previous,
  });
}

export function useComparison(month: MonthKey, months = 12) {
  return useQuery({
    queryKey: queryKeys.analysis.comparison(month, months),
    queryFn: () => api.get<ComparisonData>("/analysis/comparison", { month, months }),
    placeholderData: (previous) => previous,
  });
}

export function useMonthlyReport(month: MonthKey) {
  return useQuery({
    queryKey: queryKeys.reports.monthly(month),
    queryFn: () => api.get<MonthlyReportData>("/reports/monthly", { month }),
    placeholderData: (previous) => previous,
  });
}

export function useYearlyReport(year: number) {
  return useQuery({
    queryKey: queryKeys.reports.yearly(year),
    queryFn: () => api.get<YearlyReportData>("/reports/yearly", { year }),
    placeholderData: (previous) => previous,
  });
}

export function useCategoryReport(month: MonthKey, months = 12, categoryId: number | null = null) {
  return useQuery({
    queryKey: queryKeys.reports.category(categoryId, months),
    queryFn: () =>
      api.get<CategoryReportData>("/reports/category", {
        month,
        months,
        category_id: categoryId ?? undefined,
      }),
    placeholderData: (previous) => previous,
  });
}
