import { logger } from "@/lib/api/logger";
import { errorResponse, ErrorCodes, successResponse } from "@/lib/api/response";
import { buildSetCookieHeaders } from "@/lib/auth/session";
import { COOKIE_REFRESH_TOKEN } from "@/lib/auth/env";
import { AuthError, refreshTokens } from "@/lib/services/auth.service";
import type { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get(COOKIE_REFRESH_TOKEN)?.value;

    if (!refreshToken) {
      return errorResponse(
        "Refresh token missing",
        ErrorCodes.UNAUTHORIZED,
        401,
      );
    }

    const tokens = await refreshTokens(refreshToken);
    const response = successResponse({ message: "Token refreshed" });
    buildSetCookieHeaders(tokens.accessToken, tokens.refreshToken).forEach(
      (cookie) => {
        response.headers.append("Set-Cookie", cookie);
      },
    );
    return response;
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(
        error.message,
        ErrorCodes.UNAUTHORIZED,
        401,
      );
    }
    logger.error("Token refresh failed", { error: String(error) });
    return errorResponse(
      "Token refresh failed",
      ErrorCodes.INTERNAL_ERROR,
      500,
    );
  }
}
