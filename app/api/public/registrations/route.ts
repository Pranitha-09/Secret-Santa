import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";

const registrationSchema = z.object({
  eventId: z.string().cuid(),
  rosterMemberId: z.string().cuid(),
});

export async function POST(request: Request) {
  const parsed = registrationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: "Choose a valid name from the roster." } },
      { status: 400 },
    );
  }

  try {
    const registration = await prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({
        where: { id: parsed.data.eventId },
        select: {
          id: true,
          lifecycleStatus: true,
          registrationStatus: true,
        },
      });
      if (!event) {
        throw new Error("EVENT_NOT_FOUND");
      }
      if (
        event.lifecycleStatus !== "ACTIVE" ||
        event.registrationStatus !== "OPEN"
      ) {
        throw new Error("REGISTRATION_CLOSED");
      }
      const member = await tx.rosterMember.findFirst({
        where: {
          id: parsed.data.rosterMemberId,
          eventId: parsed.data.eventId,
          isActive: true,
        },
        select: { id: true },
      });
      if (!member) {
        throw new Error("ROSTER_MEMBER_NOT_FOUND");
      }
      const existing = await tx.registration.findFirst({
        where: {
          eventId: parsed.data.eventId,
          rosterMemberId: parsed.data.rosterMemberId,
        },
        select: { id: true, status: true },
      });
      if (existing) {
        throw new Error("ALREADY_REGISTERED");
      }
      return tx.registration.create({
        data: {
          eventId: parsed.data.eventId,
          rosterMemberId: parsed.data.rosterMemberId,
          status: "PENDING",
        },
        select: {
          id: true,
          status: true,
        },
      });
    });

    return NextResponse.json(
      {
        ok: true,
        data: {
          registration: {
            id: registration.id,
            status: registration.status,
          },
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const code =
      error instanceof Error ? error.message : "REGISTRATION_FAILED";
    const responses: Record<string, { status: number; message: string }> = {
      EVENT_NOT_FOUND: { status: 404, message: "The event could not be found." },
      REGISTRATION_CLOSED: { status: 409, message: "Registration is not currently open." },
      ROSTER_MEMBER_NOT_FOUND: { status: 404, message: "Choose a valid active roster name." },
      ALREADY_REGISTERED: { status: 409, message: "This name is already registered for the event." },
    };
    const response = responses[code] ?? {
      status: 500,
      message: "Registration could not be completed.",
    };
    return NextResponse.json(
      { ok: false, error: { code, message: response.message } },
      { status: response.status },
    );
  }
}
