import type { EventStatus, RegistrationStatus } from "@/lib/types";

export function canGenerateAssignments(input: {
  eventStatus: EventStatus;
  registrationCloseAt: Date;
  now?: Date;
  registrationStatuses: RegistrationStatus[];
}) {
  const now = input.now ?? new Date();

  if (input.eventStatus !== "CLOSED") {
    return false;
  }

  if (now < input.registrationCloseAt) {
    return false;
  }

  const approvedCount = input.registrationStatuses.filter(
    (status) => status === "APPROVED",
  ).length;

  return approvedCount >= 2;
}
