import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/authorization";
import { AuthorizationError } from "@/lib/auth/authorization";
import {
  generateEventMatching,
  MatchingError,
} from "@/lib/matching/event-matching";

export async function POST(
  _request: Request,
  context: { params: Promise<{ eventId: string }> },
) {
  try {
    await requireAdmin();
    const { eventId } = await context.params;
    if (!eventId || eventId.length > 100) {
      return NextResponse.json(
        {
          ok: false,
          error: { code: "INVALID_EVENT_ID", message: "Invalid event ID." },
        },
        { status: 400 },
      );
    }
    const validation = await generateEventMatching(eventId);
    return NextResponse.json({
      ok: true,
      data: {
        matchingStatus: "GENERATED",
        summary: {
          participantCount: validation.participantCount,
          assignmentCount: validation.assignmentCount,
          selfAssignmentCount: validation.selfAssignmentCount,
          duplicateRecipientCount: validation.duplicateRecipientCount,
          unassignedParticipantCount: validation.unassignedParticipantCount,
        },
      },
    });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        {
          ok: false,
          error: { code: "UNAUTHORIZED", message: "Authentication required." },
        },
        { status: 401 },
      );
    }
    if (error instanceof MatchingError) {
      const status =
        error.code === "EVENT_NOT_FOUND"
          ? 404
          : error.code === "MATCHING_ALREADY_FINALIZED" ||
              error.code === "ASSIGNMENTS_ALREADY_EXIST"
            ? 409
            : 400;
      return NextResponse.json(
        {
          ok: false,
          error: { code: error.code, message: error.message },
        },
        { status },
      );
    }
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "MATCHING_GENERATION_FAILED",
          message: "Matching could not be generated safely.",
        },
      },
      { status: 500 },
    );
  }
}
