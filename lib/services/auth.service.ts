import { prisma } from "@/lib/db";
import { signAccessToken } from "@/lib/auth/jwt";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  generateRefreshTokenValue,
  getRefreshTokenExpiry,
  revokeRefreshToken,
  storeRefreshToken,
  validateRefreshToken,
} from "@/lib/auth/tokens";
import type { AuthUser, JwtPayload } from "@/types/auth";
import type { LoginInput, RegisterInput } from "@/lib/validations/auth";
import type { UserRole } from "@/types/enums";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function uniqueSlug(base: string): Promise<string> {
  const slug = slugify(base);
  let counter = 0;

  while (true) {
    const candidate = counter === 0 ? slug : `${slug}-${counter}`;
    const existing = await prisma.academy.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
    counter++;
  }
}

function mapUserToAuthUser(user: {
  id: string;
  email: string;
  role: UserRole;
  academyId: string | null;
  isActive: boolean;
}): AuthUser {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    academyId: user.academyId,
    isActive: user.isActive,
  };
}

export class AuthError extends Error {
  constructor(
    message: string,
    public code: "INVALID_CREDENTIALS" | "INACTIVE" | "NOT_FOUND" | "CONFLICT",
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export async function loginUser(input: LoginInput): Promise<{
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}> {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });

  if (!user) {
    throw new AuthError("Invalid email or password", "INVALID_CREDENTIALS");
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new AuthError("Invalid email or password", "INVALID_CREDENTIALS");
  }

  if (!user.isActive) {
    throw new AuthError("Account is inactive", "INACTIVE");
  }

  const tokens = await issueTokenPair({
    sub: user.id,
    email: user.email,
    role: user.role,
    academyId: user.academyId,
  });

  return {
    user: mapUserToAuthUser(user),
    ...tokens,
  };
}

export async function registerAcademy(input: RegisterInput): Promise<{
  user: AuthUser;
  academyId: string;
  accessToken: string;
  refreshToken: string;
}> {
  const email = input.adminEmail.toLowerCase();

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new AuthError("Email already registered", "CONFLICT");
  }

  const slug = await uniqueSlug(input.academyName);
  const passwordHash = await hashPassword(input.adminPassword);
  const trialDays = parseInt(process.env.TRIAL_DAYS ?? "14", 10);
  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + trialDays);

  const result = await prisma.$transaction(async (tx) => {
    const starterPlan = await tx.subscriptionPlan.findFirst({
      where: { name: "Starter", isActive: true },
    });

    if (!starterPlan) {
      throw new AuthError(
        "No subscription plan available",
        "NOT_FOUND",
      );
    }

    const academy = await tx.academy.create({
      data: {
        name: input.academyName,
        slug,
        address: input.academyPhone ?? undefined,
        status: "ACTIVE",
      },
    });

    await tx.subscription.create({
      data: {
        academyId: academy.id,
        planId: starterPlan.id,
        startDate,
        endDate,
        status: "TRIAL",
      },
    });

    const user = await tx.user.create({
      data: {
        email,
        passwordHash,
        role: "ACADEMY_ADMIN",
        academyId: academy.id,
      },
    });

    await tx.setting.createMany({
      data: [
        {
          academyId: academy.id,
          key: "contact_email",
          value: input.academyEmail.toLowerCase(),
        },
        {
          academyId: academy.id,
          key: "admin_name",
          value: `${input.adminFirstName} ${input.adminLastName}`,
        },
        {
          academyId: academy.id,
          key: "receipt_prefix",
          value: "RCP",
        },
      ],
    });

    return { academy, user };
  });

  const tokens = await issueTokenPair({
    sub: result.user.id,
    email: result.user.email,
    role: result.user.role,
    academyId: result.user.academyId,
  });

  return {
    user: mapUserToAuthUser(result.user),
    academyId: result.academy.id,
    ...tokens,
  };
}

export async function refreshTokens(refreshToken: string): Promise<{
  accessToken: string;
  refreshToken: string;
}> {
  const validated = await validateRefreshToken(refreshToken);
  if (!validated) {
    throw new AuthError("Invalid refresh token", "INVALID_CREDENTIALS");
  }

  const user = await prisma.user.findUnique({
    where: { id: validated.userId },
  });

  if (!user || !user.isActive) {
    throw new AuthError("User not found", "NOT_FOUND");
  }

  await revokeRefreshToken(refreshToken);

  return issueTokenPair({
    sub: user.id,
    email: user.email,
    role: user.role,
    academyId: user.academyId,
  });
}

export async function logoutUser(refreshToken: string | null): Promise<void> {
  if (refreshToken) {
    await revokeRefreshToken(refreshToken);
  }
}

export async function getCurrentUser(userId: string): Promise<AuthUser | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      role: true,
      academyId: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    return null;
  }

  return mapUserToAuthUser(user);
}

async function issueTokenPair(payload: JwtPayload): Promise<{
  accessToken: string;
  refreshToken: string;
}> {
  const accessToken = await signAccessToken(payload);
  const refreshToken = generateRefreshTokenValue();
  const expiresAt = getRefreshTokenExpiry();

  await storeRefreshToken(payload.sub, refreshToken, expiresAt);

  return { accessToken, refreshToken };
}

export async function seedHashPassword(password: string): Promise<string> {
  return hashPassword(password);
}
