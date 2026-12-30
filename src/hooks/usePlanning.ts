"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { MonthKey } from "@/lib/dates";

export type TipLevel = "critical" | "warning" | "info" | "positive";
export type BudgetStatus = "none" | "ok" | "warning" | "over";

export interface PlanningBudgetRow {
  category_id: number;
  name: string;
  icon: string;
  color: string;
  budget: number | null;
  spent: number;
  remaining: number | null;
  percent: number | null;
  status: BudgetStatus;
}

export interface PlanningData {
  month: string;
  month_label: string;
  income: number;
  total_expense: number;
  regular_expense: number;
  unexpected_expense: number;
  upcoming_unpaid: number;
  upcoming_unpaid_count: number;
  savings_after_upcoming: number;
  savings: number;
  savings_rate: number | null;
  savings_rate_guide: number;
  savings_target: number | null;
  savings_target_progress: number | null;
  budgets: PlanningBudgetRow[];
  emergency_fund: {
    balance: number;
    target: number;
    percent: number | null;
    months_covered: number | null;
    target_months: number;
  };
  unexpected: {
    last_12_months: number;
    suggested_monthly_set_aside: number;
    items: {
      id: number;
      note: string | null;
      amount: number;
      date: string;
      category: string | null;
      icon: string | null;
    }[];
  };
  split: {
    needs: number;
    wants: number;
    saved: number;
    needs_pct: number | null;
    wants_pct: number | null;
    saved_pct: number | null;
    guide: { needs: number; wants: number; saved: number };
  };
  opportunities: {
    wasteful_total: number;
    wasteful_items: {
      id: number;
      note: string | null;
      amount: number;
      date: string;
      category: string | null;
      icon: string | null;
    }[];
    over_average: {
      name: string;
      icon: string;
      spent: number;
      average: number;
      extra: number;
    }[];
    small_purchases: { name: string; icon: string; count: number; total: number; half: number }[];
    small_limit: number;
    wants_cut_20pct: number;
    potential_monthly_saving: number;
    potential_yearly_saving: number;
  };
  tips: { level: TipLevel; title: string; body: string }[];
}

export function usePlanning(month: MonthKey) {
  return useQuery({
    queryKey: queryKeys.planning.month(month),
    queryFn: () => api.get<PlanningData>("/planning", { month }),
    placeholderData: (previous) => previous,
  });
}

export function useSavePlanningSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { savings_target?: number | null; emergency_fund?: number }) =>
      api.put("/planning/settings", payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.planning.all }),
  });
}

export function useSaveBudget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { category_id: number; amount: number | null }) =>
      api.put("/planning/budget", payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.planning.all }),
  });
}
