import assert from "node:assert/strict";
import test from "node:test";
import { passwordChangeSchema } from "../lib/validation/password-change.ts";

const validInput = {
  currentPassword: "oldPassword1234",
  newPassword: "differentPassword5678",
  confirmNewPassword: "differentPassword5678",
};

test("accepts a strong changed password", () => {
  assert.equal(passwordChangeSchema.safeParse(validInput).success, true);
});

test("rejects a password confirmation mismatch", () => {
  const result = passwordChangeSchema.safeParse({
    ...validInput,
    confirmNewPassword: "anotherPassword5678",
  });

  assert.equal(result.success, false);
  assert.ok(result.error.issues.some((issue) => issue.path[0] === "confirmNewPassword"));
});

test("rejects passwords that are too short or lack a letter or number", () => {
  for (const newPassword of ["short1", "allletterswithoutdigits", "123456789012"]) {
    const result = passwordChangeSchema.safeParse({
      ...validInput,
      newPassword,
      confirmNewPassword: newPassword,
    });
    assert.equal(result.success, false);
  }
});

test("rejects reusing the current password", () => {
  const result = passwordChangeSchema.safeParse({
    currentPassword: "samePassword1234",
    newPassword: "samePassword1234",
    confirmNewPassword: "samePassword1234",
  });

  assert.equal(result.success, false);
  assert.ok(result.error.issues.some((issue) => issue.path[0] === "newPassword"));
});

test("rejects client-supplied account identity fields", () => {
  const result = passwordChangeSchema.safeParse({
    ...validInput,
    studentId: "another-account",
  });

  assert.equal(result.success, false);
});
