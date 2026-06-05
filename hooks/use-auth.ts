"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ApiResponse } from "@/types/api";
import type { AuthUser } from "@/types/auth";
import { useAuthStore } from "@/stores/auth-store";

async function fetchMe(): Promise<AuthUser> {
  const res = await fetch("/api/auth/me", { credentials: "include" });
  const json = (await res.json()) as ApiResponse<AuthUser>;
  if (!json.success) {
    throw new Error(json.error);
  }
  return json.data;
}

export function useAuth() {
  const { user, setUser, clearAuth, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  const meQuery = useQuery({
    queryKey: ["auth", "me"],
    queryFn: fetchMe,
    enabled: false,
    retry: false,
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    },
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
    },
  });

  return {
    user,
    isAuthenticated,
    setUser,
    clearAuth,
    meQuery,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}
