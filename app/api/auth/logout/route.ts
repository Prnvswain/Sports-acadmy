import { createAuditLog } from "@/lib/api/audit";
import { requireAuth } from "@/lib/api/auth-guard";
import { logger } from "@/lib/api/logger";
import { errorResponse, ErrorCodes, successResponse } from "@/lib/api/response";
import { buildClearCookieHeaders } from "@/lib/auth/session";
import { COOKIE_REFRESH_TOKEN } from "@/lib/auth/env";
import { logoutUser } from "@/lib/services/auth.service";
import type { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const context = requireAuth(request);
    const refreshToken = request.cookies.get(COOKIE_REFRESH_TOKEN)?.value ?? null;

    if (refreshToken) {
      await logoutUser(refreshToken);
    }

    if (context) {
      await createAuditLog({
        academyId: context.academyId,
        userId: context.userId,
        action: "LOGOUT",
        entity: "User",
        entityId: context.userId,
        ipAddress: request.headers.get("x-forwarded-for"),
        userAgent: request.headers.get("user-agent"),
      });
    }

    const response = successResponse({ message: "Logged out successfully" });
    buildClearCookieHeaders().forEach((cookie) => {
      response.headers.append("Set-Cookie", cookie);
    });
    return response;
  } catch (error) {
    logger.error("Logout failed", { error: String(error) });
    return errorResponse(
      "Logout failed",
      ErrorCodes.INTERNAL_ERROR,
      500,
    );
  }
}
