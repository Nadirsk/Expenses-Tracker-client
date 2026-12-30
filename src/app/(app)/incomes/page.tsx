"use client";

import { useEffect, useState } from "react";
import { Pencil, PiggyBank, Plus, Trash2, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/States";
import { IncomeForm } from "@/components/incomes/IncomeForm";
import {
  useDeleteIncome,
  useIncomes,
  type SortKey,
  type TransactionListMeta,
} from "@/hooks/useTransactions";
import { useMonth } from "@/providers/MonthProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiError } from "@/lib/api";
import { formatDate, formatMoney, truncate } from "@/lib/format";
import { formatMonthLabel, isCurrentMonth, todayISO } from "@/lib/dates";
import { INCOME_TYPES, type Income, type IncomeType } from "@/types/models";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "-date", label: "Newest first" },
  { value: "date", label: "Oldest first" },
  { value: "-amount", label: "Highest amount" },
  { value: "amount", label: "Lowest amount" },
];

export default function IncomesPage() {
  const { month } = useMonth();
  const toast = useToast();

  const [type, setType] = useState<IncomeType | "">("");
  const [sort, setSort] = useState<SortKey>("-date");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Income | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Income | null>(null);

  useEffect(() => {
    setPage(1);
  }, [month, type, sort]);

  const { data, isLoading, isError, isPlaceholderData, refetch } = useIncomes({
    month,
    income_type: type,
    sort,
    page,
  });

  const deleteIncome = useDeleteIncome();

  const meta = data?.meta as TransactionListMeta | undefined;
  const incomes = data?.items ?? [];
  const hasFilters = type !== "";

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteIncome.mutateAsync(pendingDelete.id);
      toast.success("Income deleted.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not delete the income.");
    } finally {
      setPendingDelete(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-ink">Income</h1>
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
          <span className="hidden sm:inline">Add income</span>
        </Button>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div>
          <p className="text-xs text-ink-muted">
            {hasFilters ? "Filtered total" : "Total this month"}
          </p>
          <div className="figure text-3xl font-semibold text-positive">
            {isLoading ? <Skeleton className="h-7 w-28" /> : formatMoney(meta?.total_amount ?? 0)}
          </div>
        </div>
        <p className="text-sm text-ink-muted">
          {meta?.total ?? 0} entr{(meta?.total ?? 0) === 1 ? "y" : "ies"}
        </p>
      </Card>

      <Card className="p-4">
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Income type"
            value={type}
            onChange={(event) => setType(event.target.value as IncomeType | "")}
            options={[{ value: "", label: "All types" }, ...INCOME_TYPES]}
          />
          <Select
            label="Sort by"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            options={SORT_OPTIONS}
          />
        </div>

        {hasFilters && (
          <div className="mt-3 border-t border-border pt-3">
            <Button variant="ghost" size="sm" onClick={() => setType("")}>
              <X className="size-3.5" aria-hidden="true" />
              Clear filter
            </Button>
          </div>
        )}
      </Card>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : incomes.length === 0 ? (
          <EmptyState
            icon={<PiggyBank className="size-5" aria-hidden="true" />}
            title={hasFilters ? "No matching income" : "No income this month"}
            message={
              hasFilters
                ? "Try a different type or month."
                : `Add your income for ${formatMonthLabel(month)} — savings and health can only be measured against it.`
            }
            action={
              <Button
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="size-4" aria-hidden="true" />
                Add income
              </Button>
            }
          />
        ) : (
          <>
            <ul
              className={`divide-y divide-border ${isPlaceholderData ? "opacity-60" : ""} transition-opacity`}
            >
              {incomes.map((income) => (
                <li key={income.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-positive-soft text-positive"
                  >
                    <PiggyBank className="size-4" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-ink">
                        {income.income_type_label}
                      </span>
                      {income.note && (
                        <Badge tone="neutral">{truncate(income.note, 28)}</Badge>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {formatDate(income.income_date)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <span className="tabular text-sm font-semibold text-positive">
                      {formatMoney(income.amount)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditing(income);
                        setFormOpen(true);
                      }}
                      aria-label={`Edit ${income.income_type_label} of ${formatMoney(income.amount)}`}
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setPendingDelete(income)}
                      aria-label={`Delete ${income.income_type_label} of ${formatMoney(income.amount)}`}
                      className="text-negative hover:bg-negative-soft"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>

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

      <IncomeForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        income={editing}
        defaultDate={isCurrentMonth(month) ? todayISO() : `${month}-01`}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this income?"
        message={
          pendingDelete
            ? `${formatMoney(pendingDelete.amount)} (${pendingDelete.income_type_label}) on ${formatDate(pendingDelete.income_date)} will be removed. This cannot be undone.`
            : ""
        }
        loading={deleteIncome.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
