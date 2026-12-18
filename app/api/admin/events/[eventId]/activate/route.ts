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
    const event = await prisma.$transaction(async (tx) => {
      const activeEvent = await tx.event.findFirst({
        where: {
          lifecycleStatus: "ACTIVE",
          id: { not: eventId },
        },
        select: { id: true },
      });
      if (activeEvent) throw new Error("ACTIVE_EVENT_EXISTS");

      const existing = await tx.event.findUnique({
        where: { id: eventId },
      });
      if (!existing) throw new Error("EVENT_NOT_FOUND");

      return tx.event.update({
        where: { id: eventId },
        data: {
          lifecycleStatus: "ACTIVE",
          status: "OPEN",
          registrationStatus: "NOT_OPEN",
          matchingStatus: existing.matchingStatus,
        },
      });
    });
    return NextResponse.json({ ok: true, data: { event } });
  } catch (error) {
    if (error instanceof Error && error.message === "ACTIVE_EVENT_EXISTS") {
      return NextResponse.json(
        { ok: false, error: { code: "ACTIVE_EVENT_EXISTS", message: "An active event already exists." } },
        { status: 409 },
      );
    }
    if (error instanceof Error && error.message === "EVENT_NOT_FOUND") {
      return NextResponse.json(
        { ok: false, error: { code: "EVENT_NOT_FOUND", message: "Event not found." } },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      { status: 401 },
    );
  }
}
