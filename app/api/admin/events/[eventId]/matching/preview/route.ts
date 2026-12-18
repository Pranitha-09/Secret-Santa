import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/authorization";
import { AuthorizationError } from "@/lib/auth/authorization";
import { getMatchingPreview, MatchingError } from "@/lib/matching/event-matching";

export async function GET(
  _request: Request,
  context: { params: Promise<{ eventId: string }> },
) {
  try {
    await requireAdmin();
    const { eventId } = await context.params;
    const { event, eligible } = await getMatchingPreview(eventId, true);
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
        eligibleParticipantCount: eligible.length,
        validationStatus: "READY",
      },
    });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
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
          data: {
            validationStatus: "NOT_READY",
          },
        },
        { status },
      );
    }
    return NextResponse.json(
      {
        ok: false,
        error: { code: "MATCHING_PREVIEW_FAILED", message: "Could not load matching validation." },
      },
      { status: 500 },
    );
  }
}
