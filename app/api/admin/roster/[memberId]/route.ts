import { NextResponse } from "next/server";
import { AuthorizationError } from "@/lib/auth/authorization";
import { requireAdmin } from "@/lib/admin/authorization";
import { normalizeRosterKey, normalizeRosterName } from "@/lib/admin/roster";
import { prisma } from "@/lib/db/prisma";
import { updateRosterMemberSchema } from "@/lib/validation/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ memberId: string }> },
) {
  try {
    await requireAdmin();
    const { memberId } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = updateRosterMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: { code: "VALIDATION_ERROR", message: "Enter a valid name." } },
        { status: 400 },
      );
    }
    const member = await prisma.rosterMember.findUnique({
      where: { id: memberId },
      include: { registration: true },
    });
    if (!member) {
      return NextResponse.json(
        { ok: false, error: { code: "MEMBER_NOT_FOUND", message: "Roster member not found." } },
        { status: 404 },
      );
    }
    if (member.registration) {
      return NextResponse.json(
        { ok: false, error: { code: "MEMBER_HAS_REGISTRATION", message: "Name cannot be edited after registration exists." } },
        { status: 409 },
      );
    }
    const name = normalizeRosterName(parsed.data.name);
    const key = normalizeRosterKey(name);
    const duplicate = await prisma.rosterMember.findFirst({
      where: { eventId: member.eventId, normalizedName: key, id: { not: member.id } },
    });
    if (duplicate) {
      return NextResponse.json(
        { ok: false, error: { code: "DUPLICATE_NAME", message: "This name is already in the roster." } },
        { status: 409 },
      );
    }
    const updated = await prisma.rosterMember.update({
      where: { id: member.id },
      data: { fullName: name, normalizedName: key },
    });
    return NextResponse.json({ ok: true, data: { member: updated } });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
        { status: 401 },
      );
    }
    return NextResponse.json(
      { ok: false, error: { code: "SERVER_ERROR", message: "Could not update the roster member." } },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ memberId: string }> },
) {
  try {
    await requireAdmin();
    const { memberId } = await context.params;
    const body = await request.json().catch(() => null);
    const eventId =
      body && typeof body.eventId === "string"
        ? body.eventId.trim()
        : "";
    if (!eventId) {
      return NextResponse.json(
        { ok: false, error: { code: "VALIDATION_ERROR", message: "Event ID is required." } },
        { status: 400 },
      );
    }
    const member = await prisma.rosterMember.findUnique({
      where: { id: memberId },
      include: {
        registration: {
          include: {
            wishlist: true,
            assignmentsGiven: { select: { id: true } },
            assignmentsReceived: { select: { id: true } },
          },
        },
      },
    });
    if (!member) {
      return NextResponse.json(
        { ok: false, error: { code: "MEMBER_NOT_FOUND", message: "Roster member not found." } },
        { status: 404 },
      );
    }
    if (member.eventId !== eventId) {
      return NextResponse.json(
        { ok: false, error: { code: "MEMBER_EVENT_MISMATCH", message: "This roster member does not belong to the selected event." } },
        { status: 409 },
      );
    }
    if (member.registration) {
      const assignmentCount =
        member.registration.assignmentsGiven.length +
        member.registration.assignmentsReceived.length;
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "MEMBER_HAS_HISTORY",
            message: assignmentCount > 0
              ? "This member cannot be deleted because they have a registration or Secret Santa assignment history."
              : "This member cannot be deleted because they have an existing registration or wishlist record.",
          },
        },
        { status: 409 },
      );
    }
    await prisma.rosterMember.delete({
      where: { id: member.id },
    });
    return NextResponse.json({
      ok: true,
      data: {
        deletedMemberId: member.id,
        eventId: member.eventId,
      },
    });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
        { status: 401 },
      );
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      String(error.code).startsWith("P200")
    ) {
      return NextResponse.json(
        { ok: false, error: { code: "DELETE_RESTRICTED", message: "This member cannot be deleted because related records exist." } },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { ok: false, error: { code: "SERVER_ERROR", message: "Could not remove the roster member." } },
      { status: 500 },
    );
  }
}
