import assert from "node:assert/strict";
import test from "node:test";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  clearSessionCookie,
  createSessionCookie,
  STUDENT_SESSION_COOKIE,
  STUDENT_SESSION_MAX_AGE,
} from "../lib/auth/session-cookies.ts";

test("student logout clears the login cookie with matching attributes", () => {
  const loginCookie = createSessionCookie(
    STUDENT_SESSION_COOKIE,
    "session-token",
    STUDENT_SESSION_MAX_AGE,
  );
  const logoutCookie = clearSessionCookie(
    STUDENT_SESSION_COOKIE,
    STUDENT_SESSION_MAX_AGE,
  );

  assert.equal(logoutCookie.value, "");
  assert.equal(logoutCookie.maxAge, 0);
  assert.deepEqual(
    { ...logoutCookie, value: "session-token", maxAge: loginCookie.maxAge },
    loginCookie,
  );
});

test("admin logout clears the login cookie with matching attributes", () => {
  const loginCookie = createSessionCookie(
    ADMIN_SESSION_COOKIE,
    "session-token",
    ADMIN_SESSION_MAX_AGE,
  );
  const logoutCookie = clearSessionCookie(
    ADMIN_SESSION_COOKIE,
    ADMIN_SESSION_MAX_AGE,
  );

  assert.equal(logoutCookie.value, "");
  assert.equal(logoutCookie.maxAge, 0);
  assert.deepEqual(
    { ...logoutCookie, value: "session-token", maxAge: loginCookie.maxAge },
    loginCookie,
  );
});
