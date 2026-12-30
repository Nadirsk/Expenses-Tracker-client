"use client";

import { useMemo, useState } from "react";
import { EyeOff, Pencil, Plus, RotateCcw, Tags, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, SkeletonCard } from "@/components/ui/States";
import { CategoryForm } from "@/components/categories/CategoryForm";
import {
  useCategories,
  useDeleteCategory,
  useUpdateCategoryStatus,
} from "@/hooks/useCategories";
import { useToast } from "@/providers/ToastProvider";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { Category } from "@/types/models";

export default function CategoriesPage() {
  const toast = useToast();
  const { data, isLoading, isError, refetch } = useCategories({
    status: "all",
    withUsage: true,
  });

  const updateStatus = useUpdateCategoryStatus();
  const deleteCategory = useDeleteCategory();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);

  const { active, inactive } = useMemo(() => {
    const list = data ?? [];
    return {
      active: list.filter((category) => category.status === "active"),
      inactive: list.filter((category) => category.status === "inactive"),
    };
  }, [data]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setFormOpen(true);
  };

  const toggleStatus = async (category: Category) => {
    const nextStatus = category.status === "active" ? "inactive" : "active";
    try {
      await updateStatus.mutateAsync({ id: category.id, status: nextStatus });
      toast.success(
        nextStatus === "inactive"
          ? `"${category.name}" is hidden from new expenses. Your history is unchanged.`
          : `"${category.name}" is active again.`,
      );
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update the category.");
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteCategory.mutateAsync(pendingDelete.id);
      toast.success(`"${pendingDelete.name}" deleted.`);
      setPendingDelete(null);
    } catch (error) {
      // 409 means expenses still reference it — surface the server's guidance
      // rather than a generic failure.
      if (error instanceof ApiError && error.isConflict) {
        toast.warning(error.message);
      } else {
        toast.error(error instanceof ApiError ? error.message : "Could not delete the category.");
      }
      setPendingDelete(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-ink">Categories</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Organise your spending. Deactivate a category to hide it from new entries without
            losing its history.
          </p>
        </div>
        <Button onClick={openCreate} className="shrink-0">
          <Plus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">New category</span>
        </Button>
      </div>

      {isLoading && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} lines={1} />
          ))}
        </div>
      )}

      {isError && <Card><ErrorState onRetry={() => void refetch()} /></Card>}

      {!isLoading && !isError && (
        <>
          {active.length === 0 && inactive.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Tags className="size-5" aria-hidden="true" />}
                title="No categories yet"
                message="Create your first category to start recording expenses."
                action={
                  <Button onClick={openCreate}>
                    <Plus className="size-4" aria-hidden="true" />
                    New category
                  </Button>
                }
              />
            </Card>
          ) : (
            <>
              <CategoryGrid
                categories={active}
                onEdit={openEdit}
                onToggle={toggleStatus}
                onDelete={setPendingDelete}
              />

              {inactive.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-ink-muted">
                    Inactive ({inactive.length})
                  </h2>
                  <CategoryGrid
                    categories={inactive}
                    onEdit={openEdit}
                    onToggle={toggleStatus}
                    onDelete={setPendingDelete}
                  />
                </section>
              )}
            </>
          )}
        </>
      )}

      <CategoryForm open={formOpen} onClose={() => setFormOpen(false)} category={editing} />

      <ConfirmDialog
        open={pendingDelete !== null}
        title={`Delete "${pendingDelete?.name}"?`}
        message={
          pendingDelete && (pendingDelete.expenses_count ?? 0) > 0
            ? `This category is used by ${pendingDelete.expenses_count} expense(s). It cannot be deleted — deactivate it instead to keep your history.`
            : "This category has no expenses, so deleting it is safe. This cannot be undone."
        }
        loading={deleteCategory.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

interface CategoryGridProps {
  categories: Category[];
  onEdit: (category: Category) => void;
  onToggle: (category: Category) => void;
  onDelete: (category: Category) => void;
}

function CategoryGrid({ categories, onEdit, onToggle, onDelete }: CategoryGridProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => {
        const usage = category.expenses_count ?? 0;
        const isActive = category.status === "active";

        return (
          <Card
            key={category.id}
            className={cn("p-4 transition-opacity", !isActive && "opacity-70")}
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl text-xl"
                style={{ backgroundColor: `${category.color}1a` }}
              >
                {category.icon}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-medium text-ink">{category.name}</p>
                  {!isActive && <Badge tone="neutral">Inactive</Badge>}
                </div>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {usage === 0 ? "No expenses yet" : `${usage} expense${usage === 1 ? "" : "s"}`}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-end gap-1 border-t border-border pt-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(category)}
                aria-label={`Edit ${category.name}`}
              >
                <Pencil className="size-3.5" aria-hidden="true" />
                Edit
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => onToggle(category)}
                aria-label={`${isActive ? "Deactivate" : "Reactivate"} ${category.name}`}
              >
                {isActive ? (
                  <>
                    <EyeOff className="size-3.5" aria-hidden="true" />
                    Hide
                  </>
                ) : (
                  <>
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    Restore
                  </>
                )}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(category)}
                // Delete is disabled rather than hidden when in use, so the
                // constraint is discoverable before the user tries.
                disabled={usage > 0}
                title={usage > 0 ? "Used by expenses — deactivate instead" : "Delete category"}
                aria-label={`Delete ${category.name}`}
                className="text-negative hover:bg-negative-soft disabled:text-ink-subtle"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
