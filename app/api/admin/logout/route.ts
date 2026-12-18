import { NextResponse } from "next/server";
import { clearAdminSessionCookie } from "@/lib/admin/session";

export async function POST() {
  const response = NextResponse.json(
    { ok: true, data: { loggedOut: true } },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
  response.cookies.set(clearAdminSessionCookie());
  return response;
}
