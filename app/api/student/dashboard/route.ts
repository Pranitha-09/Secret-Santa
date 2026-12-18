import { NextResponse } from "next/server";
import { requireStudent, StudentAuthorizationError } from "@/lib/student/authorization";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    const account = await requireStudent();
    const [assignmentCount, registration] = await Promise.all([
      prisma.assignment.count({
        where: {
          eventId: account.eventId,
          giverRegistrationId: account.registrationId,
        },
      }),
      prisma.registration.findUnique({
        where: { id: account.registrationId },
        select: {
          id: true,
          status: true,
          createdAt: true,
          wishlist: true,
        },
      }),
    ]);
    return NextResponse.json({
      ok: true,
      data: {
        student: {
          fullName: account.rosterMember.fullName,
          rollNumber: account.rosterMember.rollNumber,
        },
        event: {
          title: account.event.title,
          edition: account.event.edition,
          lifecycleStatus: account.event.lifecycleStatus,
          registrationStatus: account.event.registrationStatus,
          matchingStatus: account.event.matchingStatus,
        },
        registrationStatus: registration?.status ?? "PENDING",
        registrationCreatedAt: registration?.createdAt ?? null,
        wishlistConfigured: Boolean(registration?.wishlist),
        revealAvailable:
          account.event.matchingStatus === "GENERATED" && assignmentCount === 1,
      },
    });
  } catch (error) {
    if (error instanceof StudentAuthorizationError) {
      return NextResponse.json(
        { ok: false, error: { code: "UNAUTHORIZED", message: "Student authentication required." } },
        { status: 401 },
      );
    }
    return NextResponse.json(
      { ok: false, error: { code: "DASHBOARD_FAILED", message: "Could not load student dashboard." } },
      { status: 500 },
    );
  }
}
