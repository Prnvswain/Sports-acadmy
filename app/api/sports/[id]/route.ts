import { ZodError } from "zod";
import { createAuditLog } from "@/lib/api/audit";
import {
  forbidden,
  requireAuth,
  requirePermission,
  requireTenant,
  unauthorized,
} from "@/lib/api/auth-guard";
import { logger } from "@/lib/api/logger";
import { errorResponse, ErrorCodes, successResponse } from "@/lib/api/response";
import { validationErrorResponse, validateBody } from "@/lib/api/validate";
import {
  deleteSport,
  getSportById,
  updateSport,
} from "@/lib/services/sports.service";
import { updateSportSchema } from "@/lib/validations/sports";
import type { NextRequest } from "next/server";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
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

    const { id } = await params;
    const sport = await getSportById(academyId, id);
    if (!sport) {
      return errorResponse("Sport not found", ErrorCodes.NOT_FOUND, 404);
    }

    return successResponse(sport);
  } catch (error) {
    logger.error("Get sport failed", { error: String(error) });
    return errorResponse(
      "Failed to get sport",
      ErrorCodes.INTERNAL_ERROR,
      500,
    );
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const context = requireAuth(request);
    if (!context) return unauthorized();

    if (!requirePermission(context, "update", "Sport")) {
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

    const { id } = await params;
    const body: unknown = await request.json();
    const input = validateBody(updateSportSchema, body);
    const sport = await updateSport(academyId, id, input);

    if (!sport) {
      return errorResponse("Sport not found", ErrorCodes.NOT_FOUND, 404);
    }

    await createAuditLog({
      academyId,
      userId: context.userId,
      action: "UPDATE",
      entity: "Sport",
      entityId: id,
      changes: input,
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });

    return successResponse(sport);
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }
    logger.error("Update sport failed", { error: String(error) });
    return errorResponse(
      "Failed to update sport",
      ErrorCodes.INTERNAL_ERROR,
      500,
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const context = requireAuth(request);
    if (!context) return unauthorized();

    if (!requirePermission(context, "delete", "Sport")) {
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

    const { id } = await params;
    const deleted = await deleteSport(academyId, id);

    if (!deleted) {
      return errorResponse("Sport not found", ErrorCodes.NOT_FOUND, 404);
    }

    await createAuditLog({
      academyId,
      userId: context.userId,
      action: "DELETE",
      entity: "Sport",
      entityId: id,
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });

    return successResponse({ id, deleted: true });
  } catch (error) {
    logger.error("Delete sport failed", { error: String(error) });
    return errorResponse(
      "Failed to delete sport",
      ErrorCodes.INTERNAL_ERROR,
      500,
    );
  }
}
