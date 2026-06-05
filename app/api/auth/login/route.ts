import { ZodError } from "zod";
import { createAuditLog } from "@/lib/api/audit";
import { forbidden } from "@/lib/api/auth-guard";
import { logger } from "@/lib/api/logger";
import { errorResponse, ErrorCodes, successResponse } from "@/lib/api/response";
import { validationErrorResponse, validateBody } from "@/lib/api/validate";
import { buildSetCookieHeaders } from "@/lib/auth/session";
import { AuthError, loginUser } from "@/lib/services/auth.service";
import { loginSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const input = validateBody(loginSchema, body);
    const result = await loginUser(input);

    await createAuditLog({
      academyId: result.user.academyId,
      userId: result.user.id,
      action: "LOGIN",
      entity: "User",
      entityId: result.user.id,
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });

    const response = successResponse({ user: result.user });
    const headers = buildSetCookieHeaders(
      result.accessToken,
      result.refreshToken,
    );
    headers.forEach((cookie) => {
      response.headers.append("Set-Cookie", cookie);
    });

    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }
    if (error instanceof AuthError) {
      if (error.code === "INACTIVE") {
        return forbidden();
      }
      return errorResponse(
        error.message,
        ErrorCodes.UNAUTHORIZED,
        401,
      );
    }
    logger.error("Login failed", { error: String(error) });
    return errorResponse(
      "Login failed",
      ErrorCodes.INTERNAL_ERROR,
      500,
    );
  }
}
