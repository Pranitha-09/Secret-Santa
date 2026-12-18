import { randomInt } from "node:crypto";

export type MatchingPair = {
  giverId: string;
  recipientId: string;
};

export type MatchingValidation = {
  participantCount: number;
  assignmentCount: number;
  selfAssignmentCount: number;
  duplicateRecipientCount: number;
  unassignedParticipantCount: number;
  valid: boolean;
};

function secureShuffle<T>(values: readonly T[]): T[] {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1);
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }
  return shuffled;
}

export function validateMatching(
  participantIds: readonly string[],
  pairs: readonly MatchingPair[],
): MatchingValidation {
  const participants = new Set(participantIds);
  const giverIds = new Set(pairs.map((pair) => pair.giverId));
  const recipientIds = pairs.map((pair) => pair.recipientId);
  const uniqueRecipients = new Set(recipientIds);
  const selfAssignmentCount = pairs.filter(
    (pair) => pair.giverId === pair.recipientId,
  ).length;
  const duplicateRecipientCount =
    recipientIds.length - uniqueRecipients.size;
  const unassignedParticipantCount =
    participantIds.filter(
      (participantId) =>
        !giverIds.has(participantId) ||
        !recipientIds.includes(participantId),
    ).length;
  const everyPairIsValid = pairs.every(
    (pair) =>
      participants.has(pair.giverId) &&
      participants.has(pair.recipientId) &&
      pair.giverId !== pair.recipientId,
  );

  return {
    participantCount: participantIds.length,
    assignmentCount: pairs.length,
    selfAssignmentCount,
    duplicateRecipientCount,
    unassignedParticipantCount,
    valid:
      participantIds.length >= 2 &&
      everyPairIsValid &&
      pairs.length === participantIds.length &&
      giverIds.size === participantIds.length &&
      uniqueRecipients.size === participantIds.length &&
      selfAssignmentCount === 0 &&
      unassignedParticipantCount === 0,
  };
}

export function createDerangement(participantIds: readonly string[]): MatchingPair[] {
  if (participantIds.length < 2) {
    throw new Error("MINIMUM_TWO_PARTICIPANTS");
  }
  const uniqueIds = [...new Set(participantIds)];
  if (uniqueIds.length !== participantIds.length) {
    throw new Error("DUPLICATE_PARTICIPANT_IDS");
  }

  for (let attempt = 0; attempt < 128; attempt += 1) {
    const recipients = secureShuffle(uniqueIds);
    const pairs = uniqueIds.map((giverId, index) => ({
      giverId,
      recipientId: recipients[index],
    }));
    if (validateMatching(uniqueIds, pairs).valid) {
      return pairs;
    }
  }

  throw new Error("DERANGEMENT_GENERATION_FAILED");
}
