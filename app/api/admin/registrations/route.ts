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
          totalRosterMembers: 0,
          registeredStudents: 0,
          pendingRegistrations: 0,
          approvedRegistrations: 0,
          rejectedRegistrations: 0,
          studentsNotRegistered: 0,
          registrations: [],
          unregisteredMembers: [],
        },
      });
    }

    const [rosterMembers, registrations] = await Promise.all([
      prisma.rosterMember.findMany({
        where: { eventId: event.id, isActive: true },
        select: {
          id: true,
          fullName: true,
          rollNumber: true,
        },
        orderBy: { fullName: "asc" },
      }),
      prisma.registration.findMany({
        where: { eventId: event.id },
        include: {
          rosterMember: {
            select: {
              id: true,
              fullName: true,
              rollNumber: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    const registeredMemberIds = new Set(
      registrations.map((registration) => registration.rosterMemberId),
    );
    const unregisteredMembers = rosterMembers.filter(
      (member) => !registeredMemberIds.has(member.id),
    );

    return NextResponse.json({
      ok: true,
      data: {
        event: {
          id: event.id,
          title: event.title,
          edition: event.edition,
          lifecycleStatus: event.lifecycleStatus,
          registrationStatus: event.registrationStatus,
          matchingStatus: event.matchingStatus,
        },
        totalRosterMembers: rosterMembers.length,
        registeredStudents: registrations.length,
        pendingRegistrations: registrations.filter(
          (registration) => registration.status === "PENDING",
        ).length,
        approvedRegistrations: registrations.filter(
          (registration) => registration.status === "APPROVED",
        ).length,
        rejectedRegistrations: registrations.filter(
          (registration) => registration.status === "REJECTED",
        ).length,
        studentsNotRegistered: unregisteredMembers.length,
        registrations,
        unregisteredMembers,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      { status: 401 },
    );
  }
}
