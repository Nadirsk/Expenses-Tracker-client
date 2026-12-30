"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { useCreateCategory, useUpdateCategory } from "@/hooks/useCategories";
import { useToast } from "@/providers/ToastProvider";
import type { Category } from "@/types/models";

const ICON_CHOICES = [
  "🏠", "💡", "💧", "🔥", "🛒", "📱", "🌐", "🚗",
  "🏥", "🎓", "🛍️", "🍽️", "🎬", "✈️", "📦", "🐕",
  "🎁", "💇", "🧾", "⚽", "🎵", "🔧", "👶", "💊",
];

const COLOR_CHOICES = [
  "#6366F1", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6",
  "#06B6D4", "#EC4899", "#F97316", "#14B8A6", "#3B82F6",
];

interface CategoryFormProps {
  open: boolean;
  onClose: () => void;
  /** Present when editing; absent when creating. */
  category?: Category | null;
}

export function CategoryForm({ open, onClose, category }: CategoryFormProps) {
  const isEditing = Boolean(category);
  const toast = useToast();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();

  const [name, setName] = useState("");
  const [icon, setIcon] = useState(ICON_CHOICES[14]);
  const [color, setColor] = useState(COLOR_CHOICES[0]);
  const [spendingType, setSpendingType] = useState<"need" | "want">("need");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset whenever the dialog opens so a previous edit never bleeds through.
  useEffect(() => {
    if (!open) return;
    setName(category?.name ?? "");
    setIcon(category?.icon ?? ICON_CHOICES[14]);
    setColor(category?.color ?? COLOR_CHOICES[0]);
    setSpendingType(category?.spending_type ?? "need");
    setErrors({});
  }, [open, category]);

  const pending = createCategory.isPending || updateCategory.isPending;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrors({});

    const payload = { name: name.trim(), icon, color, spending_type: spendingType };

    try {
      if (category) {
        await updateCategory.mutateAsync({ id: category.id, ...payload });
        toast.success("Category updated.");
      } else {
        await createCategory.mutateAsync(payload);
        toast.success("Category created.");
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
        toast.error(error instanceof ApiError ? error.message : "Could not save the category.");
      }
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit category" : "New category"}
      description={
        isEditing ? undefined : "Only a name is required — the icon and colour are optional."
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form="category-form" loading={pending}>
            {isEditing ? "Save changes" : "Create category"}
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-xl text-2xl"
            style={{ backgroundColor: `${color}1a` }}
          >
            {icon}
          </span>
          <Input
            label="Name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={errors.name}
            placeholder="e.g. Pet Care"
            maxLength={60}
            className="flex-1"
          />
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">Ye kharcha kaisa hai?</legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { value: "need", label: "Zaroori (Need)", hint: "Rent, bijli, grocery, dawai" },
                { value: "want", label: "Shauk (Want)", hint: "Bahar khana, shopping, movie" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setSpendingType(option.value)}
                aria-pressed={spendingType === option.value}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left transition-colors",
                  spendingType === option.value
                    ? "border-brand bg-brand-soft"
                    : "border-border hover:bg-surface-muted",
                )}
              >
                <span className="block text-sm font-medium text-ink">{option.label}</span>
                <span className="block text-xs text-ink-muted">{option.hint}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">Icon</legend>
          <div className="grid grid-cols-8 gap-1.5">
            {ICON_CHOICES.map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={() => setIcon(choice)}
                aria-label={`Icon ${choice}`}
                aria-pressed={icon === choice}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-lg border text-lg transition-colors",
                  icon === choice
                    ? "border-brand bg-brand-soft"
                    : "border-border hover:bg-surface-muted",
                )}
              >
                {choice}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">Colour</legend>
          <div className="flex flex-wrap gap-2">
            {COLOR_CHOICES.map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={() => setColor(choice)}
                aria-label={`Colour ${choice}`}
                aria-pressed={color === choice}
                style={{ backgroundColor: choice }}
                className={cn(
                  "size-8 rounded-full transition-transform",
                  color === choice
                    ? "ring-2 ring-ink ring-offset-2"
                    : "hover:scale-110",
                )}
              />
            ))}
          </div>
          {errors.color && (
            <p className="mt-1.5 text-xs text-negative" role="alert">
              {errors.color}
            </p>
          )}
        </fieldset>
      </form>
    </Modal>
  );
}
