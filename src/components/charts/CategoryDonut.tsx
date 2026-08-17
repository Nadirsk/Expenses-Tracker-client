"use client";

import { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { ChartCard } from "./ChartCard";
import { ChartTooltip } from "./ChartTooltip";
import { formatMoney, formatPercent } from "@/lib/format";
import type { CategoryBreakdown } from "@/types/analysis";

/**
 * Categorical palettes are validated for up to 8 slots. Beyond that, hues stop
 * being separable — so the tail is folded into a single "Other" slice rather
 * than generating a ninth colour.
 */
const MAX_SLICES = 7;
const OTHER_COLOR = "#6B7280";

interface Props {
  categories: CategoryBreakdown[];
  total: number;
  loading?: boolean;
}

export function CategoryDonut({ categories, total, loading = false }: Props) {
  const slices = useMemo(() => {
    if (categories.length <= MAX_SLICES + 1) {
      return categories.map((category) => ({
        name: category.name,
        value: category.total,
        color: category.color,
        share: category.share,
      }));
    }

    const head = categories.slice(0, MAX_SLICES);
    const tail = categories.slice(MAX_SLICES);
    const tailTotal = tail.reduce((sum, category) => sum + category.total, 0);

    return [
      ...head.map((category) => ({
        name: category.name,
        value: category.total,
        color: category.color,
        share: category.share,
      })),
      {
        name: `Other (${tail.length})`,
        value: tailTotal,
        color: OTHER_COLOR,
        share: total > 0 ? (tailTotal / total) * 100 : null,
      },
    ];
  }, [categories, total]);

  return (
    <ChartCard
      title="Category breakdown"
      subtitle={total > 0 ? `${formatMoney(total)} across ${categories.length} categories` : undefined}
      loading={loading}
      empty={slices.length === 0}
      emptyMessage="Add an expense to see where your money goes."
      height={220}
      table={
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-ink-muted">
              <th scope="col" className="py-2 pr-3 font-medium">Category</th>
              <th scope="col" className="py-2 pr-3 text-right font-medium">Amount</th>
              <th scope="col" className="py-2 text-right font-medium">Share</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-b border-border last:border-0">
                <td className="py-2 pr-3 text-ink">
                  <span className="flex items-center gap-1.5">
                    <span aria-hidden="true">{category.icon}</span>
                    {category.name}
                  </span>
                </td>
                <td className="tabular py-2 pr-3 text-right text-ink">
                  {formatMoney(category.total)}
                </td>
                <td className="tabular py-2 text-right text-ink-muted">
                  {formatPercent(category.share)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    >
      <div className="flex h-full flex-col items-center gap-2 sm:flex-row">
        <div className="h-full min-h-[160px] w-full sm:w-1/2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={slices}
                dataKey="value"
                nameKey="name"
                innerRadius="58%"
                outerRadius="88%"
                // 2px surface gap between adjacent fills.
                paddingAngle={2}
                stroke="#FFFFFF"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {slices.map((slice) => (
                  <Cell key={slice.name} fill={slice.color} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/*
          Direct labels beside the donut, not inside it: with 8 slices, in-arc
          labels collide. This doubles as the legend, so identity is carried by
          text as well as colour.
        */}
        <ul className="w-full space-y-1.5 sm:w-1/2">
          {slices.map((slice) => (
            <li key={slice.name} className="flex items-center gap-2 text-xs">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: slice.color }}
              />
              <span className="truncate text-ink-muted">{slice.name}</span>
              <span className="tabular ml-auto shrink-0 font-medium text-ink">
                {formatPercent(slice.share, { decimals: 0 })}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}
