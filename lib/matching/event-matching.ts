import { prisma } from "@/lib/db/prisma";
import {
  createDerangement,
  validateMatching,
  type MatchingPair,
} from "@/lib/matching/derangement";

export class MatchingError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "MatchingError";
  }
}

export async function getMatchingPreview(
  eventId: string,
  allowFinalized = false,
) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });
  if (!event) {
    throw new MatchingError("EVENT_NOT_FOUND", "Event not found.");
  }

  const eligible = await prisma.registration.findMany({
    where: {
      eventId,
      status: "APPROVED",
      rosterMember: {
        eventId,
        isActive: true,
      },
    },
    select: {
      id: true,
      eventId: true,
      rosterMemberId: true,
    },
  });

  if (event.lifecycleStatus !== "ACTIVE") {
    throw new MatchingError("EVENT_NOT_ACTIVE", "Matching requires an active event.");
  }
  if (event.registrationStatus !== "CLOSED") {
    throw new MatchingError(
      "REGISTRATION_NOT_CLOSED",
      "Registration must be closed before matching.",
    );
  }
  if (eligible.length < 2) {
    throw new MatchingError(
      "MINIMUM_TWO_PARTICIPANTS",
      "At least two approved participants are required.",
    );
  }
  if (new Set(eligible.map((participant) => participant.id)).size !== eligible.length) {
    throw new MatchingError(
      "DUPLICATE_PARTICIPANT_IDS",
      "Duplicate participant registrations were detected.",
    );
  }
  if (eligible.some((participant) => participant.eventId !== eventId)) {
    throw new MatchingError(
      "PARTICIPANT_EVENT_MISMATCH",
      "One or more participants do not belong to this event.",
    );
  }
  if (!allowFinalized && event.matchingStatus === "GENERATED") {
    throw new MatchingError(
      "MATCHING_ALREADY_FINALIZED",
      "Matching has already been generated for this event.",
    );
  }
  const existingAssignments = await prisma.assignment.count({
    where: { eventId },
  });
  if (!allowFinalized && existingAssignments > 0) {
    throw new MatchingError(
      "ASSIGNMENTS_ALREADY_EXIST",
      "Assignments already exist for this event.",
    );
  }

  return {
    event,
    eligible,
  };
}

export async function generateEventMatching(eventId: string) {
  const { eligible } = await getMatchingPreview(eventId);
  const participantIds = eligible.map((participant) => participant.id);

  let pairs: MatchingPair[];
  try {
    pairs = createDerangement(participantIds);
  } catch (error) {
    if (error instanceof Error) {
      throw new MatchingError(error.message, "Could not create a valid derangement.");
    }
    throw new MatchingError(
      "DERANGEMENT_GENERATION_FAILED",
      "Could not create a valid derangement.",
    );
  }

  const validation = validateMatching(participantIds, pairs);
  if (!validation.valid) {
    throw new MatchingError(
      "INVALID_MATCHING_RESULT",
      "The generated matching failed independent validation.",
    );
  }

  const registrationById = new Map(
    eligible.map((participant) => [participant.id, participant]),
  );

  try {
    await prisma.$transaction(async (tx) => {
    const existingEvent = await tx.event.findUnique({
      where: { id: eventId },
      select: {
        matchingStatus: true,
        registrationStatus: true,
        lifecycleStatus: true,
      },
    });
    if (!existingEvent) {
      throw new MatchingError("EVENT_NOT_FOUND", "Event not found.");
    }
    if (existingEvent.matchingStatus === "GENERATED") {
      throw new MatchingError(
        "MATCHING_ALREADY_FINALIZED",
        "Matching has already been generated for this event.",
      );
    }
    if (existingEvent.registrationStatus !== "CLOSED") {
      throw new MatchingError(
        "REGISTRATION_NOT_CLOSED",
        "Registration must be closed before matching.",
      );
    }
    if (existingEvent.lifecycleStatus !== "ACTIVE") {
      throw new MatchingError("EVENT_NOT_ACTIVE", "Matching requires an active event.");
    }

    const existingAssignments = await tx.assignment.count({
      where: { eventId },
    });
    if (existingAssignments > 0) {
      throw new MatchingError(
        "ASSIGNMENTS_ALREADY_EXIST",
        "Assignments already exist for this event.",
      );
    }

    await tx.assignment.createMany({
      data: pairs.map((pair) => {
        if (!registrationById.has(pair.giverId) || !registrationById.has(pair.recipientId)) {
          throw new MatchingError(
            "PARTICIPANT_EVENT_MISMATCH",
            "A participant does not belong to this event.",
          );
        }
        return {
          eventId,
          giverRegistrationId: pair.giverId,
          recipientRegistrationId: pair.recipientId,
        };
      }),
    });

    await tx.event.update({
      where: { id: eventId },
      data: {
        matchingStatus: "GENERATED",
        assignmentsGeneratedAt: new Date(),
        status: "ASSIGNMENTS_GENERATED",
      },
    });
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      String(error.code).startsWith("P200")
    ) {
      throw new MatchingError(
        "MATCHING_ALREADY_FINALIZED",
        "Matching has already been generated or assignments are in conflict.",
      );
    }
    throw error;
  }

  return validation;
}
