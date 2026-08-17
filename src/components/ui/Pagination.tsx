"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";

interface PaginationProps {
  page: number;
  lastPage: number;
  from: number | null;
  to: number | null;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, lastPage, from, to, total, onChange }: PaginationProps) {
  // A single page needs no controls — the row count is already visible above.
  if (lastPage <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-3 border-t border-border px-4 py-3"
    >
      <p className="text-xs text-ink-muted">
        Showing <span className="font-medium text-ink">{from ?? 0}</span>–
        <span className="font-medium text-ink">{to ?? 0}</span> of{" "}
        <span className="font-medium text-ink">{total}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
          Prev
        </Button>

        <span className="px-1 text-xs text-ink-muted" aria-current="page">
          {page} / {lastPage}
        </span>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange(page + 1)}
          disabled={page >= lastPage}
          aria-label="Next page"
        >
          Next
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
