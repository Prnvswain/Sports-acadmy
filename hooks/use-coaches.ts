"use client";

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type { CoachItem } from "@/types/models";

async function fetchCoaches(): Promise<PaginatedResponse<CoachItem>> {
  const res = await fetch("/api/coaches", { credentials: "include" });
  const json =
    (await res.json()) as ApiResponse<PaginatedResponse<CoachItem>>;
  if (!json.success) {
    throw new Error(json.error);
  }
  return json.data;
}

export function useCoaches() {
  return useQuery({
    queryKey: ["coaches"],
    queryFn: fetchCoaches,
  });
}
