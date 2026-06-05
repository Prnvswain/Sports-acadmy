import { cookies } from "next/headers";
import type { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";
import {
  COOKIE_ACCESS_TOKEN,
  COOKIE_REFRESH_TOKEN,
  getAccessTokenExpiresIn,
} from "@/lib/auth/env";

const isProduction = process.env.NODE_ENV === "production";

function parseMaxAge(expiresIn: string): number {
  const match = expiresIn.match(/^(\d+)([smhd])$/);
  if (!match) return 900;

  const value = parseInt(match[1] ?? "15", 10);
  const unit = match[2];

  switch (unit) {
    case "s":
      return value;
    case "m":
      return value * 60;
    case "h":
      return value * 3600;
    case "d":
      return value * 86400;
    default:
      return 900;
  }
}

function baseCookieOptions(maxAge: number): Partial<ResponseCookie> {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge,
  };
}

export async function setAuthCookies(
  accessToken: string,
  refreshToken: string,
): Promise<void> {
  const cookieStore = await cookies();
  const accessMaxAge = parseMaxAge(getAccessTokenExpiresIn());
  const refreshMaxAge = parseMaxAge(
    process.env.JWT_REFRESH_EXPIRES_IN ?? "7d",
  );

  cookieStore.set(COOKIE_ACCESS_TOKEN, accessToken, {
    ...baseCookieOptions(accessMaxAge),
  });
  cookieStore.set(COOKIE_REFRESH_TOKEN, refreshToken, {
    ...baseCookieOptions(refreshMaxAge),
  });
}

export async function clearAuthCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_ACCESS_TOKEN);
  cookieStore.delete(COOKIE_REFRESH_TOKEN);
}

export async function getAccessTokenFromCookies(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_ACCESS_TOKEN)?.value ?? null;
}

export async function getRefreshTokenFromCookies(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_REFRESH_TOKEN)?.value ?? null;
}

export function buildSetCookieHeaders(
  accessToken: string,
  refreshToken: string,
): string[] {
  const accessMaxAge = parseMaxAge(getAccessTokenExpiresIn());
  const refreshMaxAge = parseMaxAge(
    process.env.JWT_REFRESH_EXPIRES_IN ?? "7d",
  );
  const secure = isProduction ? "; Secure" : "";

  return [
    `${COOKIE_ACCESS_TOKEN}=${accessToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${accessMaxAge}${secure}`,
    `${COOKIE_REFRESH_TOKEN}=${refreshToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${refreshMaxAge}${secure}`,
  ];
}

export function buildClearCookieHeaders(): string[] {
  return [
    `${COOKIE_ACCESS_TOKEN}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
    `${COOKIE_REFRESH_TOKEN}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
  ];
}
