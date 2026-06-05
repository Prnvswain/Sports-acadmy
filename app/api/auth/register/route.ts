import { ZodError } from "zod";
import { createAuditLog } from "@/lib/api/audit";
import { logger } from "@/lib/api/logger";
import { errorResponse, ErrorCodes, successResponse } from "@/lib/api/response";
import { validationErrorResponse, validateBody } from "@/lib/api/validate";
import { buildSetCookieHeaders } from "@/lib/auth/session";
import { AuthError, registerAcademy } from "@/lib/services/auth.service";
import { registerSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const input = validateBody(registerSchema, body);
    const result = await registerAcademy(input);

    await createAuditLog({
      academyId: result.academyId,
      userId: result.user.id,
      action: "CREATE",
      entity: "Academy",
      entityId: result.academyId,
      ipAddress: request.headers.get("x-forwarded-for"),
      userAgent: request.headers.get("user-agent"),
    });

    const response = successResponse({
      user: result.user,
      academyId: result.academyId,
    });
    buildSetCookieHeaders(result.accessToken, result.refreshToken).forEach(
      (cookie) => {
        response.headers.append("Set-Cookie", cookie);
      },
    );
    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }
    if (error instanceof AuthError) {
      return errorResponse(error.message, ErrorCodes.CONFLICT, 409);
    }
    logger.error("Registration failed", { error: String(error) });
    return errorResponse(
      "Registration failed",
      ErrorCodes.INTERNAL_ERROR,
      500,
    );
  }
}
