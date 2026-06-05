"use client";

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type { SportItem } from "@/types/models";

async function fetchSports(): Promise<PaginatedResponse<SportItem>> {
  const res = await fetch("/api/sports", { credentials: "include" });
  const json =
    (await res.json()) as ApiResponse<PaginatedResponse<SportItem>>;
  if (!json.success) {
    throw new Error(json.error);
  }
  return json.data;
}

export function useSports() {
  return useQuery({
    queryKey: ["sports"],
    queryFn: fetchSports,
  });
}
