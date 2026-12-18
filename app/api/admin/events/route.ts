import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/authorization";
import { prisma } from "@/lib/db/prisma";
import { eventSchema } from "@/lib/validation/admin";

function optionalDate(value: string | undefined) {
  return value ? new Date(value) : null;
}

export async function GET() {
  try {
    await requireAdmin();
    const events = await prisma.event.findMany({
      include: {
        _count: {
          select: { roster: true, registrations: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ ok: true, data: { events } });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
      { status: 401 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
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
      if (parsed.data.lifecycleStatus === "ACTIVE") {
        const activeEvent = await tx.event.findFirst({
          where: { lifecycleStatus: "ACTIVE" },
          select: { id: true },
        });
        if (activeEvent) {
          throw new Error("ACTIVE_EVENT_EXISTS");
        }
      }

      return tx.event.create({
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
          registrationStatus: "NOT_OPEN",
          matchingStatus: "NOT_GENERATED",
          status: parsed.data.lifecycleStatus === "ACTIVE" ? "OPEN" : "DRAFT",
          createdById: admin.id,
        },
      });
    });

    return NextResponse.json(
      { ok: true, data: { event } },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error && error.message === "ACTIVE_EVENT_EXISTS") {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "ACTIVE_EVENT_EXISTS",
            message: "An active event already exists.",
          },
        },
        { status: 409 },
      );
    }
    if (error instanceof Error && error.name === "AuthorizationError") {
      return NextResponse.json(
        { ok: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
        { status: 401 },
      );
    }
    return NextResponse.json(
      { ok: false, error: { code: "SERVER_ERROR", message: "Could not create the event." } },
      { status: 500 },
    );
  }
}
