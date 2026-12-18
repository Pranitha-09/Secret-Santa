import { NextResponse } from "next/server";
import { requireStudent, StudentAuthorizationError } from "@/lib/student/authorization";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    const account = await requireStudent();
    if (account.event.matchingStatus !== "GENERATED") {
      return NextResponse.json({
        ok: true,
        data: {
          revealAvailable: false,
          recipient: null,
        },
      });
    }
    const assignment = await prisma.assignment.findFirst({
      where: {
        eventId: account.eventId,
        giverRegistrationId: account.registrationId,
      },
      include: {
        recipientRegistration: {
          include: {
            rosterMember: {
              select: {
                fullName: true,
              },
            },
          },
        },
      },
    });
    if (!assignment) {
      return NextResponse.json(
        { ok: false, error: { code: "ASSIGNMENT_NOT_FOUND", message: "No private assignment is available." } },
        { status: 404 },
      );
    }
    return NextResponse.json({
      ok: true,
      data: {
        revealAvailable: true,
        recipient: {
          fullName: assignment.recipientRegistration.rosterMember.fullName,
        },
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
      { ok: false, error: { code: "REVEAL_FAILED", message: "Could not load private reveal." } },
      { status: 500 },
    );
  }
}
