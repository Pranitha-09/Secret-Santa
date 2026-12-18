import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/authorization";
import { getActiveEvent } from "@/lib/admin/event";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    await requireAdmin();
    const event = await getActiveEvent();
    if (!event) {
      return NextResponse.json({
        ok: true,
        data: {
          event: null,
          rosterCount: 0,
          activeRosterCount: 0,
          registeredParticipantCount: 0,
        },
      });
    }
    const [rosterCount, activeRosterCount, registeredParticipantCount] = await Promise.all([
      prisma.rosterMember.count({ where: { eventId: event.id } }),
      prisma.rosterMember.count({ where: { eventId: event.id, isActive: true } }),
      prisma.registration.count({ where: { eventId: event.id } }),
    ]);
    return NextResponse.json({
      ok: true,
      data: { event, rosterCount, activeRosterCount, registeredParticipantCount },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      { status: 401 },
    );
  }
}
