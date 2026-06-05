import type { NextRequest } from "next/server";
import { getAuthContext } from "@/lib/auth/context";
import { errorResponse, ErrorCodes } from "@/lib/api/response";
import { canPerform, type Actions, type Subjects } from "@/lib/permissions/ability";
import type { UserRole } from "@/types/enums";
import type { AuthContext } from "@/lib/auth/context";

export function unauthorized() {
  return errorResponse("Unauthorized", ErrorCodes.UNAUTHORIZED, 401);
}

export function forbidden() {
  return errorResponse("Forbidden", ErrorCodes.FORBIDDEN, 403);
}

export function requireAuth(request: NextRequest): AuthContext | null {
  return getAuthContext(request);
}

export function requireRole(
  context: AuthContext,
  roles: UserRole[],
): boolean {
  return roles.includes(context.role);
}

export function requirePermission(
  context: AuthContext,
  action: Actions,
  subject: Subjects,
): boolean {
  return canPerform(context.role, action, subject);
}

export function requireTenant(context: AuthContext): string | null {
  return context.academyId;
}
