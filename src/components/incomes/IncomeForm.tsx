"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Select, TextArea } from "@/components/ui/Field";
import { ApiError } from "@/lib/api";
import { todayISO } from "@/lib/dates";
import { CURRENCY } from "@/lib/format";
import { useCreateIncome, useUpdateIncome } from "@/hooks/useTransactions";
import { useToast } from "@/providers/ToastProvider";
import { INCOME_TYPES, type Income, type IncomeType } from "@/types/models";

interface IncomeFormProps {
  open: boolean;
  onClose: () => void;
  income?: Income | null;
  defaultDate?: string;
}

export function IncomeForm({ open, onClose, income, defaultDate }: IncomeFormProps) {
  const isEditing = Boolean(income);
  const toast = useToast();
  const createIncome = useCreateIncome();
  const updateIncome = useUpdateIncome();

  const [amount, setAmount] = useState("");
  const [type, setType] = useState<IncomeType>("salary");
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;

    if (income) {
      setAmount(String(income.amount));
      setType(income.income_type);
      setDate(income.income_date);
      setNote(income.note ?? "");
    } else {
      setAmount("");
      setType("salary");
      setDate(defaultDate ?? todayISO());
      setNote("");
    }
    setErrors({});
  }, [open, income, defaultDate]);

  const pending = createIncome.isPending || updateIncome.isPending;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrors({});

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrors({ amount: "Enter an amount greater than zero." });
      return;
    }

    const payload = {
      amount: parsedAmount,
      income_type: type,
      income_date: date,
      note: note.trim() === "" ? null : note.trim(),
    };

    try {
      if (income) {
        await updateIncome.mutateAsync({ id: income.id, ...payload });
        toast.success("Income updated.");
      } else {
        await createIncome.mutateAsync(payload);
        toast.success("Income added.");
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
        toast.error(error instanceof ApiError ? error.message : "Could not save the income.");
      }
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit income" : "Add income"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form="income-form" loading={pending}>
            {isEditing ? "Save changes" : "Add income"}
          </Button>
        </>
      }
    >
      <form id="income-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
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

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Type"
            required
            value={type}
            onChange={(event) => setType(event.target.value as IncomeType)}
            error={errors.income_type}
            options={INCOME_TYPES}
          />

          <Input
            label="Date"
            type="date"
            required
            value={date}
            onChange={(event) => setDate(event.target.value)}
            error={errors.income_date}
          />
        </div>

        <TextArea
          label="Note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          error={errors.note}
          hint="Optional."
          maxLength={255}
          placeholder="e.g. August salary"
          className="min-h-16"
        />
      </form>
    </Modal>
  );
}
