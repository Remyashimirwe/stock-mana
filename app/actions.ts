"use server";

import { createHash, randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { signIn as nextAuthSignIn, signOut as nextAuthSignOut } from "@/auth";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/client";

function required(value: FormDataEntryValue | null) {
  return String(value ?? "").trim();
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function signUp(formData: FormData) {
  const name = required(formData.get("name"));
  const email = required(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") ?? "");
  const roleValue = required(formData.get("role"));
  const role: UserRole = ["ADMIN", "MANAGER", "STAFF", "STOREKEEPER"].includes(roleValue)
    ? (roleValue as UserRole)
    : "STAFF";

  if (!name || !email || password.length < 8) {
    redirect("/signup?error=invalid");
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    redirect("/signup?error=exists");
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      role,
      passwordHash: hashPassword(password),
    },
    select: { id: true },
  });

  await prisma.auditLog.create({
    data: {
      action: "USER_CREATED",
      entity: "User",
      entityId: user.id,
      detail: `Created ${role.toLowerCase()} account`,
      userId: user.id,
    },
  });

  await nextAuthSignIn("credentials", {
    email,
    password,
    redirectTo: "/dashboard",
  });
}

export async function signIn(formData: FormData) {
  const email = required(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") ?? "");

  try {
    await nextAuthSignIn("credentials", {
      email,
      password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login?error=invalid");
    }

    throw error;
  }
}

export async function signOut() {
  await nextAuthSignOut({ redirectTo: "/" });
}

export async function requestPasswordReset(formData: FormData) {
  const email = required(formData.get("email")).toLowerCase();
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });

  if (!user) {
    redirect("/forgot-password?sent=1");
  }

  const token = randomBytes(32).toString("hex");

  await prisma.passwordResetToken.create({
    data: {
      tokenHash: hashToken(token),
      userId: user.id,
      expiresAt: new Date(Date.now() + 1000 * 60 * 30),
    },
  });

  redirect(`/reset-password?token=${token}`);
}

export async function resetPassword(formData: FormData) {
  const token = required(formData.get("token"));
  const password = String(formData.get("password") ?? "");

  if (!token || password.length < 8) {
    redirect("/reset-password?error=invalid");
  }

  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      id: true,
      userId: true,
      expiresAt: true,
      usedAt: true,
    },
  });

  if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
    redirect("/reset-password?error=expired");
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash: hashPassword(password) },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() },
    }),
  ]);

  redirect("/login?reset=1");
}
