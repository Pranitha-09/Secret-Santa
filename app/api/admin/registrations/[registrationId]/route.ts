import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/authorization";
import { prisma } from "@/lib/db/prisma";

const updateSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ registrationId: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { registrationId } = await context.params;
    const parsed = updateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: { code: "VALIDATION_ERROR", message: "Choose a valid registration status." } },
        { status: 400 },
      );
    }

    const registration = await prisma.registration.findUnique({
      where: { id: registrationId },
      include: {
        event: { select: { id: true, matchingStatus: true } },
      },
    });
    if (!registration) {
      return NextResponse.json(
        { ok: false, error: { code: "REGISTRATION_NOT_FOUND", message: "Registration not found." } },
        { status: 404 },
      );
    }
    if (registration.event.matchingStatus === "GENERATED") {
      return NextResponse.json(
        { ok: false, error: { code: "MATCHING_FINALIZED", message: "Registrations cannot change after matching is generated." } },
        { status: 409 },
      );
    }

    const updated = await prisma.registration.update({
      where: { id: registrationId },
      data:
        parsed.data.status === "APPROVED"
          ? {
              status: "APPROVED",
              approvedAt: new Date(),
              approvedById: admin.id,
            }
          : {
              status: parsed.data.status,
              approvedAt: null,
              approvedById: null,
            },
      include: {
        rosterMember: {
          select: { id: true, fullName: true, rollNumber: true },
        },
      },
    });
    return NextResponse.json({ ok: true, data: { registration: updated } });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      { status: 401 },
    );
  }
}
