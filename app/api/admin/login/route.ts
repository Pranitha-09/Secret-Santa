import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { adminLoginSchema } from "@/lib/validation/admin";
import { adminSessionCookie, createAdminSession } from "@/lib/admin/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password." } },
      { status: 401 },
    );
  }

  const admin = await prisma.admin.findUnique({
    where: { email: parsed.data.email },
  });
  if (!admin) {
    await bcrypt.compare(parsed.data.password, "$2b$12$invalid.invalid.invalid.invalid.invalid.invalid.invalid.invalid");
    return NextResponse.json(
      { ok: false, error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password." } },
      { status: 401 },
    );
  }
  const passwordMatches = await bcrypt.compare(parsed.data.password, admin.passwordHash);
  if (!passwordMatches) {
    await bcrypt.compare(parsed.data.password, "$2b$12$invalid.invalid.invalid.invalid.invalid.invalid.invalid.invalid");
    return NextResponse.json(
      { ok: false, error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password." } },
      { status: 401 },
    );
  }

  const token = await createAdminSession({
    sub: admin.id,
    email: admin.email,
    role: admin.role,
    authVersion: admin.authVersion,
  });
  const response = NextResponse.json({
    ok: true,
    data: { admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role } },
  });
  response.cookies.set(adminSessionCookie(token));
  return response;
}
