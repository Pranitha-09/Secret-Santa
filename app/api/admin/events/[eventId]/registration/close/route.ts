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
    if (
      !existing ||
      existing.lifecycleStatus !== "ACTIVE" ||
      existing.registrationStatus !== "OPEN"
    ) throw new Error("NOT_OPEN");
    const event = await prisma.event.update({
      where: { id: eventId },
      data: {
        registrationStatus: "CLOSED",
        registrationCloseAt: new Date(),
        status: "CLOSED",
      },
    });
    return NextResponse.json({ ok: true, data: { event } });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "EVENT_NOT_CLOSABLE", message: "Only an open registration can be closed." } },
      { status: 409 },
    );
  }
}
