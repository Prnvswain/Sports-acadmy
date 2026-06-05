import type { PaginationMeta, PaginationParams } from "@/types/api";

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 100;

export function parsePaginationParams(
  searchParams: URLSearchParams,
): Required<Pick<PaginationParams, "page" | "limit">> &
  Pick<PaginationParams, "search" | "sortBy" | "sortOrder"> {
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const limit = Math.min(
    MAX_LIMIT,
    Math.max(1, parseInt(searchParams.get("limit") ?? "10", 10) || 10),
  );
  const search = searchParams.get("search") ?? undefined;
  const sortBy = searchParams.get("sortBy") ?? undefined;
  const sortOrder =
    searchParams.get("sortOrder") === "desc" ? "desc" : "asc";

  return { page, limit, search, sortBy, sortOrder };
}

export function buildPaginationMeta(
  total: number,
  page: number,
  limit: number,
): PaginationMeta {
  const totalPages = Math.ceil(total / limit) || 1;
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}

export function getSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}
