"use client";

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse } from "@/types/api";

export function useCoachAttendance() {
  return useQuery({
    queryKey: ["attendance", "coach"],
    queryFn: async () => {
      const res = await fetch("/api/attendance/coach", {
        credentials: "include",
      });
      const json = (await res.json()) as ApiResponse<unknown>;
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
  });
}
