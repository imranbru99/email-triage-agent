import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { cookieSecure, SESSION_COOKIE, signSession, verifySession, type SessionPayload } from "./session";

const userInclude = {
  role: { include: { permissions: { include: { permission: true } } } },
} satisfies Prisma.UserInclude;

export type UserWithRole = Prisma.UserGetPayload<{ include: typeof userInclude }>;

export function hasPermission(user: UserWithRole, key: string) {
  return user.role.permissions.some((row) => row.permission.key === key);
}

export async function getSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

export async function setSessionCookie(payload: SessionPayload) {
  const token = await signSession(payload);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(),
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  return prisma.user.findUnique({ where: { id: session.sub }, include: userInclude });
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireDeskRole() {
  const user = await requireUser();
  if (user.role.name !== "ADMIN" && user.role.name !== "STAFF") {
    redirect("/dashboard?notice=forbidden");
  }
  return user;
}

export async function guard(permission: string) {
  const user = await getCurrentUser();
  if (!user) return { user: null, error: "Sign in to continue." as const };
  if (!hasPermission(user, permission)) {
    return { user: null, error: "You do not have permission to do that." as const };
  }
  return { user, error: null };
}
