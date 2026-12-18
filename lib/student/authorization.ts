import { prisma } from "@/lib/db/prisma";
import { getStudentSession } from "@/lib/student/session";

export class StudentAuthorizationError extends Error {
  constructor(message = "Student authentication required") {
    super(message);
    this.name = "StudentAuthorizationError";
  }
}

export async function requireStudent() {
  const session = await getStudentSession();
  if (!session) throw new StudentAuthorizationError();

  const account = await prisma.studentAccount.findUnique({
    where: { id: session.sub },
    include: {
      rosterMember: {
        include: {
          registration: true,
        },
      },
      registration: true,
      event: true,
    },
  });
  if (
    !account ||
    account.eventId !== session.eventId ||
    account.rosterMemberId !== session.rosterMemberId ||
    account.registrationId !== session.registrationId ||
    account.authVersion !== session.authVersion ||
    account.registration.status !== "APPROVED"
  ) {
    throw new StudentAuthorizationError();
  }
  return account;
}
