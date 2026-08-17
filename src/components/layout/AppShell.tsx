"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Wallet } from "lucide-react";
import { NAV_ITEMS } from "./navigation";
import { MonthSelector } from "./MonthSelector";
import { UserMenu } from "./UserMenu";
import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

interface AppShellProps {
  children: ReactNode;
  onQuickAdd?: () => void;
}

/**
 * The application frame: sidebar on desktop, bottom tab bar on mobile.
 *
 * The month selector lives in the header rather than on each page, because it
 * scopes every analytical screen at once.
 */
export function AppShell({ children, onQuickAdd }: AppShellProps) {
  const pathname = usePathname();
  const mobileItems = NAV_ITEMS.filter((item) => item.primary);

  return (
    <div className="min-h-dvh">
      {/* ---------------------------------------------------------- Sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-16 items-center gap-2.5 px-5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-white">
            <Wallet className="size-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold text-ink">Finance</span>
        </div>

        <nav aria-label="Main" className="flex-1 space-y-0.5 px-3 py-2">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-soft text-brand-ink"
                    : "text-ink-muted hover:bg-surface-muted hover:text-ink",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {onQuickAdd && (
          <div className="p-3">
            <button
              type="button"
              onClick={onQuickAdd}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
            >
              <Plus className="size-4" aria-hidden="true" />
              Add expense
            </button>
          </div>
        )}
      </aside>

      {/* ----------------------------------------------------------- Header */}
      <div className="lg:pl-60">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-white">
              <Wallet className="size-4" aria-hidden="true" />
            </span>
          </div>

          <MonthSelector className="lg:-ml-1" />

          <div className="flex items-center gap-2">
            {onQuickAdd && (
              <button
                type="button"
                onClick={onQuickAdd}
                aria-label="Add expense"
                className="flex size-9 items-center justify-center rounded-lg bg-brand text-white transition-colors hover:bg-brand-hover lg:hidden"
              >
                <Plus className="size-4" aria-hidden="true" />
              </button>
            )}
            <UserMenu />
          </div>
        </header>

        {/* pb-24 leaves room for the mobile tab bar so content is never hidden. */}
        <main className="mx-auto w-full max-w-7xl px-4 pb-24 pt-5 sm:px-6 lg:pb-10">
          {children}
        </main>
      </div>

      {/* -------------------------------------------------- Mobile tab bar */}
      <nav
        aria-label="Main"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <div className="flex items-stretch justify-around">
          {mobileItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  // 44px minimum touch target.
                  "flex min-h-[3.25rem] flex-1 flex-col items-center justify-center gap-0.5 px-1 py-2 text-[0.6875rem] font-medium transition-colors",
                  active ? "text-brand" : "text-ink-subtle",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                {item.shortLabel}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
