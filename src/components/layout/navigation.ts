import {
  ArrowLeftRight,
  FileBarChart,
  LayoutDashboard,
  PiggyBank,
  Receipt,
  Tags,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  /** Shown in the mobile bottom bar (space for five at most). */
  primary: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    shortLabel: "Home",
    icon: LayoutDashboard,
    primary: true,
  },
  { href: "/expenses", label: "Expenses", shortLabel: "Expenses", icon: Receipt, primary: true },
  { href: "/incomes", label: "Income", shortLabel: "Income", icon: PiggyBank, primary: true },
  { href: "/analysis", label: "Analysis", shortLabel: "Analysis", icon: TrendingUp, primary: false },
  {
    href: "/comparison",
    label: "Comparison",
    shortLabel: "Compare",
    icon: ArrowLeftRight,
    primary: false,
  },
  {
    href: "/reports",
    label: "Reports",
    shortLabel: "Reports",
    icon: FileBarChart,
    primary: true,
  },
  { href: "/categories", label: "Categories", shortLabel: "Categories", icon: Tags, primary: false },
];
