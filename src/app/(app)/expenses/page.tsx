"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Pencil, Plus, Receipt, Search, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";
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
  useUpdateExpense,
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
  const [paid, setPaid] = useState<"0" | "1" | "">("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("-date");
  const [page, setPage] = useState(1);

  const [filtersOpen, setFiltersOpen] = useState(false);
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
  }, [month, categoryId, method, paid, debouncedSearch, sort]);

  const { data: categories = [] } = useCategories({ status: "all" });
  const { data, isLoading, isError, isPlaceholderData, refetch } = useExpenses({
    month,
    category_id: categoryId,
    payment_method: method,
    paid,
    q: debouncedSearch,
    sort,
    page,
  });

  const deleteExpense = useDeleteExpense();
  const updateExpense = useUpdateExpense();

  const markPaid = async (expense: Expense) => {
    try {
      await updateExpense.mutateAsync({ id: expense.id, is_paid: true });
      toast.success(`${expense.category.name} paid mark ho gaya.`);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not mark as paid.");
    }
  };

  const meta = data?.meta as TransactionListMeta | undefined;
  const expenses = useMemo(() => data?.items ?? [], [data?.items]);
  const hasFilters =
    categoryId !== "" || method !== "" || paid !== "" || debouncedSearch !== "";

  // Group by day so a month reads as a diary rather than a spreadsheet.
  const groups = useMemo(() => {
    const byDate = new Map<string, { date: string; total: number; items: Expense[] }>();
    for (const expense of expenses) {
      const group = byDate.get(expense.expense_date) ?? {
        date: expense.expense_date,
        total: 0,
        items: [],
      };
      group.total += expense.amount;
      group.items.push(expense);
      byDate.set(expense.expense_date, group);
    }
    return Array.from(byDate.values());
  }, [expenses]);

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
    setPaid("");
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
          <h1 className="text-3xl font-semibold text-ink">Expenses</h1>
          <p className="mt-0.5 text-sm text-ink-muted">{formatMonthLabel(month)}</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="shrink-0 max-sm:hidden"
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
          <div className="figure text-3xl font-semibold text-ink">
            {isLoading ? <Skeleton className="h-7 w-28" /> : formatMoney(meta?.total_amount ?? 0)}
          </div>
        </div>
        <p className="text-right text-sm text-ink-muted">
          {meta?.total ?? 0} transaction{(meta?.total ?? 0) === 1 ? "" : "s"}
          {(meta?.unpaid_amount ?? 0) > 0 && (
            <span className="block font-medium text-warning-ink">
              {formatMoney(meta?.unpaid_amount ?? 0)} abhi baaki
            </span>
          )}
        </p>
      </Card>

      <Card className="p-4">
        <div
          className={cn(
            "grid grid-cols-2 gap-3 lg:grid-cols-4 [&>*:first-child]:col-span-2 lg:[&>*:first-child]:col-span-1",
            // On phones only the search box shows until "More filters" is opened.
            !filtersOpen && "max-sm:[&>*:not(:first-child)]:hidden",
          )}
        >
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
            label="Status"
            value={paid}
            onChange={(event) => setPaid(event.target.value as "0" | "1" | "")}
            options={[
              { value: "", label: "All" },
              { value: "1", label: "Paid" },
              { value: "0", label: "Not paid yet" },
            ]}
          />
          <Select
            label="Sort by"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            options={SORT_OPTIONS}
          />
        </div>

        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          className="mt-3 text-sm font-medium text-brand sm:hidden"
        >
          {filtersOpen ? "Filters chhupao" : "Aur filters"}
        </button>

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
              {groups.map((group) => (
                <section key={group.date}>
                  <div className="flex items-baseline justify-between border-y border-border bg-surface-muted px-4 py-2 first:border-t-0 sm:px-5">
                    <h3 className="text-sm font-semibold text-ink">{formatDate(group.date)}</h3>
                    <span className="figure text-sm text-ink-muted">{formatMoney(group.total)}</span>
                  </div>
                  <ul className="divide-y divide-border">
                    {group.items.map((expense) => (
                      <ExpenseRow
                        key={expense.id}
                        expense={expense}
                        busy={updateExpense.isPending}
                        onMarkPaid={() => void markPaid(expense)}
                        onEdit={() => {
                          setEditing(expense);
                          setFormOpen(true);
                        }}
                        onDelete={() => setPendingDelete(expense)}
                      />
                    ))}
                  </ul>
                </section>
              ))}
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

function ExpenseRow({
  expense,
  busy,
  onMarkPaid,
  onEdit,
  onDelete,
}: {
  expense: Expense;
  busy: boolean;
  onMarkPaid: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <li
      className={cn(
        "flex items-center gap-3 px-4 py-3 sm:px-5",
        !expense.is_paid && "bg-warning-soft/50",
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-lg"
        style={{ backgroundColor: `${expense.category.color}1f` }}
      >
        {expense.category.icon}
      </span>

      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-ink">
          {expense.category.name}
          {!expense.is_paid && <Badge tone="warning">Not paid</Badge>}
          {expense.is_unexpected && <Badge tone="info">Unexpected</Badge>}
          {expense.is_wasteful && <Badge tone="negative">Fizool</Badge>}
        </p>
        <p className="truncate text-xs text-ink-muted">
          {expense.payment_method_label}
          {expense.note ? ` · ${truncate(expense.note, 48)}` : ""}
        </p>
      </div>

      <div className="flex shrink-0 flex-col items-end sm:flex-row sm:items-center sm:gap-2">
      <span className="figure text-base font-semibold text-ink">
        {formatMoney(expense.amount)}
      </span>

      <div className="-mr-2 flex items-center sm:mr-0">
        {!expense.is_paid && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onMarkPaid}
            disabled={busy}
            aria-label={`Mark ${expense.category.name} as paid`}
            className="text-positive hover:bg-positive-soft"
          >
            <Check className="size-4" aria-hidden="true" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onEdit}
          aria-label={`Edit ${expense.category.name} expense of ${formatMoney(expense.amount)}`}
        >
          <Pencil className="size-3.5" aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onDelete}
          aria-label={`Delete ${expense.category.name} expense of ${formatMoney(expense.amount)}`}
          className="text-negative hover:bg-negative-soft"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
      </div>
    </li>
  );
}
