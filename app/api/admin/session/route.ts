import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/authorization";

export async function GET() {
  try {
    const admin = await requireAdmin();
    return NextResponse.json({
      ok: true,
      data: {
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      { status: 401 },
    );
  }
}
