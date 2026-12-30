"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoreHorizontal, Plus, Wallet } from "lucide-react";
import { NAV_GROUPS, NAV_ITEMS } from "./navigation";
import { MonthSelector } from "./MonthSelector";
import { UserMenu } from "./UserMenu";
import { cn } from "@/lib/cn";
import { useEffect, useState, type ReactNode } from "react";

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
  const moreItems = NAV_ITEMS.filter((item) => !item.primary);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = moreItems.some((item) => item.href === pathname);

  // Close the sheet whenever the user lands on another page.
  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-dvh">
      {/* ---------------------------------------------------------- Sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-forest lg:flex">
        <div className="flex h-20 items-center gap-3 px-6">
          <span className="flex size-9 items-center justify-center rounded-xl bg-marigold text-marigold-ink">
            <Wallet className="size-[1.125rem]" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-white">
            Finance
          </span>
        </div>

        <nav aria-label="Main" className="flex-1 overflow-y-auto px-4 py-2">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mb-5">
              <p className="px-3 pb-1.5 text-xs font-medium text-forest-ink/45">{group.label}</p>
              <div className="space-y-1">
          {group.hrefs
            .map((href) => NAV_ITEMS.find((entry) => entry.href === href))
            .filter((entry): entry is (typeof NAV_ITEMS)[number] => entry !== undefined)
            .map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-forest-raised text-white"
                    : "text-forest-ink/70 hover:bg-forest-raised/60 hover:text-white",
                )}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-4 top-2 bottom-2 w-1 rounded-r-full bg-marigold"
                  />
                )}
                <Icon className={cn("size-4 shrink-0", active && "text-marigold")} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
              </div>
            </div>
          ))}
        </nav>

        {onQuickAdd && (
          <div className="p-4">
            <button
              type="button"
              onClick={onQuickAdd}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-marigold px-4 py-3 text-sm font-semibold text-marigold-ink transition-colors hover:bg-marigold-hover"
            >
              <Plus className="size-4" aria-hidden="true" />
              Add expense
            </button>
          </div>
        )}
      </aside>

      {/* ----------------------------------------------------------- Header */}
      <div className="lg:pl-64">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-3 bg-canvas/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <span className="flex size-8 items-center justify-center rounded-lg bg-forest text-marigold">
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
                className="flex size-9 items-center justify-center rounded-lg bg-marigold text-marigold-ink transition-colors hover:bg-marigold-hover lg:hidden"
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
                  active ? "text-brand font-semibold" : "text-ink-subtle",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                {item.shortLabel}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            className={cn(
              "flex min-h-[3.25rem] flex-1 flex-col items-center justify-center gap-0.5 px-1 py-2 text-[0.6875rem] font-medium transition-colors",
              moreActive ? "font-semibold text-brand" : "text-ink-subtle",
            )}
          >
            <MoreHorizontal className="size-5" aria-hidden="true" />
            More
          </button>
        </div>
      </nav>

      {/* ------------------------------------------------ Mobile "More" sheet */}
      {moreOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More pages"
          className="no-print fixed inset-0 z-40 lg:hidden"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-forest/50"
          />
          <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-surface p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-pop">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border-strong" aria-hidden="true" />
            <div className="grid grid-cols-2 gap-2">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border px-4 py-3.5 text-sm font-medium transition-colors",
                      active
                        ? "border-brand bg-brand-soft text-brand-ink"
                        : "border-border text-ink hover:bg-surface-muted",
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
