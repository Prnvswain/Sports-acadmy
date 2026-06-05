import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/db";

const REFRESH_TOKEN_BYTES = 48;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateRefreshTokenValue(): string {
  return randomBytes(REFRESH_TOKEN_BYTES).toString("hex");
}

export async function storeRefreshToken(
  userId: string,
  token: string,
  expiresAt: Date,
): Promise<void> {
  await prisma.refreshToken.create({
    data: {
      userId,
      token: hashToken(token),
      expiresAt,
    },
  });
}

export async function revokeRefreshToken(token: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: {
      token: hashToken(token),
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

export async function revokeAllUserRefreshTokens(
  userId: string,
): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: {
      userId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

export async function validateRefreshToken(
  token: string,
): Promise<{ userId: string } | null> {
  const record = await prisma.refreshToken.findFirst({
    where: {
      token: hashToken(token),
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    select: { userId: true },
  });

  if (!record) {
    return null;
  }

  return { userId: record.userId };
}

export function getRefreshTokenExpiry(): Date {
  const days = parseInt(
    process.env.JWT_REFRESH_EXPIRES_IN?.replace("d", "") ?? "7",
    10,
  );
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + days);
  return expiresAt;
}
