import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/authorization";
import { prisma } from "@/lib/db/prisma";

export async function POST(
  _request: Request,
  context: { params: Promise<{ eventId: string }> },
) {
  try {
    await requireAdmin();
    const { eventId } = await context.params;
    const existing = await prisma.event.findUnique({
      where: { id: eventId },
    });
    if (!existing || existing.lifecycleStatus !== "ACTIVE") throw new Error("NOT_ACTIVE");
    const event = await prisma.event.update({
      where: { id: eventId },
      data: {
        registrationStatus: "OPEN",
        registrationOpenAt: new Date(),
        status: "OPEN",
      },
    });
    return NextResponse.json({ ok: true, data: { event } });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "EVENT_NOT_OPENABLE", message: "Only an active event can open registration." } },
      { status: 409 },
    );
  }
}
