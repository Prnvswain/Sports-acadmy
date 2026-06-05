function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export function getJwtAccessSecret(): string {
  return requireEnv("JWT_ACCESS_SECRET");
}

export function getJwtRefreshSecret(): string {
  return requireEnv("JWT_REFRESH_SECRET");
}

export function getAccessTokenExpiresIn(): string {
  return process.env.JWT_ACCESS_EXPIRES_IN ?? "15m";
}

export function getRefreshTokenExpiresIn(): string {
  return process.env.JWT_REFRESH_EXPIRES_IN ?? "7d";
}

export const COOKIE_ACCESS_TOKEN = "sams_access_token";
export const COOKIE_REFRESH_TOKEN = "sams_refresh_token";

export const AUTH_HEADERS = {
  USER_ID: "x-user-id",
  USER_ROLE: "x-user-role",
  ACADEMY_ID: "x-academy-id",
  USER_EMAIL: "x-user-email",
} as const;
