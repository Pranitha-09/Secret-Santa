import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { studentLoginSchema } from "@/lib/validation/student";
import {
  createStudentSession,
  studentSessionCookie,
} from "@/lib/student/session";

export async function POST(request: Request) {
  const parsed = studentLoginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "INVALID_CREDENTIALS", message: "Invalid roll number or password." } },
      { status: 401 },
    );
  }

  const event = await prisma.event.findFirst({
    where: { lifecycleStatus: "ACTIVE" },
    orderBy: { createdAt: "desc" },
  });
  if (!event) {
    return NextResponse.json(
      { ok: false, error: { code: "INVALID_CREDENTIALS", message: "Invalid roll number or password." } },
      { status: 401 },
    );
  }
  const rosterMember = await prisma.rosterMember.findFirst({
    where: {
      eventId: event.id,
      rollNumber: parsed.data.rollNumber,
      isActive: true,
    },
    include: {
      studentAccount: true,
      registration: true,
    },
  });
  if (
    !rosterMember ||
    !rosterMember.studentAccount ||
    !rosterMember.registration ||
    rosterMember.registration.status !== "APPROVED"
  ) {
    await bcrypt.compare(parsed.data.password, "$2b$12$invalid.invalid.invalid.invalid.invalid.invalid.invalid.invalid");
    return NextResponse.json(
      { ok: false, error: { code: "INVALID_CREDENTIALS", message: "Invalid roll number or password." } },
      { status: 401 },
    );
  }
  const passwordMatches = await bcrypt.compare(
    parsed.data.password,
    rosterMember.studentAccount.passwordHash,
  );
  if (!passwordMatches) {
    return NextResponse.json(
      { ok: false, error: { code: "INVALID_CREDENTIALS", message: "Invalid roll number or password." } },
      { status: 401 },
    );
  }

  const token = await createStudentSession({
    sub: rosterMember.studentAccount.id,
    eventId: event.id,
    rosterMemberId: rosterMember.id,
    registrationId: rosterMember.registration.id,
    authVersion: rosterMember.studentAccount.authVersion,
  });
  const response = NextResponse.json({
    ok: true,
    data: {
      student: {
        rollNumber: rosterMember.rollNumber,
        fullName: rosterMember.fullName,
      },
    },
  });
  response.cookies.set(studentSessionCookie(token));
  return response;
}
