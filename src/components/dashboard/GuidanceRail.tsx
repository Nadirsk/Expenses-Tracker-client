"use client";

import Link from "next/link";
import { Check, Lightbulb } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/States";
import { useExpenses, useUpdateExpense } from "@/hooks/useTransactions";
import { usePlanning, type TipLevel } from "@/hooks/usePlanning";
import { useToast } from "@/providers/ToastProvider";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatDateShort, formatMoney } from "@/lib/format";
import type { MonthKey } from "@/lib/dates";

const DOT: Record<TipLevel, string> = {
  critical: "bg-negative",
  warning: "bg-warning",
  info: "bg-info",
  positive: "bg-positive",
};

/**
 * Right-hand rail on the dashboard: what is still to pay, and what to do next.
 * It sits beside the charts so guidance is visible without scrolling past them.
 */
export function GuidanceRail({ month }: { month: MonthKey }) {
  return (
    <aside className="order-2 min-w-0 space-y-4 lg:order-none lg:sticky lg:top-24 lg:self-start">
      <UpcomingBills month={month} />
      <Tips month={month} />
    </aside>
  );
}

function UpcomingBills({ month }: { month: MonthKey }) {
  const toast = useToast();
  const { data, isLoading } = useExpenses({ month, paid: "0", sort: "date", per_page: 50 });
  const update = useUpdateExpense();

  const bills = data?.items ?? [];
  const total = bills.reduce((sum, bill) => sum + bill.amount, 0);

  const markPaid = async (id: number, name: string) => {
    try {
      await update.mutateAsync({ id, is_paid: true });
      toast.success(`${name} paid mark ho gaya.`);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not mark as paid.");
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex items-baseline justify-between gap-3 px-5 pt-5">
        <h2 className="text-base font-semibold text-ink">Baaki bills</h2>
        {bills.length > 0 && (
          <span className="figure text-sm font-semibold text-warning-ink">{formatMoney(total)}</span>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2 p-5">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      ) : bills.length === 0 ? (
        <p className="px-5 pb-5 pt-2 text-sm text-ink-muted">
          Koi bill baaki nahi. Fixed kharche &quot;Paid ho gaya&quot; untick karke add karoge to
          yahan dikhenge.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-border border-t border-border">
          {bills.map((bill) => (
            <li key={bill.id} className="flex items-center gap-3 px-5 py-2.5">
              <span aria-hidden="true" className="text-base">
                {bill.category.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">
                  {bill.note || bill.category.name}
                </p>
                <p className="text-xs text-ink-muted">{formatDateShort(bill.expense_date)}</p>
              </div>
              <span className="figure text-sm font-semibold text-ink">
                {formatMoney(bill.amount)}
              </span>
              <button
                type="button"
                onClick={() => void markPaid(bill.id, bill.category.name)}
                disabled={update.isPending}
                aria-label={`Mark ${bill.category.name} as paid`}
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-positive transition-colors hover:border-positive hover:bg-positive-soft disabled:opacity-50"
              >
                <Check className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function Tips({ month }: { month: MonthKey }) {
  const { data, isLoading } = usePlanning(month);
  const tips = (data?.tips ?? []).slice(0, 4);

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 pt-5">
        <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
          <Lightbulb className="size-4 text-marigold" aria-hidden="true" />
          Aapke liye
        </h2>
        <Link href="/planning" className="text-sm font-medium text-brand hover:underline">
          Sab dekho
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-2 p-5">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-border border-t border-border">
          {tips.map((tip, index) => (
            <li
              key={tip.title}
              className={cn("flex gap-3 px-5 py-3", index >= 2 && "max-lg:hidden")}
            >
              <span
                aria-hidden="true"
                className={cn("mt-1.5 size-2 shrink-0 rounded-full", DOT[tip.level])}
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">{tip.title}</p>
                <p className="mt-0.5 text-sm text-ink-muted">{tip.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
