import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import {
  clearSessionCookie,
  createSessionCookie,
  STUDENT_SESSION_COOKIE,
  STUDENT_SESSION_MAX_AGE,
} from "@/lib/auth/session-cookies";

export { STUDENT_SESSION_COOKIE };

export type StudentSession = {
  sub: string;
  eventId: string;
  rosterMemberId: string;
  registrationId: string;
  authVersion: number;
};

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must contain at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function createStudentSession(session: StudentSession) {
  return new SignJWT({
    eventId: session.eventId,
    rosterMemberId: session.rosterMemberId,
    registrationId: session.registrationId,
    authVersion: session.authVersion,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(session.sub)
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(getSecret());
}

export async function verifyStudentSession(token: string): Promise<StudentSession | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.sub !== "string" ||
      typeof payload.eventId !== "string" ||
      typeof payload.rosterMemberId !== "string" ||
      typeof payload.registrationId !== "string" ||
      typeof payload.authVersion !== "number" ||
      !Number.isInteger(payload.authVersion)
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      eventId: payload.eventId,
      rosterMemberId: payload.rosterMemberId,
      registrationId: payload.registrationId,
      authVersion: payload.authVersion,
    };
  } catch {
    return null;
  }
}

export async function getStudentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(STUDENT_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyStudentSession(token);
}

export function studentSessionCookie(token: string) {
  return createSessionCookie(STUDENT_SESSION_COOKIE, token, STUDENT_SESSION_MAX_AGE);
}

export function clearStudentSessionCookie() {
  return clearSessionCookie(STUDENT_SESSION_COOKIE, STUDENT_SESSION_MAX_AGE);
}
