import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import type { JwtPayload } from "@/types/auth";
import type { UserRole } from "@/types/enums";
import {
  getAccessTokenExpiresIn,
  getJwtAccessSecret,
} from "@/lib/auth/env";

function getAccessSecretKey(): Uint8Array {
  return new TextEncoder().encode(getJwtAccessSecret());
}

function parseExpiresIn(expiresIn: string): string {
  return expiresIn;
}

export async function signAccessToken(payload: JwtPayload): Promise<string> {
  const secret = getAccessSecretKey();
  return new SignJWT({
    email: payload.email,
    role: payload.role,
    academyId: payload.academyId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(parseExpiresIn(getAccessTokenExpiresIn()))
    .sign(secret);
}

export async function verifyAccessToken(
  token: string,
): Promise<JwtPayload | null> {
  try {
    const secret = getAccessSecretKey();
    const { payload } = await jwtVerify(token, secret);
    return mapJwtPayload(payload);
  } catch {
    return null;
  }
}

function mapJwtPayload(payload: JWTPayload): JwtPayload | null {
  if (!payload.sub || typeof payload.email !== "string") {
    return null;
  }

  const role = payload.role as UserRole;
  const academyId =
    typeof payload.academyId === "string" ? payload.academyId : null;

  return {
    sub: payload.sub,
    email: payload.email,
    role,
    academyId,
    iat: payload.iat,
    exp: payload.exp,
  };
}
