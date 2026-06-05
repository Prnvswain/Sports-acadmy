import { requireAuth, unauthorized } from "@/lib/api/auth-guard";
import { logger } from "@/lib/api/logger";
import { errorResponse, ErrorCodes, successResponse } from "@/lib/api/response";
import { getCurrentUser } from "@/lib/services/auth.service";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const context = requireAuth(request);
    if (!context) {
      return unauthorized();
    }

    const user = await getCurrentUser(context.userId);
    if (!user) {
      return errorResponse("User not found", ErrorCodes.NOT_FOUND, 404);
    }

    return successResponse({ user });
  } catch (error) {
    logger.error("Get current user failed", { error: String(error) });
    return errorResponse(
      "Failed to fetch user",
      ErrorCodes.INTERNAL_ERROR,
      500,
    );
  }
}
