"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Select, TextArea } from "@/components/ui/Field";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { todayISO } from "@/lib/dates";
import { CURRENCY } from "@/lib/format";
import { useCategories } from "@/hooks/useCategories";
import { useCreateExpense, useUpdateExpense } from "@/hooks/useTransactions";
import { useToast } from "@/providers/ToastProvider";
import { PAYMENT_METHODS, type Expense, type PaymentMethod } from "@/types/models";

const LAST_METHOD_KEY = "finance:last-payment-method";

interface ExpenseFormProps {
  open: boolean;
  onClose: () => void;
  expense?: Expense | null;
  /** Date the form opens on when creating (defaults to today). */
  defaultDate?: string;
}

/**
 * The most-used form in the product. Design constraints, in order:
 *   1. category and amount must be reachable without scrolling
 *   2. date defaults to today, payment method remembers the last used
 *   3. only the note is genuinely optional-feeling — nothing else is added
 */
export function ExpenseForm({ open, onClose, expense, defaultDate }: ExpenseFormProps) {
  const isEditing = Boolean(expense);
  const toast = useToast();
  const createExpense = useCreateExpense();
  const updateExpense = useUpdateExpense();

  // When editing an expense whose category was since deactivated, the picker
  // must still contain that category or the form could not be saved.
  const { data: categories = [], isLoading: categoriesLoading } = useCategories({
    status: isEditing ? "all" : "active",
  });

  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [note, setNote] = useState("");
  const [isUnexpected, setIsUnexpected] = useState(false);
  const [isPaid, setIsPaid] = useState(true);
  const [isWasteful, setIsWasteful] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;

    if (expense) {
      setCategoryId(expense.category.id);
      setAmount(String(expense.amount));
      setDate(expense.expense_date);
      setMethod(expense.payment_method);
      setNote(expense.note ?? "");
      setIsUnexpected(expense.is_unexpected);
      setIsPaid(expense.is_paid);
      setIsWasteful(expense.is_wasteful);
    } else {
      setCategoryId(null);
      setAmount("");
      setDate(defaultDate ?? todayISO());
      // Households pay for most things the same way; remembering the last
      // method removes a decision from the common path.
      const remembered = window.localStorage.getItem(LAST_METHOD_KEY) as PaymentMethod | null;
      setMethod(
        remembered && PAYMENT_METHODS.some((option) => option.value === remembered)
          ? remembered
          : "cash",
      );
      setNote("");
      setIsUnexpected(false);
      setIsPaid(true);
      setIsWasteful(false);
    }
    setErrors({});
  }, [open, expense, defaultDate]);

  const activeCategories = useMemo(
    () => categories.filter((category) => category.status === "active" || category.id === categoryId),
    [categories, categoryId],
  );

  const pending = createExpense.isPending || updateExpense.isPending;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrors({});

    if (categoryId === null) {
      setErrors({ category_id: "Choose a category." });
      return;
    }

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrors({ amount: "Enter an amount greater than zero." });
      return;
    }

    const payload = {
      category_id: categoryId,
      amount: parsedAmount,
      expense_date: date,
      payment_method: method,
      note: note.trim() === "" ? null : note.trim(),
      is_unexpected: isUnexpected,
      is_paid: isPaid,
      is_wasteful: isWasteful,
    };

    try {
      if (expense) {
        await updateExpense.mutateAsync({ id: expense.id, ...payload });
        toast.success("Expense updated.");
      } else {
        await createExpense.mutateAsync(payload);
        window.localStorage.setItem(LAST_METHOD_KEY, method);
        toast.success("Expense added.");
      }
      onClose();
    } catch (error) {
      if (error instanceof ApiError && error.isValidation) {
        setErrors(
          Object.fromEntries(
            Object.entries(error.errors).map(([field, messages]) => [field, messages[0]]),
          ),
        );
      } else {
        toast.error(error instanceof ApiError ? error.message : "Could not save the expense.");
      }
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit expense" : "Add expense"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form="expense-form" loading={pending}>
            {isEditing ? "Save changes" : "Add expense"}
          </Button>
        </>
      }
    >
      <form id="expense-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          required
          prefix={CURRENCY.symbol}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          error={errors.amount}
          placeholder="0.00"
          className="text-base font-medium"
        />

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">
            Category <span className="text-negative">*</span>
          </legend>

          {categoriesLoading ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="skeleton h-16 rounded-lg" />
              ))}
            </div>
          ) : (
            // Chips rather than a dropdown: one tap instead of open-scroll-tap.
            <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
              {activeCategories.map((category) => {
                const selected = category.id === categoryId;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setCategoryId(category.id)}
                    aria-pressed={selected}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-lg border px-1 py-2 transition-colors",
                      selected
                        ? "border-brand bg-brand-soft"
                        : "border-border hover:bg-surface-muted",
                    )}
                    style={selected ? { borderColor: category.color } : undefined}
                  >
                    <span className="text-lg" aria-hidden="true">
                      {category.icon}
                    </span>
                    <span className="line-clamp-1 text-[0.6875rem] font-medium text-ink">
                      {category.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {errors.category_id && (
            <p className="mt-1.5 text-xs text-negative" role="alert">
              {errors.category_id}
            </p>
          )}
        </fieldset>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Date"
            type="date"
            required
            value={date}
            onChange={(event) => setDate(event.target.value)}
            error={errors.expense_date}
          />

          <Select
            label="Paid with"
            required
            value={method}
            onChange={(event) => setMethod(event.target.value as PaymentMethod)}
            error={errors.payment_method}
            options={PAYMENT_METHODS}
          />
        </div>

        <TextArea
          label="Note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          error={errors.note}
          hint="Optional — helpful when you look back at this month."
          maxLength={255}
          placeholder="e.g. August light bill"
          className="min-h-16"
        />

        <div className="space-y-3 rounded-lg border border-border p-3">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={isPaid}
              onChange={(event) => setIsPaid(event.target.checked)}
              className="mt-0.5 size-4"
            />
            <span>
              <span className="block text-sm font-medium text-ink">Paid ho gaya</span>
              <span className="block text-xs text-ink-muted">
                Fixed monthly bill pehle se add kar rahe ho to isko untick karo. Pay karne par
                &quot;Mark paid&quot; dabao, tabhi ye kharche me gina jayega.
              </span>
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={isUnexpected}
              onChange={(event) => setIsUnexpected(event.target.checked)}
              className="mt-0.5 size-4"
            />
            <span>
              <span className="block text-sm font-medium text-ink">
                Unexpected / repair kharcha
              </span>
              <span className="block text-xs text-ink-muted">
                Washing machine, fridge repair jaisa achanak kharcha. Category budget me nahi
                ginega.
              </span>
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={isWasteful}
              onChange={(event) => setIsWasteful(event.target.checked)}
              className="mt-0.5 size-4"
            />
            <span>
              <span className="block text-sm font-medium text-ink">Fizool tha / zaroorat nahi thi</span>
              <span className="block text-xs text-ink-muted">
                Baad me laga ki ye kharcha bekaar tha? Tick karo, app isko bachat ke mauke me
                dikhayega.
              </span>
            </span>
          </label>
        </div>
      </form>
    </Modal>
  );
}
