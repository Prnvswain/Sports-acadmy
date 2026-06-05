import type { NextRequest } from "next/server";
import { AUTH_HEADERS } from "@/lib/auth/env";
import type { UserRole } from "@/types/enums";

export interface AuthContext {
  userId: string;
  email: string;
  role: UserRole;
  academyId: string | null;
}

export function getAuthContext(request: NextRequest): AuthContext | null {
  const userId = request.headers.get(AUTH_HEADERS.USER_ID);
  const email = request.headers.get(AUTH_HEADERS.USER_EMAIL);
  const role = request.headers.get(AUTH_HEADERS.USER_ROLE) as UserRole | null;

  if (!userId || !email || !role) {
    return null;
  }

  const academyId = request.headers.get(AUTH_HEADERS.ACADEMY_ID);

  return {
    userId,
    email,
    role,
    academyId,
  };
}

export function requireAcademyId(context: AuthContext): string {
  if (!context.academyId) {
    throw new Error("Academy context required");
  }
  return context.academyId;
}
