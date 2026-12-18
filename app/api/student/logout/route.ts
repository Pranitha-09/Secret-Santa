import { NextResponse } from "next/server";
import { clearStudentSessionCookie } from "@/lib/student/session";

export async function POST() {
  const response = NextResponse.json(
    { ok: true, data: { loggedOut: true } },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
  response.cookies.set(clearStudentSessionCookie());
  return response;
}
