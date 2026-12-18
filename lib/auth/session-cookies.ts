export const STUDENT_SESSION_COOKIE = "secret_santa_student";
export const ADMIN_SESSION_COOKIE = "secret_santa_admin";
export const STUDENT_SESSION_MAX_AGE = 60 * 60 * 12;
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8;

export function createSessionCookie(
  name: string,
  value: string,
  maxAge: number,
) {
  return {
    name,
    value,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export function clearSessionCookie(name: string, maxAge: number) {
  return { ...createSessionCookie(name, "", maxAge), maxAge: 0 };
}
