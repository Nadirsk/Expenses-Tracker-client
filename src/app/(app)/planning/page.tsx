"use client";

import { useState } from "react";
import { Lightbulb, PiggyBank, Target, ShieldCheck, Wrench } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { ErrorState, Skeleton } from "@/components/ui/States";
import {
  usePlanning,
  useSaveBudget,
  useSavePlanningSettings,
  type BudgetStatus,
  type PlanningBudgetRow,
  type TipLevel,
} from "@/hooks/usePlanning";
import { useMonth } from "@/providers/MonthProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatDate, formatMoney } from "@/lib/format";
import { formatMonthLabel } from "@/lib/dates";

const TIP_TONE: Record<TipLevel, BadgeTone> = {
  critical: "negative",
  warning: "warning",
  info: "info",
  positive: "positive",
};

const BAR_COLOR: Record<BudgetStatus, string> = {
  none: "bg-border",
  ok: "bg-positive",
  warning: "bg-warning",
  over: "bg-negative",
};

function ProgressBar({ percent, status }: { percent: number; status: BudgetStatus }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
      <div
        className={cn("h-full rounded-full transition-all", BAR_COLOR[status])}
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </div>
  );
}

/** One editable budget line: shows spent vs limit and lets the user set the limit. */
function BudgetRow({ row }: { row: PlanningBudgetRow }) {
  const toast = useToast();
  const saveBudget = useSaveBudget();
  const [value, setValue] = useState(row.budget !== null ? String(row.budget) : "");
  const dirty = value !== (row.budget !== null ? String(row.budget) : "");

  const save = async () => {
    const amount = value.trim() === "" ? null : Number(value);
    if (amount !== null && (!Number.isFinite(amount) || amount < 0)) {
      toast.error("Valid amount daalo.");
      return;
    }
    try {
      await saveBudget.mutateAsync({ category_id: row.category_id, amount });
      toast.success(amount === null ? "Budget hata diya." : "Budget save ho gaya.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not save the budget.");
    }
  };

  return (
    <li className="space-y-2 border-b border-border px-5 py-3.5 sm:odd:border-r">
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-ink">
          <span aria-hidden="true">{row.icon}</span>
          <span className="truncate">{row.name}</span>
          {row.status === "over" && <Badge tone="negative">Over</Badge>}
          {row.status === "warning" && <Badge tone="warning">Near limit</Badge>}
        </span>
        <span className="tabular shrink-0 text-sm text-ink-muted">
          {formatMoney(row.spent)}
          {row.budget !== null && ` / ${formatMoney(row.budget)}`}
        </span>
      </div>

      {row.budget !== null && row.percent !== null && (
        <ProgressBar percent={row.percent} status={row.status} />
      )}

      <div className="flex items-center gap-2">
        <input
          type="number"
          inputMode="decimal"
          min="0"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Monthly limit"
          aria-label={`${row.name} monthly budget`}
          className="h-9 w-full max-w-40 rounded-lg border border-border bg-surface px-3 text-sm text-ink"
        />
        {dirty && (
          <Button size="sm" onClick={() => void save()} loading={saveBudget.isPending}>
            Save
          </Button>
        )}
      </div>
    </li>
  );
}

function SettingsCard({
  savingsTarget,
  emergencyFund,
}: {
  savingsTarget: number | null;
  emergencyFund: number;
}) {
  const toast = useToast();
  const save = useSavePlanningSettings();
  const [target, setTarget] = useState(savingsTarget !== null ? String(savingsTarget) : "");
  const [fund, setFund] = useState(String(emergencyFund));

  const submit = async () => {
    try {
      await save.mutateAsync({
        savings_target: target.trim() === "" ? null : Number(target),
        emergency_fund: fund.trim() === "" ? 0 : Number(fund),
      });
      toast.success("Save ho gaya.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not save.");
    }
  };

  return (
    <Card>
      <CardHeader title="Aapke goals" subtitle="Monthly saving target aur emergency fund ka balance." />
      <CardBody className="space-y-4">
        <Input
          label="Monthly saving target"
          type="number"
          min="0"
          value={target}
          onChange={(event) => setTarget(event.target.value)}
          hint="Har mahine kitna bachana hai."
          placeholder="e.g. 10000"
        />
        <Input
          label="Emergency fund me abhi kitna hai"
          type="number"
          min="0"
          value={fund}
          onChange={(event) => setFund(event.target.value)}
          hint="Repair/medical ke liye alag rakhi hui raqam."
          placeholder="e.g. 25000"
        />
        <Button onClick={() => void submit()} loading={save.isPending}>
          Save goals
        </Button>
      </CardBody>
    </Card>
  );
}

export default function PlanningPage() {
  const { month } = useMonth();
  const { data, isLoading, isError, refetch } = usePlanning(month);
  const [tab, setTab] = useState<"overview" | "bachat" | "budgets" | "goals">("overview");

  if (isError) {
    return (
      <Card>
        <ErrorState title="Could not load planning" onRetry={() => void refetch()} />
      </Card>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const fund = data.emergency_fund;
  const rate = data.savings_rate;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold text-ink">Planning &amp; Guidance</h1>
        <p className="mt-0.5 text-sm text-ink-muted">{formatMonthLabel(month)}</p>
      </div>

      <div
        role="tablist"
        aria-label="Planning sections"
        className="grid grid-cols-4 gap-1 rounded-xl bg-surface p-1 ring-1 ring-border sm:flex sm:overflow-x-auto"
      >
        {(
          [
            { id: "overview", label: "Overview" },
            { id: "bachat", label: "Bachat ke mauke" },
            { id: "budgets", label: "Budgets" },
            { id: "goals", label: "Goals" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              "shrink-0 rounded-lg px-1 py-2 text-center text-sm font-medium transition-colors sm:px-4",
              tab === item.id
                ? "bg-forest text-white"
                : "text-ink-muted hover:bg-surface-muted hover:text-ink",
            )}
          >
            {item.id === "bachat" ? (
              <>
                <span className="sm:hidden">Bachat</span>
                <span className="hidden sm:inline">Bachat ke mauke</span>
              </>
            ) : (
              item.label
            )}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <>
      {/* Savings overview */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardBody>
            <p className="text-xs text-ink-muted">Income</p>
            <p className="figure mt-1 text-2xl font-semibold text-ink">{formatMoney(data.income)}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-ink-muted">Kharcha (paid)</p>
            <p className="figure mt-1 text-2xl font-semibold text-ink">
              {formatMoney(data.total_expense)}
            </p>
            {data.unexpected_expense > 0 && (
              <p className="mt-0.5 text-xs text-ink-muted">
                {formatMoney(data.unexpected_expense)} unexpected
              </p>
            )}
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-ink-muted">Saving abhi</p>
            <p
              className={cn(
                "figure mt-1 text-2xl font-semibold",
                data.savings < 0 ? "text-negative" : "text-positive",
              )}
            >
              {formatMoney(data.savings)}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {rate !== null ? `${rate}% of income (guide ${data.savings_rate_guide}%)` : "—"}
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-ink-muted">Baaki bills (not paid)</p>
            <p className="figure mt-1 text-2xl font-semibold text-warning-ink">
              {formatMoney(data.upcoming_unpaid)}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {data.upcoming_unpaid_count} bill baaki · sabke baad saving{" "}
              {formatMoney(data.savings_after_upcoming)}
            </p>
          </CardBody>
        </Card>
      </div>

      {/* Tips */}
      <Card>
        <CardHeader title="Aapke liye guidance" subtitle="Is mahine ke data ke hisaab se." />
        <ul className="divide-y divide-border">
          {data.tips.map((tip) => (
            <li key={tip.title} className="flex items-start gap-3 px-5 py-3">
              <Lightbulb className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden="true" />
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
                  {tip.title}
                  <Badge tone={TIP_TONE[tip.level]}>{tip.level}</Badge>
                </p>
                <p className="mt-0.5 text-sm text-ink-muted">{tip.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

        </>
      )}

      {tab === "bachat" && (
        <>
      {/* Savings opportunities */}
      <Card>
        <CardHeader
          title="Bachat ke mauke"
          subtitle="Kahan se paisa bach sakta hai."
          action={<PiggyBank className="size-4 text-ink-muted" aria-hidden="true" />}
        />
        <CardBody className="space-y-5">
          <div className="rounded-lg bg-positive-soft p-4">
            <p className="text-xs text-positive-ink">Is mahine bach sakta tha</p>
            <p className="figure text-4xl font-semibold text-positive-ink">
              {formatMoney(data.opportunities.potential_monthly_saving)}
            </p>
            <p className="text-xs text-positive-ink">
              Saal me {formatMoney(data.opportunities.potential_yearly_saving)} · fizool kharcha +
              average se zyada shauk ka kharcha
            </p>
          </div>

          {/* 50 / 30 / 20 */}
          <div>
            <p className="mb-2 text-sm font-medium text-ink">Income kahan gayi (50 / 30 / 20)</p>
            <div className="space-y-3">
              {(
                [
                  { label: "Zaroori (needs)", value: data.split.needs, pct: data.split.needs_pct, guide: data.split.guide.needs, over: (data.split.needs_pct ?? 0) > data.split.guide.needs },
                  { label: "Shauk (wants)", value: data.split.wants, pct: data.split.wants_pct, guide: data.split.guide.wants, over: (data.split.wants_pct ?? 0) > data.split.guide.wants },
                  { label: "Saving", value: data.split.saved, pct: data.split.saved_pct, guide: data.split.guide.saved, over: (data.split.saved_pct ?? 0) < data.split.guide.saved },
                ] as const
              ).map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-ink">{row.label}</span>
                    <span className="tabular text-ink-muted">
                      {formatMoney(row.value)} · {row.pct ?? "—"}% (guide {row.guide}%)
                    </span>
                  </div>
                  <ProgressBar
                    percent={row.pct ?? 0}
                    status={row.over ? "warning" : "ok"}
                  />
                </div>
              ))}
            </div>
          </div>

          {data.opportunities.wasteful_items.length > 0 && (
            <div>
              <p className="mb-1 text-sm font-medium text-ink">
                Aapne khud fizool mark kiya: {formatMoney(data.opportunities.wasteful_total)}
              </p>
              <ul className="divide-y divide-border rounded-lg border border-border">
                {data.opportunities.wasteful_items.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 px-3 py-2">
                    <span className="truncate text-sm text-ink">
                      {item.icon} {item.note || item.category}
                    </span>
                    <span className="tabular text-sm font-semibold text-negative">
                      {formatMoney(item.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.opportunities.over_average.length > 0 && (
            <div>
              <p className="mb-1 text-sm font-medium text-ink">
                Shauk ke kharche jo apne average se zyada hue
              </p>
              <ul className="divide-y divide-border rounded-lg border border-border">
                {data.opportunities.over_average.map((item) => (
                  <li key={item.name} className="flex items-center justify-between gap-3 px-3 py-2">
                    <span className="text-sm text-ink">
                      {item.icon} {item.name}
                      <span className="block text-xs text-ink-muted">
                        {formatMoney(item.spent)} hua, average {formatMoney(item.average)}
                      </span>
                    </span>
                    <span className="tabular text-sm font-semibold text-warning-ink">
                      +{formatMoney(item.extra)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.opportunities.small_purchases.length > 0 && (
            <div>
              <p className="mb-1 text-sm font-medium text-ink">
                Chhote kharche jo jud kar bade ho gaye (₹{data.opportunities.small_limit} se kam)
              </p>
              <ul className="divide-y divide-border rounded-lg border border-border">
                {data.opportunities.small_purchases.map((item) => (
                  <li key={item.name} className="flex items-center justify-between gap-3 px-3 py-2">
                    <span className="text-sm text-ink">
                      {item.icon} {item.name}
                      <span className="block text-xs text-ink-muted">
                        {item.count} baar · aadha kam karo to {formatMoney(item.half)} bachenge
                      </span>
                    </span>
                    <span className="tabular text-sm font-semibold text-ink">
                      {formatMoney(item.total)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-xs text-ink-muted">
            Tip: shauk ke kharche sirf 20% kam karo to {formatMoney(data.opportunities.wants_cut_20pct)}{" "}
            har mahine bachte hain.
          </p>
        </CardBody>
      </Card>

      {/* Unexpected */}
      <Card>
        <CardHeader
          title="Unexpected kharche (repair etc.)"
          subtitle={`Pichle 12 mahine: ${formatMoney(data.unexpected.last_12_months)} · har mahine ${formatMoney(data.unexpected.suggested_monthly_set_aside)} side me rakho`}
          action={<Wrench className="size-4 text-ink-muted" aria-hidden="true" />}
        />
        {data.unexpected.items.length === 0 ? (
          <CardBody>
            <p className="text-sm text-ink-muted">
              Is mahine koi unexpected kharcha nahi. Expense add karte waqt &quot;Unexpected /
              repair&quot; tick karo.
            </p>
          </CardBody>
        ) : (
          <ul className="divide-y divide-border border-t border-border">
            {data.unexpected.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {item.icon} {item.note || item.category || "Unexpected"}
                  </p>
                  <p className="text-xs text-ink-muted">{formatDate(item.date)}</p>
                </div>
                <span className="tabular text-sm font-semibold text-ink">
                  {formatMoney(item.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>        </>
      )}

      {tab === "budgets" && (
        <>
      {/* Budgets */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Category budgets"
          subtitle="Har category ki monthly limit. Unexpected kharcha ismein nahi ginta."
        />
        <ul className="grid border-t border-border sm:grid-cols-2">
          {data.budgets.map((row) => (
            <BudgetRow key={`${row.category_id}-${row.budget}`} row={row} />
          ))}
        </ul>
      </Card>

        </>
      )}

      {tab === "goals" && (
        <>
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Emergency fund */}
        <Card>
          <CardHeader
            title="Emergency fund"
            subtitle={`${fund.target_months} mahine ka kharcha side me rakho.`}
            action={<ShieldCheck className="size-4 text-ink-muted" aria-hidden="true" />}
          />
          <CardBody className="space-y-3">
            <p className="figure text-3xl font-semibold text-ink">
              {formatMoney(fund.balance)}{" "}
              <span className="text-sm font-normal text-ink-muted">
                / {formatMoney(fund.target)}
              </span>
            </p>
            <ProgressBar
              percent={fund.percent ?? 0}
              status={(fund.percent ?? 0) >= 100 ? "ok" : "warning"}
            />
            <p className="text-sm text-ink-muted">
              {fund.months_covered !== null
                ? `Ye fund ${fund.months_covered} mahine ka kharcha cover karta hai.`
                : "Kharcha add karne ke baad target dikhega."}
            </p>
          </CardBody>
        </Card>

        <SettingsCard
          key={`${data.savings_target}-${fund.balance}`}
          savingsTarget={data.savings_target}
          emergencyFund={fund.balance}
        />
      </div>

      {data.savings_target !== null && data.savings_target_progress !== null && (
        <Card>
          <CardHeader
            title="Saving target"
            subtitle={`Target ${formatMoney(data.savings_target)} / mahina`}
            action={<Target className="size-4 text-ink-muted" aria-hidden="true" />}
          />
          <CardBody className="space-y-2">
            <ProgressBar
              percent={data.savings_target_progress}
              status={data.savings_target_progress >= 100 ? "ok" : "warning"}
            />
            <p className="text-sm text-ink-muted">
              {data.savings_target_progress}% poora · abhi {formatMoney(Math.max(0, data.savings))}
            </p>
          </CardBody>
        </Card>
      )}

        </>
      )}
    </div>
  );
}
