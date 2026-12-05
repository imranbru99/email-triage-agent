"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { clearSessionCookie, getCurrentUser, guard, setSessionCookie } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { THEMES, oneOf } from "@/lib/constants";
import type { ActionState } from "@/lib/types";
import { field, isEmail, safeNextPath, singleLine } from "@/lib/validators";

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = singleLine(formData, "email", 200).toLowerCase();
  const password = field(formData, "password", 200);
  const next = safeNextPath(field(formData, "next", 200) || "/dashboard");
  if (!isEmail(email) || password.length < 8) {
    return { ok: false, error: "Enter the email and password for a desk account." };
  }

  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  const matches = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !matches) {
    await writeAudit({ action: "login.failed", entity: "User", meta: { email } });
    return { ok: false, error: "That email and password do not match a desk account." };
  }

  await setSessionCookie({ sub: user.id, email: user.email, name: user.name, role: user.role.name });
  await writeAudit({ userId: user.id, action: "login", entity: "User", entityId: user.id });
  redirect(next);
}

export async function register(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const name = singleLine(formData, "name", 120);
  const email = singleLine(formData, "email", 200).toLowerCase();
  const password = field(formData, "password", 200);
  if (name.length < 2) return { ok: false, error: "Add the name you want on the sign-off." };
  if (!isEmail(email)) return { ok: false, error: "Enter a valid email address." };
  if (password.length < 8) return { ok: false, error: "Use a password of at least 8 characters." };

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { ok: false, error: "An account with that email already exists. Sign in instead." };

  const role = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!role) return { ok: false, error: "The user role is missing. Run the database seed and try again." };

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, roleId: role.id, title: "Correspondent" },
  });
  await setSessionCookie({ sub: user.id, email: user.email, name: user.name, role: "USER" });
  await writeAudit({ userId: user.id, action: "register", entity: "User", entityId: user.id });
  redirect("/dashboard");
}

export async function logout() {
  const user = await getCurrentUser();
  if (user) await writeAudit({ userId: user.id, action: "logout", entity: "User", entityId: user.id });
  await clearSessionCookie();
  redirect("/");
}

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sign in to continue." };
  const name = singleLine(formData, "name", 120);
  const title = singleLine(formData, "title", 120);
  const signature = field(formData, "signature", 400);
  const theme = oneOf(field(formData, "theme", 20), THEMES, "system");
  if (name.length < 2) return { ok: false, error: "Keep a name of at least two characters." };

  await prisma.user.update({
    where: { id: user.id },
    data: { name, title, signature, theme },
  });
  await setSessionCookie({ sub: user.id, email: user.email, name, role: user.role.name });
  await writeAudit({ userId: user.id, action: "update", entity: "User", entityId: user.id, meta: { fields: ["name", "title", "signature", "theme"] } });
  return { ok: true, message: "Profile saved. New drafts will use this name and sign-off." };
}

export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sign in to continue." };
  const current = field(formData, "current", 200);
  const next = field(formData, "next", 200);
  if (next.length < 8) return { ok: false, error: "The new password needs at least 8 characters." };
  const matches = await bcrypt.compare(current, user.passwordHash);
  if (!matches) return { ok: false, error: "The current password does not match." };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  await writeAudit({ userId: user.id, action: "password", entity: "User", entityId: user.id });
  return { ok: true, message: "Password updated." };
}

export async function markNotificationRead(formData: FormData) {
  const gate = await guard("notifications.read");
  if (!gate.user) redirect("/login");
  const id = field(formData, "id", 80);
  await prisma.notification.updateMany({
    where: { id, userId: gate.user.id },
    data: { read: true },
  });
  redirect("/notifications");
}

export async function markAllNotificationsRead() {
  const gate = await guard("notifications.read");
  if (!gate.user) redirect("/login");
  await prisma.notification.updateMany({ where: { userId: gate.user.id, read: false }, data: { read: true } });
  redirect("/notifications");
}
