/** Shapes returned by the API. Mirrors the Laravel API Resources exactly. */

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export type CategoryStatus = "active" | "inactive";
export type SpendingType = "need" | "want";

export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
  /** need = zaroori, want = shauk/discretionary. Drives the 50/30/20 split. */
  spending_type: SpendingType;
  status: CategoryStatus;
  is_default: boolean;
  /** Present only when the list is requested with `with_usage=1`. */
  expenses_count?: number;
  created_at: string;
}

export type IncomeType = "salary" | "freelance" | "business" | "bonus" | "other";

export interface Income {
  id: number;
  amount: number;
  income_type: IncomeType;
  /** Display label from the backend enum — never derived in a component. */
  income_type_label: string;
  note: string | null;
  income_date: string;
  created_at: string;
}

export type PaymentMethod =
  | "cash"
  | "upi"
  | "credit_card"
  | "debit_card"
  | "bank_transfer"
  | "other";

export interface Expense {
  id: number;
  amount: number;
  note: string | null;
  expense_date: string;
  payment_method: PaymentMethod;
  payment_method_label: string;
  /** One-off / irregular spend (repair, medical). Kept out of category budgets. */
  is_unexpected: boolean;
  /** false = planned bill not paid yet; excluded from real totals. */
  is_paid: boolean;
  /** User-marked "fizool" spending that was not really needed. */
  is_wasteful: boolean;
  category: Pick<Category, "id" | "name" | "icon" | "color">;
  created_at: string;
}

export interface CurrencyConfig {
  code: string;
  symbol: string;
  locale: string;
  decimals: number;
}

export interface ApiMeta {
  currency: CurrencyConfig;
  amount: { min: number; max: number };
  dates: { earliest: string; future_days: number };
  pagination: { default_per_page: number; max_per_page: number };
}

/* ------------------------------------------------------------ Option sets */

export const INCOME_TYPES: { value: IncomeType; label: string }[] = [
  { value: "salary", label: "Salary" },
  { value: "freelance", label: "Freelance" },
  { value: "business", label: "Business" },
  { value: "bonus", label: "Bonus" },
  { value: "other", label: "Other" },
];

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "credit_card", label: "Credit Card" },
  { value: "debit_card", label: "Debit Card" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "other", label: "Other" },
];
