"use client";

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";
import type { User } from "@/types/models";

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  /** True only while the initial session check is in flight. */
  isBootstrapping: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  /*
   * The session lives in an httpOnly cookie the JavaScript cannot read, so the
   * only way to know whether we are logged in is to ask the server. A 401 is
   * an expected answer here, not an error — it simply means "guest".
   */
  const { data, isLoading, isFetched } = useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: () => api.get<User>("/auth/me"),
    retry: false,
    staleTime: 5 * 60_000,
    // A failed check must not be retried on every mount, or a logged-out user
    // generates a 401 per navigation.
    refetchOnMount: false,
  });

  const loginMutation = useMutation({
    mutationFn: (payload: LoginPayload) => api.post<User>("/auth/login", payload),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.me, user);
    },
  });

  const registerMutation = useMutation({
    mutationFn: (payload: RegisterPayload) => api.post<User>("/auth/register", payload),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.me, user);
    },
  });

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      // An already-expired session still means the user is logged out; only a
      // genuine server fault should surface.
      if (!(error instanceof ApiError) || !error.isUnauthenticated) throw error;
    } finally {
      // Drop every cached query — none of it belongs to the next user.
      queryClient.clear();
    }
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: data ?? null,
      isBootstrapping: isLoading && !isFetched,
      isAuthenticated: Boolean(data),
      login: (payload) => loginMutation.mutateAsync(payload),
      register: (payload) => registerMutation.mutateAsync(payload),
      logout,
    }),
    [data, isLoading, isFetched, loginMutation, registerMutation, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
