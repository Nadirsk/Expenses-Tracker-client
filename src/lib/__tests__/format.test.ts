import { describe, expect, it } from "vitest";
import {
  EMPTY_VALUE,
  formatDate,
  formatMoney,
  formatMoneyCompact,
  formatMoneyDelta,
  formatPercent,
  humanizeEnum,
  parseISODate,
  truncate,
} from "../format";
import {
  currentMonthKey,
  formatMonthLabel,
  isFutureMonth,
  isMonthKey,
  shiftMonth,
} from "../dates";

describe("formatMoney", () => {
  it("renders INR with Indian digit grouping", () => {
    // 72,500 not 72,500 in western grouping — the lakh grouping matters at 1e5.
    expect(formatMoney(72500)).toBe("₹72,500");
    expect(formatMoney(150000)).toBe("₹1,50,000");
  });

  it("renders an em dash rather than zero for undefined values", () => {
    expect(formatMoney(null)).toBe(EMPTY_VALUE);
    expect(formatMoney(undefined)).toBe(EMPTY_VALUE);
    expect(formatMoney(NaN)).toBe(EMPTY_VALUE);
  });

  it("keeps a genuine zero as zero", () => {
    expect(formatMoney(0)).toBe("₹0");
  });
});

describe("formatMoneyDelta", () => {
  it("always shows the direction of a change", () => {
    expect(formatMoneyDelta(6500)).toBe("+₹6,500");
    expect(formatMoneyDelta(-6500)).toBe("-₹6,500");
    expect(formatMoneyDelta(0)).toBe("₹0");
  });
});

describe("formatMoneyCompact", () => {
  it("uses the Indian lakh/crore scale for chart axes", () => {
    expect(formatMoneyCompact(950)).toBe("₹950");
    expect(formatMoneyCompact(72500)).toBe("₹72.5k");
    expect(formatMoneyCompact(150000)).toBe("₹1.5L");
    expect(formatMoneyCompact(12000000)).toBe("₹1.2Cr");
    expect(formatMoneyCompact(-7000)).toBe("-₹7k");
  });
});

describe("formatPercent", () => {
  it("formats a rate to one decimal", () => {
    expect(formatPercent(9.38)).toBe("9.4%");
    expect(formatPercent(9.38, { signed: true })).toBe("+9.4%");
    expect(formatPercent(-8.1, { signed: true })).toBe("-8.1%");
  });

  it("renders null as an em dash, never as 0%", () => {
    // A null rate means "undefined" (no income, no baseline). Showing 0% would
    // assert something factually wrong about the user's finances.
    expect(formatPercent(null)).toBe(EMPTY_VALUE);
    expect(formatPercent(0)).toBe("0.0%");
  });
});

describe("date helpers", () => {
  it("parses YYYY-MM-DD as a local date, not UTC", () => {
    // new Date("2026-08-01") is UTC midnight and renders as 31 Jul in IST-behind
    // timezones. The calendar date must survive the round trip.
    const parsed = parseISODate("2026-08-01");
    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(7);
    expect(parsed?.getDate()).toBe(1);
  });

  it("formats a date for display", () => {
    expect(formatDate("2026-08-15")).toBe("15 Aug 2026");
    expect(formatDate(null)).toBe(EMPTY_VALUE);
  });
});

describe("month keys", () => {
  it("validates the YYYY-MM shape", () => {
    expect(isMonthKey("2026-08")).toBe(true);
    expect(isMonthKey("2026-13")).toBe(false);
    expect(isMonthKey("2026-8")).toBe(false);
    expect(isMonthKey(null)).toBe(false);
  });

  it("shifts across year boundaries", () => {
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-08", -6)).toBe("2026-02");
  });

  it("labels a month", () => {
    expect(formatMonthLabel("2026-08")).toBe("August 2026");
  });

  it("detects future months so navigation can stop at today", () => {
    expect(isFutureMonth(shiftMonth(currentMonthKey(), 1))).toBe(true);
    expect(isFutureMonth(currentMonthKey())).toBe(false);
    expect(isFutureMonth(shiftMonth(currentMonthKey(), -1))).toBe(false);
  });
});

describe("text helpers", () => {
  it("humanizes enum values", () => {
    expect(humanizeEnum("credit_card")).toBe("Credit Card");
    expect(humanizeEnum("cash")).toBe("Cash");
    expect(humanizeEnum(null)).toBe(EMPTY_VALUE);
  });

  it("truncates long notes", () => {
    expect(truncate("short note")).toBe("short note");
    expect(truncate("a".repeat(60), 10)).toBe(`${"a".repeat(9)}…`);
    expect(truncate(null)).toBe("");
  });
});
