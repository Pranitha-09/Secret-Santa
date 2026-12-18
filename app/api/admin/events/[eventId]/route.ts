import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/authorization";
import { prisma } from "@/lib/db/prisma";
import { eventSchema } from "@/lib/validation/admin";

function optionalDate(value: string | undefined) {
  return value ? new Date(value) : null;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ eventId: string }> },
) {
  try {
    await requireAdmin();
    const { eventId } = await context.params;
    const parsed = eventSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Review the event details.",
            fields: parsed.error.flatten().fieldErrors,
          },
        },
        { status: 400 },
      );
    }

    const event = await prisma.$transaction(async (tx) => {
      const existing = await tx.event.findUnique({
        where: { id: eventId },
        include: { _count: { select: { registrations: true } } },
      });
      if (!existing) {
        throw new Error("EVENT_NOT_FOUND");
      }
      if (parsed.data.lifecycleStatus === "ACTIVE" && existing.lifecycleStatus !== "ACTIVE") {
        const activeEvent = await tx.event.findFirst({
          where: {
            lifecycleStatus: "ACTIVE",
            id: { not: eventId },
          },
          select: { id: true },
        });
        if (activeEvent) throw new Error("ACTIVE_EVENT_EXISTS");
      }

      return tx.event.update({
        where: { id: eventId },
        data: {
          title: parsed.data.name,
          edition: parsed.data.edition || null,
          description: parsed.data.description || null,
          budgetType: parsed.data.budgetType,
          minimumBudget: parsed.data.minimumBudget ?? null,
          maximumBudget: parsed.data.maximumBudget ?? null,
          eventDate: optionalDate(parsed.data.eventDate),
          registrationOpenAt: optionalDate(parsed.data.registrationOpenAt),
          registrationCloseAt: optionalDate(parsed.data.registrationCloseAt),
          lifecycleStatus: parsed.data.lifecycleStatus,
          status: parsed.data.lifecycleStatus === "ACTIVE"
            ? "OPEN"
            : parsed.data.lifecycleStatus === "COMPLETED"
              ? "CLOSED"
              : parsed.data.lifecycleStatus === "ARCHIVED"
                ? "CANCELLED"
                : "DRAFT",
        },
      });
    });
    return NextResponse.json({ ok: true, data: { event } });
  } catch (error) {
    if (error instanceof Error && error.message === "EVENT_NOT_FOUND") {
      return NextResponse.json(
        { ok: false, error: { code: "EVENT_NOT_FOUND", message: "Event not found." } },
        { status: 404 },
      );
    }
    if (error instanceof Error && error.message === "ACTIVE_EVENT_EXISTS") {
      return NextResponse.json(
        { ok: false, error: { code: "ACTIVE_EVENT_EXISTS", message: "An active event already exists." } },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      { status: 401 },
    );
  }
}
