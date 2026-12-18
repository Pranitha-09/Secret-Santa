import { NextResponse } from "next/server";
import { requireStudent, StudentAuthorizationError } from "@/lib/student/authorization";

export async function GET() {
  try {
    const account = await requireStudent();
    return NextResponse.json({
      ok: true,
      data: {
        student: {
          id: account.id,
          fullName: account.rosterMember.fullName,
          rollNumber: account.rosterMember.rollNumber,
        },
        registrationStatus: account.registration.status,
        eventStatus: account.event.lifecycleStatus,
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
      { ok: false, error: { code: "SESSION_CHECK_FAILED", message: "Could not verify student session." } },
      { status: 500 },
    );
  }
}
