"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Paginated } from "@/lib/api";
import { queryKeys, TRANSACTION_DEPENDENT_KEYS } from "@/lib/queryKeys";
import type { Expense, Income, IncomeType, PaymentMethod } from "@/types/models";
import type { MonthKey } from "@/lib/dates";

export type SortKey = "date" | "-date" | "amount" | "-amount";

/** Pagination meta plus the filtered-set total the API returns alongside it. */
export interface TransactionListMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number | null;
  to: number | null;
  total_amount: number;
  /** Planned bills in the filtered set that are not paid yet. */
  unpaid_amount?: number;
}

/**
 * Any income or expense mutation makes the dashboard, analysis and reports
 * stale. Invalidating them together is what stops the dashboard from showing
 * a total that disagrees with the list the user is looking at.
 */
function useTransactionInvalidation() {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all });
    void queryClient.invalidateQueries({ queryKey: queryKeys.incomes.all });
    for (const key of TRANSACTION_DEPENDENT_KEYS) {
      void queryClient.invalidateQueries({ queryKey: key });
    }
  };
}

/* --------------------------------------------------------------- Incomes */

export interface IncomeFilters {
  month?: MonthKey;
  income_type?: IncomeType | "";
  sort?: SortKey;
  page?: number;
  per_page?: number;
}

export interface IncomePayload {
  amount: number;
  income_type: IncomeType;
  income_date: string;
  note?: string | null;
}

export function useIncomes(filters: IncomeFilters) {
  return useQuery({
    queryKey: queryKeys.incomes.list({ ...filters }),
    queryFn: () => api.paginated<Income>("/incomes", { ...filters }),
    // Keeps the previous page visible while the next one loads, so paging does
    // not flash an empty table.
    placeholderData: (previous) => previous,
  });
}

export function useCreateIncome() {
  const invalidate = useTransactionInvalidation();
  return useMutation({
    mutationFn: (payload: IncomePayload) => api.post<Income>("/incomes", payload),
    onSuccess: invalidate,
  });
}

export function useUpdateIncome() {
  const invalidate = useTransactionInvalidation();
  return useMutation({
    mutationFn: ({ id, ...payload }: IncomePayload & { id: number }) =>
      api.put<Income>(`/incomes/${id}`, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteIncome() {
  const invalidate = useTransactionInvalidation();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/incomes/${id}`),
    onSuccess: invalidate,
  });
}

/* -------------------------------------------------------------- Expenses */

export interface ExpenseFilters {
  month?: MonthKey;
  category_id?: number | "";
  payment_method?: PaymentMethod | "";
  /** "1" = paid only, "0" = not paid yet, "" = all. */
  paid?: "0" | "1" | "";
  q?: string;
  sort?: SortKey;
  page?: number;
  per_page?: number;
}

export interface ExpensePayload {
  category_id: number;
  amount: number;
  expense_date: string;
  payment_method: PaymentMethod;
  note?: string | null;
  is_unexpected?: boolean;
  is_paid?: boolean;
}

export function useExpenses(filters: ExpenseFilters) {
  return useQuery({
    queryKey: queryKeys.expenses.list({ ...filters }),
    queryFn: () => api.paginated<Expense>("/expenses", { ...filters }),
    placeholderData: (previous) => previous,
  });
}

export function useCreateExpense() {
  const invalidate = useTransactionInvalidation();
  return useMutation({
    mutationFn: (payload: ExpensePayload) => api.post<Expense>("/expenses", payload),
    onSuccess: invalidate,
  });
}

export function useUpdateExpense() {
  const invalidate = useTransactionInvalidation();
  return useMutation({
    mutationFn: ({ id, ...payload }: Partial<ExpensePayload> & { id: number }) =>
      api.put<Expense>(`/expenses/${id}`, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteExpense() {
  const invalidate = useTransactionInvalidation();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/expenses/${id}`),
    onSuccess: invalidate,
  });
}

export type IncomeList = Paginated<Income>;
export type ExpenseList = Paginated<Expense>;
