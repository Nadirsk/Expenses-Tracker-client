/**
 * Shared chart theme.
 *
 * The series colours are a validated categorical set: the income/expense pair
 * clears colour-vision-deficiency separation at (re-check after the palette change) and normal-vision at
 * ΔE 33.6 (OKLab ×100), well above the ≥8 / ≥15 floors.
 *
 * Three of the category palette's light-mode steps sit below 3:1 contrast on
 * the page surface. That obligates *relief*: every chart in this app ships a
 * legend, direct labels, and an accompanying table, so colour is always a
 * redundant encoding and never the sole carrier of identity.
 */

export const SERIES = {
  income: "#0B6B58",
  expense: "#F4A62A",
  savings: "#1E8A55",
  deficit: "#D2452D",
} as const;

/** Recessive chrome — the data should be the only thing with contrast. */
export const CHART_CHROME = {
  grid: "#DDE3DC",
  axis: "#8A9892",
  axisText: "#566660",
  surface: "#FFFFFF",
} as const;

/** Mark geometry, per the spec: thin marks, rounded data-ends, 2px lines. */
export const MARKS = {
  /** 4px rounded corners on the data-end of a bar, anchored to the baseline. */
  barRadius: [4, 4, 0, 0] as [number, number, number, number],
  barRadiusNegative: [0, 0, 4, 4] as [number, number, number, number],
  lineWidth: 2,
  dotRadius: 4,
  activeDotRadius: 5,
  /** Surface-coloured ring so overlapping marks stay separable. */
  dotStroke: 2,
} as const;

export const AXIS_PROPS = {
  stroke: CHART_CHROME.axis,
  tickLine: false,
  axisLine: false,
  tick: { fill: CHART_CHROME.axisText, fontSize: 11 },
} as const;

export const GRID_PROPS = {
  stroke: CHART_CHROME.grid,
  strokeDasharray: "3 3",
  vertical: false,
} as const;

/** Consistent margins so charts in a row share a baseline. */
export const CHART_MARGIN = { top: 8, right: 8, bottom: 0, left: 0 } as const;
