"use client";

import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Receipt, Search, Trash2, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/States";
import { ExpenseForm } from "@/components/expenses/ExpenseForm";
import { useCategories } from "@/hooks/useCategories";
import {
  useDeleteExpense,
  useExpenses,
  type SortKey,
  type TransactionListMeta,
} from "@/hooks/useTransactions";
import { useMonth } from "@/providers/MonthProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiError } from "@/lib/api";
import { formatDate, formatMoney, truncate } from "@/lib/format";
import { formatMonthLabel, isCurrentMonth, todayISO } from "@/lib/dates";
import { PAYMENT_METHODS, type Expense, type PaymentMethod } from "@/types/models";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "-date", label: "Newest first" },
  { value: "date", label: "Oldest first" },
  { value: "-amount", label: "Highest amount" },
  { value: "amount", label: "Lowest amount" },
];

export default function ExpensesPage() {
  const { month } = useMonth();
  const toast = useToast();

  const [categoryId, setCategoryId] = useState<number | "">("");
  const [method, setMethod] = useState<PaymentMethod | "">("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("-date");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);

  // Debounce the note search so typing does not fire a request per keystroke.
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  // Any filter change invalidates the current page number.
  useEffect(() => {
    setPage(1);
  }, [month, categoryId, method, debouncedSearch, sort]);

  const { data: categories = [] } = useCategories({ status: "all" });
  const { data, isLoading, isError, isPlaceholderData, refetch } = useExpenses({
    month,
    category_id: categoryId,
    payment_method: method,
    q: debouncedSearch,
    sort,
    page,
  });

  const deleteExpense = useDeleteExpense();

  const meta = data?.meta as TransactionListMeta | undefined;
  const expenses = data?.items ?? [];
  const hasFilters = categoryId !== "" || method !== "" || debouncedSearch !== "";

  const categoryOptions = useMemo(
    () => [
      { value: "", label: "All categories" },
      ...categories.map((category) => ({
        value: String(category.id),
        label: category.name,
      })),
    ],
    [categories],
  );

  const clearFilters = () => {
    setCategoryId("");
    setMethod("");
    setSearch("");
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteExpense.mutateAsync(pendingDelete.id);
      toast.success("Expense deleted.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not delete the expense.");
    } finally {
      setPendingDelete(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink">Expenses</h1>
          <p className="mt-0.5 text-sm text-ink-muted">{formatMonthLabel(month)}</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="shrink-0"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Add expense</span>
        </Button>
      </div>

      {/* Filtered total sits above the filters so it is obviously tied to them. */}
      <Card className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div>
          <p className="text-xs text-ink-muted">
            {hasFilters ? "Filtered total" : "Total this month"}
          </p>
          <p className="tabular text-2xl font-semibold text-ink">
            {isLoading ? <Skeleton className="h-7 w-28" /> : formatMoney(meta?.total_amount ?? 0)}
          </p>
        </div>
        <p className="text-sm text-ink-muted">
          {meta?.total ?? 0} transaction{(meta?.total ?? 0) === 1 ? "" : "s"}
        </p>
      </Card>

      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Search notes"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="e.g. light bill"
          />
          <Select
            label="Category"
            value={String(categoryId)}
            onChange={(event) =>
              setCategoryId(event.target.value === "" ? "" : Number(event.target.value))
            }
            options={categoryOptions}
          />
          <Select
            label="Payment method"
            value={method}
            onChange={(event) => setMethod(event.target.value as PaymentMethod | "")}
            options={[{ value: "", label: "All methods" }, ...PAYMENT_METHODS]}
          />
          <Select
            label="Sort by"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            options={SORT_OPTIONS}
          />
        </div>

        {hasFilters && (
          <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="size-3.5" aria-hidden="true" />
              Clear filters
            </Button>
          </div>
        )}
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : expenses.length === 0 ? (
          <EmptyState
            icon={hasFilters ? <Search className="size-5" /> : <Receipt className="size-5" />}
            title={hasFilters ? "No matching expenses" : "No expenses this month"}
            message={
              hasFilters
                ? "Try clearing a filter or choosing a different month."
                : `Nothing recorded for ${formatMonthLabel(month)} yet. Add your first expense to start tracking.`
            }
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    setEditing(null);
                    setFormOpen(true);
                  }}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add expense
                </Button>
              )
            }
          />
        ) : (
          <>
            <div
              className={
                isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"
              }
            >
              {/* Desktop table */}
              <table className="hidden w-full sm:table">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-ink-muted">
                    <th scope="col" className="px-5 py-2.5 font-medium">Category</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Note</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Date</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Method</th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">Amount</th>
                    <th scope="col" className="px-5 py-2.5">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((expense) => (
                    <tr key={expense.id} className="border-b border-border last:border-0">
                      <td className="px-5 py-3">
                        <span className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="flex size-7 items-center justify-center rounded-lg text-sm"
                            style={{ backgroundColor: `${expense.category.color}1a` }}
                          >
                            {expense.category.icon}
                          </span>
                          <span className="text-sm font-medium text-ink">
                            {expense.category.name}
                          </span>
                        </span>
                      </td>
                      <td className="px-3 py-3 text-sm text-ink-muted">
                        {truncate(expense.note, 40) || "—"}
                      </td>
                      <td className="px-3 py-3 text-sm whitespace-nowrap text-ink-muted">
                        {formatDate(expense.expense_date)}
                      </td>
                      <td className="px-3 py-3 text-sm text-ink-muted">
                        {expense.payment_method_label}
                      </td>
                      <td className="tabular px-3 py-3 text-right text-sm font-semibold text-ink">
                        {formatMoney(expense.amount)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditing(expense);
                              setFormOpen(true);
                            }}
                            aria-label={`Edit ${expense.category.name} expense of ${formatMoney(expense.amount)}`}
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setPendingDelete(expense)}
                            aria-label={`Delete ${expense.category.name} expense of ${formatMoney(expense.amount)}`}
                            className="text-negative hover:bg-negative-soft"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Mobile cards */}
              <ul className="divide-y divide-border sm:hidden">
                {expenses.map((expense) => (
                  <li key={expense.id} className="flex items-center gap-3 px-4 py-3">
                    <span
                      aria-hidden="true"
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg text-base"
                      style={{ backgroundColor: `${expense.category.color}1a` }}
                    >
                      {expense.category.icon}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {expense.category.name}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {formatDate(expense.expense_date)} · {expense.payment_method_label}
                        {expense.note ? ` · ${truncate(expense.note, 22)}` : ""}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <span className="tabular text-sm font-semibold text-ink">
                        {formatMoney(expense.amount)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditing(expense);
                          setFormOpen(true);
                        }}
                        aria-label={`Edit ${expense.category.name} expense`}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setPendingDelete(expense)}
                        aria-label={`Delete ${expense.category.name} expense`}
                        className="text-negative"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {meta && (
              <Pagination
                page={meta.current_page}
                lastPage={meta.last_page}
                from={meta.from}
                to={meta.to}
                total={meta.total}
                onChange={setPage}
              />
            )}
          </>
        )}
      </Card>

      {/*
        Adding while viewing an older month should default to that month rather
        than to today, or the new expense would silently land outside the view
        the user is looking at.
      */}
      <ExpenseForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        expense={editing}
        defaultDate={isCurrentMonth(month) ? todayISO() : `${month}-01`}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this expense?"
        message={
          pendingDelete
            ? `${formatMoney(pendingDelete.amount)} in ${pendingDelete.category.name} on ${formatDate(pendingDelete.expense_date)} will be removed. This cannot be undone.`
            : ""
        }
        loading={deleteExpense.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
