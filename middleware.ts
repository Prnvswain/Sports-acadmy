import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  AUTH_HEADERS,
  COOKIE_ACCESS_TOKEN,
  COOKIE_REFRESH_TOKEN,
} from "@/lib/auth/env";
import { verifyAccessToken } from "@/lib/auth/jwt";
import type { UserRole } from "@/types/enums";

const PUBLIC_PATHS = ["/", "/login", "/register"];
const AUTH_API_PATHS = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/refresh",
];

const ROLE_ROUTES: Record<string, UserRole[]> = {
  "/admin": ["ACADEMY_ADMIN"],
  "/coach": ["COACH"],
  "/dashboard": ["SUPER_ADMIN"],
  "/academies": ["SUPER_ADMIN"],
  "/subscriptions": ["SUPER_ADMIN"],
};

function isPublicPath(pathname: string): boolean {
  return (
    PUBLIC_PATHS.includes(pathname) ||
    AUTH_API_PATHS.some((path) => pathname.startsWith(path)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/icons") ||
    pathname.startsWith("/templates")
  );
}

function getRequiredRoles(pathname: string): UserRole[] | null {
  for (const [prefix, roles] of Object.entries(ROLE_ROUTES)) {
    if (pathname.startsWith(prefix)) {
      return roles;
    }
  }
  return null;
}

function redirectToLogin(request: NextRequest): NextResponse {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

function setAuthHeaders(
  request: NextRequest,
  payload: {
    sub: string;
    email: string;
    role: UserRole;
    academyId: string | null;
  },
): NextResponse {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(AUTH_HEADERS.USER_ID, payload.sub);
  requestHeaders.set(AUTH_HEADERS.USER_EMAIL, payload.email);
  requestHeaders.set(AUTH_HEADERS.USER_ROLE, payload.role);
  if (payload.academyId) {
    requestHeaders.set(AUTH_HEADERS.ACADEMY_ID, payload.academyId);
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get(COOKIE_ACCESS_TOKEN)?.value;

  if (!accessToken) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { success: false, error: "Unauthorized", code: "UNAUTHORIZED" },
        { status: 401 },
      );
    }
    return redirectToLogin(request);
  }

  const payload = await verifyAccessToken(accessToken);

  if (!payload) {
    if (pathname.startsWith("/api/auth/refresh")) {
      return NextResponse.next();
    }

    if (pathname.startsWith("/api/")) {
      const refreshToken = request.cookies.get(COOKIE_REFRESH_TOKEN)?.value;
      if (refreshToken) {
        return NextResponse.json(
          {
            success: false,
            error: "Token expired",
            code: "UNAUTHORIZED",
          },
          { status: 401 },
        );
      }
      return NextResponse.json(
        { success: false, error: "Unauthorized", code: "UNAUTHORIZED" },
        { status: 401 },
      );
    }
    return redirectToLogin(request);
  }

  const requiredRoles = getRequiredRoles(pathname);
  if (requiredRoles && !requiredRoles.includes(payload.role)) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { success: false, error: "Forbidden", code: "FORBIDDEN" },
        { status: 403 },
      );
    }

    const fallback =
      payload.role === "SUPER_ADMIN"
        ? "/dashboard"
        : payload.role === "COACH"
          ? "/coach/dashboard"
          : "/admin/dashboard";
    return NextResponse.redirect(new URL(fallback, request.url));
  }

  if (
    pathname.startsWith("/api/") &&
    payload.role !== "SUPER_ADMIN" &&
    !payload.academyId
  ) {
    return NextResponse.json(
      {
        success: false,
        error: "Academy context required",
        code: "FORBIDDEN",
      },
      { status: 403 },
    );
  }

  return setAuthHeaders(request, {
    sub: payload.sub,
    email: payload.email,
    role: payload.role,
    academyId: payload.academyId,
  });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
