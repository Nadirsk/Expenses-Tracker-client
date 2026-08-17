/** Month-key ("YYYY-MM") helpers shared by the month selector and all queries. */

export type MonthKey = string;

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isMonthKey(value: string | null | undefined): value is MonthKey {
  return typeof value === "string" && MONTH_PATTERN.test(value);
}

export function currentMonthKey(): MonthKey {
  return toMonthKey(new Date());
}

export function toMonthKey(date: Date): MonthKey {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function monthKeyToDate(key: MonthKey): Date {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1);
}

export function shiftMonth(key: MonthKey, delta: number): MonthKey {
  const date = monthKeyToDate(key);
  date.setMonth(date.getMonth() + delta);
  return toMonthKey(date);
}

/** "August 2026" */
export function formatMonthLabel(key: MonthKey): string {
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(
    monthKeyToDate(key),
  );
}

/** "Aug 2026" */
export function formatMonthLabelShort(key: MonthKey): string {
  return new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(
    monthKeyToDate(key),
  );
}

/** True when the key is the calendar month we are currently in. */
export function isCurrentMonth(key: MonthKey): boolean {
  return key === currentMonthKey();
}

/** True when the key is in the future — used to disable the "next month" control. */
export function isFutureMonth(key: MonthKey): boolean {
  return key > currentMonthKey();
}

/** Today as "YYYY-MM-DD", in local time, for date-input defaults. */
export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`;
}

export function yearFromMonthKey(key: MonthKey): number {
  return Number(key.slice(0, 4));
}
