import { prisma } from "@/lib/db";
import {
  buildPaginationMeta,
  getSkip,
  type parsePaginationParams,
} from "@/lib/api/pagination";
import type { PaginatedResponse } from "@/types/api";
import type { SportItem } from "@/types/models";
import type { UpdateSportInput } from "@/lib/validations/sports";
import { Prisma } from "@prisma/client";

interface CreateSportData {
  name: string;
  description?: string;
  fee?: number;
  isActive?: boolean;
}

type Pagination = ReturnType<typeof parsePaginationParams>;

function mapSport(sport: {
  id: string;
  academyId: string;
  name: string;
  description: string | null;
  fee: Prisma.Decimal;
  isActive: boolean;
}): SportItem {
  return {
    id: sport.id,
    academyId: sport.academyId,
    name: sport.name,
    description: sport.description,
    fee: Number(sport.fee),
    isActive: sport.isActive,
  };
}

export async function listSports(
  academyId: string,
  params: Pagination,
): Promise<PaginatedResponse<SportItem>> {
  const where = {
    academyId,
    ...(params.search ? { name: { contains: params.search } } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.sport.findMany({
      where,
      skip: getSkip(params.page, params.limit),
      take: params.limit,
      orderBy: { name: "asc" },
    }),
    prisma.sport.count({ where }),
  ]);

  return {
    items: items.map(mapSport),
    meta: buildPaginationMeta(total, params.page, params.limit),
  };
}

export async function getSportById(
  academyId: string,
  id: string,
): Promise<SportItem | null> {
  const sport = await prisma.sport.findFirst({
    where: { id, academyId },
  });
  return sport ? mapSport(sport) : null;
}

export async function createSport(
  academyId: string,
  input: CreateSportData,
): Promise<SportItem> {
  const sport = await prisma.sport.create({
    data: {
      academyId,
      name: input.name,
      description: input.description,
      fee: input.fee ?? 0,
      isActive: input.isActive ?? true,
    },
  });
  return mapSport(sport);
}

export async function updateSport(
  academyId: string,
  id: string,
  input: UpdateSportInput,
): Promise<SportItem | null> {
  const existing = await prisma.sport.findFirst({
    where: { id, academyId },
  });
  if (!existing) return null;

  const sport = await prisma.sport.update({
    where: { id },
    data: input,
  });
  return mapSport(sport);
}

export async function deleteSport(
  academyId: string,
  id: string,
): Promise<boolean> {
  const existing = await prisma.sport.findFirst({
    where: { id, academyId },
  });
  if (!existing) return false;

  await prisma.sport.delete({ where: { id } });
  return true;
}
