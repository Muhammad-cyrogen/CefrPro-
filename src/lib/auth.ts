import { cookies } from "next/headers";
import type { PublicUser, UserRecord, UserRole } from "@/types";
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "./crypto-utils";

export {
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
};

export const SESSION_COOKIE_NAME = "cefrpro_session";

export async function setSessionCookie(
  userId: string,
  role: UserRole,
  meta?: { first_name?: string; last_name?: string; username?: string }
) {
  const token = signSessionToken(userId, role, meta);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function toPublicUser(user: UserRecord): PublicUser {
  const { password_hash: _removed, ...rest } = user;
  void _removed;
  return rest;
}
