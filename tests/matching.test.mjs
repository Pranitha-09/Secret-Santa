import assert from "node:assert/strict";
import test from "node:test";
import {
  createDerangement,
  validateMatching,
} from "../lib/matching/derangement.ts";

function ids(count) {
  return Array.from({ length: count }, (_, index) => `participant-${index + 1}`);
}

for (const count of [2, 3, 10, 68]) {
  test(`creates a valid derangement for ${count} participants`, () => {
    for (let run = 0; run < 20; run += 1) {
      const participantIds = ids(count);
      const pairs = createDerangement(participantIds);
      const validation = validateMatching(participantIds, pairs);
      assert.equal(validation.valid, true);
      assert.equal(validation.participantCount, count);
      assert.equal(validation.assignmentCount, count);
      assert.equal(validation.selfAssignmentCount, 0);
      assert.equal(validation.duplicateRecipientCount, 0);
      assert.equal(validation.unassignedParticipantCount, 0);
    }
  });
}

test("rejects fewer than two participants", () => {
  assert.throws(() => createDerangement(ids(1)), /MINIMUM_TWO_PARTICIPANTS/);
});

test("rejects duplicate participant IDs", () => {
  assert.throws(
    () => createDerangement(["duplicate", "duplicate"]),
    /DUPLICATE_PARTICIPANT_IDS/,
  );
});

test("detects invalid matching mappings", () => {
  const participantIds = ids(3);
  const invalid = [
    { giverId: "participant-1", recipientId: "participant-1" },
    { giverId: "participant-2", recipientId: "participant-2" },
    { giverId: "participant-3", recipientId: "participant-3" },
  ];
  const validation = validateMatching(participantIds, invalid);
  assert.equal(validation.valid, false);
  assert.equal(validation.selfAssignmentCount, 3);
  assert.equal(validation.duplicateRecipientCount, 0);
});
