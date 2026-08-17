"use client";

import Link from "next/link";
import { Receipt } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, Skeleton } from "@/components/ui/States";
import { formatDateShort, formatMoney, truncate } from "@/lib/format";
import type { Expense } from "@/types/models";

interface Props {
  expenses?: Expense[];
  month: string;
  loading?: boolean;
}

export function RecentExpenses({ expenses, month, loading = false }: Props) {
  const items = expenses ?? [];

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader
        title="Recent expenses"
        action={
          <Link
            href={`/expenses?month=${month}`}
            className="text-xs font-medium text-brand hover:underline"
          >
            View all
          </Link>
        }
      />

      {loading ? (
        <div className="space-y-2 p-5 pt-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          compact
          icon={<Receipt className="size-5" aria-hidden="true" />}
          title="No expenses yet"
          message="Expenses you record this month appear here."
        />
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {items.map((expense) => (
            <li key={expense.id} className="flex items-center gap-3 px-5 py-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-sm"
                style={{ backgroundColor: `${expense.category.color}1a` }}
              >
                {expense.category.icon}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{expense.category.name}</p>
                <p className="truncate text-xs text-ink-muted">
                  {formatDateShort(expense.expense_date)} · {expense.payment_method_label}
                  {expense.note ? ` · ${truncate(expense.note, 20)}` : ""}
                </p>
              </div>

              <span className="tabular shrink-0 text-sm font-semibold text-ink">
                {formatMoney(expense.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
