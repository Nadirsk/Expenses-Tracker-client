"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageLoader } from "@/components/ui/States";
import { MonthProvider } from "@/providers/MonthProvider";
import { useAuth } from "@/providers/AuthProvider";
import { QuickAddExpense } from "@/components/expenses/QuickAddExpense";

/**
 * Guard for every authenticated screen.
 *
 * Nothing renders until the session check resolves, so a signed-in user never
 * sees a flash of the login page and a guest never sees a flash of their data.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const router = useRouter();
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  useEffect(() => {
    if (!isBootstrapping && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isBootstrapping, router]);

  if (isBootstrapping || !isAuthenticated) {
    return <PageLoader label="Loading your account" />;
  }

  return (
    <MonthProvider>
      <AppShell onQuickAdd={() => setQuickAddOpen(true)}>{children}</AppShell>
      <QuickAddExpense open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
    </MonthProvider>
  );
}
