"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Wallet } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { PageLoader } from "@/components/ui/States";

/**
 * Public shell for login/register.
 *
 * An already-authenticated visitor is sent to the dashboard rather than being
 * shown a login form they do not need.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isBootstrapping && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isBootstrapping, router]);

  if (isBootstrapping || isAuthenticated) {
    return <PageLoader />;
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-7 flex flex-col items-center gap-2.5 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-forest text-marigold">
            <Wallet className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-ink">Finance Analyzer</h1>
            <p className="mt-0.5 text-sm text-ink-muted">
              Track your household spending and understand every month.
            </p>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}
