"use client";

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type { BatchItem } from "@/types/models";

async function fetchBatches(): Promise<PaginatedResponse<BatchItem>> {
  const res = await fetch("/api/batches", { credentials: "include" });
  const json =
    (await res.json()) as ApiResponse<PaginatedResponse<BatchItem>>;
  if (!json.success) {
    throw new Error(json.error);
  }
  return json.data;
}

export function useBatches() {
  return useQuery({
    queryKey: ["batches"],
    queryFn: fetchBatches,
  });
}
