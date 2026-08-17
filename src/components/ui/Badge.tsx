import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "positive" | "negative" | "warning" | "info" | "brand";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-ink-muted border-border",
  positive: "bg-positive-soft text-positive-ink border-positive/20",
  negative: "bg-negative-soft text-negative-ink border-negative/20",
  warning: "bg-warning-soft text-warning-ink border-warning/20",
  info: "bg-info-soft text-info-ink border-info/20",
  brand: "bg-brand-soft text-brand-ink border-brand/20",
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
