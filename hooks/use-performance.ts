"use client";

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse } from "@/types/api";

export function usePerformanceAttributes() {
  return useQuery({
    queryKey: ["performance", "attributes"],
    queryFn: async () => {
      const res = await fetch("/api/performance/attributes", {
        credentials: "include",
      });
      const json = (await res.json()) as ApiResponse<unknown>;
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
  });
}
