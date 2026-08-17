/**
 * Presentation formatting.
 *
 * These helpers format values the API already computed. They never derive a
 * financial figure — if a number needs calculating, it is calculated on the
 * server so the dashboard, the analysis page and the reports can never
 * disagree with one another.
 */

export const CURRENCY = {
  code: "INR",
  symbol: "₹",
  locale: "en-IN",
} as const;

const currencyFormatter = new Intl.NumberFormat(CURRENCY.locale, {
  style: "currency",
  currency: CURRENCY.code,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const preciseCurrencyFormatter = new Intl.NumberFormat(CURRENCY.locale, {
  style: "currency",
  currency: CURRENCY.code,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** The placeholder shown wherever a value is genuinely undefined. */
export const EMPTY_VALUE = "—";

/**
 * ₹72,500 — the default money rendering.
 * Paise are hidden because household amounts are read at a glance; use
 * `formatMoneyPrecise` where the exact figure matters (edit forms, receipts).
 */
export function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return EMPTY_VALUE;
  }
  return currencyFormatter.format(value);
}

/** ₹72,500.00 */
export function formatMoneyPrecise(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return EMPTY_VALUE;
  }
  return preciseCurrencyFormatter.format(value);
}

/**
 * Signed money for deltas: +₹6,500 / -₹6,500.
 * The sign carries the meaning, so it is always explicit.
 */
export function formatMoneyDelta(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return EMPTY_VALUE;
  }
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${currencyFormatter.format(Math.abs(value))}`;
}

/**
 * Compact money for chart axes: ₹72.5k, ₹1.2L.
 * Uses the Indian lakh/crore scale because that is how the amounts are read.
 */
export function formatMoneyCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return EMPTY_VALUE;
  }

  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (abs >= 10_000_000) return `${sign}${CURRENCY.symbol}${trim(abs / 10_000_000)}Cr`;
  if (abs >= 100_000) return `${sign}${CURRENCY.symbol}${trim(abs / 100_000)}L`;
  if (abs >= 1_000) return `${sign}${CURRENCY.symbol}${trim(abs / 1_000)}k`;
  return `${sign}${CURRENCY.symbol}${Math.round(abs)}`;
}

function trim(value: number): string {
  return value.toFixed(1).replace(/\.0$/, "");
}

/**
 * 9.4% — and `—` when the API sent null.
 *
 * A null percentage means "mathematically undefined" (no income, no baseline),
 * never "zero". Rendering it as 0% would state something false, so it is shown
 * as an em dash and explained in the surrounding copy.
 */
export function formatPercent(
  value: number | null | undefined,
  options: { decimals?: number; signed?: boolean } = {},
): string {
  const { decimals = 1, signed = false } = options;

  if (value === null || value === undefined || Number.isNaN(value)) {
    return EMPTY_VALUE;
  }

  const sign = signed && value > 0 ? "+" : "";
  return `${sign}${value.toFixed(decimals)}%`;
}

/** 15 Aug 2026 */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return EMPTY_VALUE;
  const date = typeof value === "string" ? parseISODate(value) : value;
  if (!date || Number.isNaN(date.getTime())) return EMPTY_VALUE;

  return new Intl.DateTimeFormat(CURRENCY.locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** 15 Aug */
export function formatDateShort(value: string | Date | null | undefined): string {
  if (!value) return EMPTY_VALUE;
  const date = typeof value === "string" ? parseISODate(value) : value;
  if (!date || Number.isNaN(date.getTime())) return EMPTY_VALUE;

  return new Intl.DateTimeFormat(CURRENCY.locale, {
    day: "numeric",
    month: "short",
  }).format(date);
}

/**
 * Parse a "YYYY-MM-DD" date as local time.
 *
 * `new Date("2026-08-01")` is parsed as UTC midnight, which renders as
 * 31 July in any timezone behind UTC. Expense dates are calendar dates with no
 * time component, so they must be constructed locally.
 */
export function parseISODate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) {
    const fallback = new Date(value);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

/** Title-case a snake_case enum for display: `credit_card` -> `Credit Card`. */
export function humanizeEnum(value: string | null | undefined): string {
  if (!value) return EMPTY_VALUE;
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** Truncate long notes for table cells without cutting mid-word where avoidable. */
export function truncate(value: string | null | undefined, max = 48): string {
  if (!value) return "";
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}
