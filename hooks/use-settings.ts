"use client";

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse } from "@/types/api";
import type { AcademyProfile } from "@/types/models";

export function useSettings() {
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await fetch("/api/settings", { credentials: "include" });
      const json = (await res.json()) as ApiResponse<AcademyProfile>;
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
  });
}
