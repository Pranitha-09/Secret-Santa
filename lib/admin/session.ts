import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  clearSessionCookie,
  createSessionCookie,
} from "@/lib/auth/session-cookies";

export { ADMIN_SESSION_COOKIE };

export type AdminSession = {
  sub: string;
  email: string;
  role: "ADMIN" | "SUPER_ADMIN";
  authVersion: number;
};

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must contain at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function createAdminSession(session: AdminSession) {
  return new SignJWT({
    email: session.email,
    role: session.role,
    authVersion: session.authVersion,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(session.sub)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getSecret());
}

export async function verifyAdminSession(token: string): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      (payload.role !== "ADMIN" && payload.role !== "SUPER_ADMIN") ||
      typeof payload.authVersion !== "number" ||
      !Number.isInteger(payload.authVersion)
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      authVersion: payload.authVersion,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyAdminSession(token);
}

export function adminSessionCookie(token: string) {
  return createSessionCookie(ADMIN_SESSION_COOKIE, token, ADMIN_SESSION_MAX_AGE);
}

export function clearAdminSessionCookie() {
  return clearSessionCookie(ADMIN_SESSION_COOKIE, ADMIN_SESSION_MAX_AGE);
}
