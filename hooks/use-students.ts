"use client";

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type { StudentItem } from "@/types/models";

async function fetchStudents(): Promise<PaginatedResponse<StudentItem>> {
  const res = await fetch("/api/students", { credentials: "include" });
  const json =
    (await res.json()) as ApiResponse<PaginatedResponse<StudentItem>>;
  if (!json.success) {
    throw new Error(json.error);
  }
  return json.data;
}

export function useStudents() {
  return useQuery({
    queryKey: ["students"],
    queryFn: fetchStudents,
  });
}
