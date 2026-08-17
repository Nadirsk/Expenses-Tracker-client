"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { PageLoader } from "@/components/ui/States";

/**
 * Entry point: send the visitor wherever they belong once the session check
 * has resolved. Redirecting before that would bounce a signed-in user to the
 * login screen on every cold load.
 */
export default function RootPage() {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isBootstrapping) return;
    router.replace(isAuthenticated ? "/dashboard" : "/login");
  }, [isAuthenticated, isBootstrapping, router]);

  return <PageLoader />;
}
