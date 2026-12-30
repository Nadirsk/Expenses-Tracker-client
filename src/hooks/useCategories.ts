"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys, TRANSACTION_DEPENDENT_KEYS } from "@/lib/queryKeys";
import type { Category, CategoryStatus } from "@/types/models";

interface CategoryFilters {
  status?: CategoryStatus | "all";
  withUsage?: boolean;
}

export function useCategories(filters: CategoryFilters = {}) {
  const { status = "active", withUsage = false } = filters;

  return useQuery({
    queryKey: queryKeys.categories.list({ status, withUsage }),
    queryFn: () =>
      api.get<Category[]>("/categories", {
        status,
        with_usage: withUsage ? 1 : undefined,
      }),
    // Categories change rarely and gate the expense form, so they are kept
    // warm for longer than transactional data.
    staleTime: 5 * 60_000,
  });
}

export interface CategoryPayload {
  name: string;
  spending_type?: "need" | "want";
  icon?: string;
  color?: string;
}

/** Invalidate categories plus everything that renders a category name/colour. */
function useCategoryInvalidation() {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    for (const key of TRANSACTION_DEPENDENT_KEYS) {
      void queryClient.invalidateQueries({ queryKey: key });
    }
    void queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all });
  };
}

export function useCreateCategory() {
  const invalidate = useCategoryInvalidation();

  return useMutation({
    mutationFn: (payload: CategoryPayload) => api.post<Category>("/categories", payload),
    onSuccess: invalidate,
  });
}

export function useUpdateCategory() {
  const invalidate = useCategoryInvalidation();

  return useMutation({
    mutationFn: ({ id, ...payload }: CategoryPayload & { id: number }) =>
      api.put<Category>(`/categories/${id}`, payload),
    onSuccess: invalidate,
  });
}

export function useUpdateCategoryStatus() {
  const invalidate = useCategoryInvalidation();

  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: CategoryStatus }) =>
      api.patch<Category>(`/categories/${id}/status`, { status }),
    onSuccess: invalidate,
  });
}

export function useDeleteCategory() {
  const invalidate = useCategoryInvalidation();

  return useMutation({
    mutationFn: (id: number) => api.delete(`/categories/${id}`),
    onSuccess: invalidate,
  });
}
