"use client";

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { currentMonthKey, isMonthKey, shiftMonth, type MonthKey } from "@/lib/dates";

interface MonthContextValue {
  month: MonthKey;
  setMonth: (month: MonthKey) => void;
  goToPreviousMonth: () => void;
  goToNextMonth: () => void;
  resetToCurrentMonth: () => void;
}

const MonthContext = createContext<MonthContextValue | null>(null);

/**
 * App-wide month scope, mirrored into the URL as `?month=YYYY-MM`.
 *
 * Keeping it in the URL rather than component state means every analytical
 * page is deep-linkable and survives a refresh, and the browser back button
 * steps through months the way a user expects.
 */
export function MonthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const paramValue = searchParams.get("month");
  const month = isMonthKey(paramValue) ? paramValue : currentMonthKey();

  const setMonth = useCallback(
    (next: MonthKey) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("month", next);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const value = useMemo<MonthContextValue>(
    () => ({
      month,
      setMonth,
      goToPreviousMonth: () => setMonth(shiftMonth(month, -1)),
      goToNextMonth: () => setMonth(shiftMonth(month, 1)),
      resetToCurrentMonth: () => setMonth(currentMonthKey()),
    }),
    [month, setMonth],
  );

  return <MonthContext.Provider value={value}>{children}</MonthContext.Provider>;
}

export function useMonth(): MonthContextValue {
  const context = useContext(MonthContext);
  if (!context) {
    throw new Error("useMonth must be used within a MonthProvider.");
  }
  return context;
}
