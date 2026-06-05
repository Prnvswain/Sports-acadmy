import { ZodError } from "zod";
import { createAuditLog } from "@/lib/api/audit";
import {
  forbidden,
  requireAuth,
  requirePermission,
  requireTenant,
  unauthorized,
} from "@/lib/api/auth-guard";
import { parsePaginationParams } from "@/lib/api/pagination";
import { logger } from "@/lib/api/logger";
import { errorResponse, ErrorCodes, successResponse } from "@/lib/api/response";
import { validationErrorResponse, validateBody } from "@/lib/api/validate";
import {
  createSport,
  listSports,
} from "@/lib/services/sports.service";
import { createSportSchema } from "@/lib/validations/sports";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const context = requireAuth(request);
    if (!context) return unauthorized();

    if (!requirePermission(context, "read", "Sport")) {
      return forbidden();
    }

    const academyId = requireTenant(context);
    if (!academyId) {
      return errorResponse(
        "Academy context required",
        ErrorCodes.FORBIDDEN,
        403,
      );
    }

    const params = parsePaginationParams(request.nextUrl.searchParams);
    const data = await listSports(academyId, params);
    return successResponse(data);
  } catch (error) {
    logger.error("List sports failed", { error: String(error) });
    return errorResponse(
      "Failed to list sports",
      ErrorCodes.INTERNAL_ERROR,
      500,
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const context = requireAuth(request);
    if (!context) return unauthorized();

    if (!requirePermission(context, "create", "Sport")) {
      return forbidden();
    }

    const academyId = requireTenant(context);
    if (!academyId) {
      return errorResponse(
        "Academy context required",
        ErrorCodes.FORBIDDEN,
        403,
      );
    }

    const body: unknown = await request.json();
    const input = validateBody(createSportSchema, body);
    const sport = await createSport(academyId, input);

    await createAuditLog({
      academyId,
      userId: context.userId,
      action: "CREATE",
      entity: "Sport",
      entityId: sport.id,
      changes: input as Record<string, unknown>,
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });

    return successResponse(sport, 201);
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }
    logger.error("Create sport failed", { error: String(error) });
    return errorResponse(
      "Failed to create sport",
      ErrorCodes.INTERNAL_ERROR,
      500,
    );
  }
}
