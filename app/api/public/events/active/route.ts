import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const event = await prisma.event.findFirst({
    where: { lifecycleStatus: "ACTIVE" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      edition: true,
      description: true,
      registrationStatus: true,
      registrationOpenAt: true,
      registrationCloseAt: true,
    },
  });
  if (!event) {
    return NextResponse.json({ ok: true, data: { event: null, roster: [] } });
  }
  const roster = await prisma.rosterMember.findMany({
    where: { eventId: event.id, isActive: true },
    select: {
      id: true,
      fullName: true,
      rollNumber: true,
    },
    orderBy: { fullName: "asc" },
  });
  return NextResponse.json({ ok: true, data: { event, roster } });
}
