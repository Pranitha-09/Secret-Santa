import assert from "node:assert/strict";
import test from "node:test";
import {
  createWishlistSchema,
  updateWishlistSchema,
} from "../lib/validation/wishlists.ts";

const validWishlist = {
  giftIdeas: ["  A book  ", "", "   ", "Tea"],
  thingsILove: "Reading and art",
  thingsToAvoid: "Strong scents",
  additionalNote: "Thank you!",
};

test("trims and ignores empty gift suggestions", () => {
  const parsed = createWishlistSchema.safeParse(validWishlist);
  assert.equal(parsed.success, true);
  assert.deepEqual(parsed.data.giftIdeas, ["A book", "Tea"]);
});

test("allows a new empty wishlist with default values", () => {
  const parsed = createWishlistSchema.safeParse({});
  assert.equal(parsed.success, true);
  assert.deepEqual(parsed.data, {
    giftIdeas: [],
    thingsILove: "",
    thingsToAvoid: "",
    additionalNote: "",
  });
});

test("rejects more than five gift suggestions, including blank entries", () => {
  const parsed = updateWishlistSchema.safeParse({
    ...validWishlist,
    giftIdeas: ["A", "B", "C", "D", "E", " "],
  });
  assert.equal(parsed.success, false);
});

test("rejects overlong fields and client-supplied identity fields", () => {
  const overlong = updateWishlistSchema.safeParse({
    ...validWishlist,
    additionalNote: "x".repeat(501),
  });
  const withIdentity = updateWishlistSchema.safeParse({
    ...validWishlist,
    registrationId: "another-student-registration",
  });
  assert.equal(overlong.success, false);
  assert.equal(withIdentity.success, false);
});

test("PATCH accepts partial updates but rejects an empty object", () => {
  const partial = updateWishlistSchema.safeParse({ thingsToAvoid: "Strong scents" });
  const empty = updateWishlistSchema.safeParse({});
  assert.equal(partial.success, true);
  assert.deepEqual(partial.data, { thingsToAvoid: "Strong scents" });
  assert.equal(empty.success, false);
});
