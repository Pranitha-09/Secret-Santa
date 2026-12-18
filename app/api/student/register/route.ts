import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { studentAccountSchema } from "@/lib/validation/student";

export async function POST(request: Request) {
  const parsed = studentAccountSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Check your roll number and password.",
          fields: parsed.error.flatten().fieldErrors,
        },
      },
      { status: 400 },
    );
  }

  try {
    const account = await prisma.$transaction(async (tx) => {
      const event = await tx.event.findFirst({
        where: { lifecycleStatus: "ACTIVE" },
        orderBy: { createdAt: "desc" },
      });
      if (!event) throw new Error("NO_ACTIVE_EVENT");

      const rosterMember = await tx.rosterMember.findFirst({
        where: {
          eventId: event.id,
          isActive: true,
          rollNumber: parsed.data.rollNumber,
        },
        include: { registration: true, studentAccount: true },
      });
      if (!rosterMember) throw new Error("ROLL_NUMBER_NOT_FOUND");
      if (!rosterMember.registration) throw new Error("REGISTRATION_NOT_FOUND");
      if (rosterMember.registration.status !== "APPROVED") {
        throw new Error("REGISTRATION_NOT_APPROVED");
      }
      if (rosterMember.studentAccount) throw new Error("ACCOUNT_EXISTS");

      const passwordHash = await bcrypt.hash(parsed.data.password, 12);
      return tx.studentAccount.create({
        data: {
          eventId: event.id,
          rosterMemberId: rosterMember.id,
          registrationId: rosterMember.registration.id,
          passwordHash,
        },
        select: {
          id: true,
          eventId: true,
          rosterMemberId: true,
          registrationId: true,
        },
      });
    });

    return NextResponse.json(
      {
        ok: true,
        data: {
          accountCreated: true,
          studentAccountId: account.id,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const code = error instanceof Error ? error.message : "ACCOUNT_CREATION_FAILED";
    const statuses: Record<string, { status: number; message: string }> = {
      NO_ACTIVE_EVENT: { status: 404, message: "No active event was found." },
      ROLL_NUMBER_NOT_FOUND: { status: 404, message: "Roll number is not in the active event roster." },
      REGISTRATION_NOT_FOUND: { status: 409, message: "No registration exists for this roll number." },
      REGISTRATION_NOT_APPROVED: { status: 409, message: "Your registration has not been approved." },
      ACCOUNT_EXISTS: { status: 409, message: "An account already exists for this student." },
    };
    const response = statuses[code] ?? {
      status: 500,
      message: "Account could not be created.",
    };
    return NextResponse.json(
      { ok: false, error: { code, message: response.message } },
      { status: response.status },
    );
  }
}
