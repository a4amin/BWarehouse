import { test } from "node:test";
import assert from "node:assert/strict";
import {
  otpRequestSchema,
  otpVerifySchema,
  listingSchema,
  canTransitionPurchase,
} from "../src/lib/validation";
import { hashToken, codeHash, equalHash, token } from "../src/lib/security";
import { listingCutoff } from "../src/lib/types";
process.env.AUTH_SECRET = "test-only-secret-at-least-thirty-two-characters";
test("public registration cannot request SuperAdmin", () => {
  assert.equal(
    otpRequestSchema.safeParse({
      email: "person@example.com",
      name: "Test Person",
      role: "superadmin",
    }).success,
    false,
  );
  const input = otpRequestSchema.parse({
    email: " Person@EXAMPLE.com ",
    name: " Test Person ",
    role: "buyer",
  });
  assert.equal(input.email, "person@example.com");
  assert.deepEqual(
    otpRequestSchema.parse({ mode: "sign-in", email: "Person@example.com" }),
    { mode: "sign-in", email: "person@example.com" },
  );
});
test("OTP requires a real challenge ID and exactly six digits", () => {
  for (const code of ["12345", "abcdef", "1234567", "123 45"])
    assert.equal(
      otpVerifySchema.safeParse({ challengeId: "abc", code }).success,
      false,
    );
});
test("OTP hashes are bound to a challenge; session tokens are high entropy", () => {
  assert.notEqual(codeHash("one", "123456"), codeHash("two", "123456"));
  assert.equal(
    equalHash(codeHash("one", "123456"), codeHash("one", "654321")),
    false,
  );
  assert.equal(equalHash("a", "abcd"), false);
  assert.equal(equalHash(hashToken("session"), hashToken("session")), true);
  assert.equal(new Set(Array.from({ length: 1000 }, token)).size, 1000);
});
test("donation listings require an Australian state and reject nonzero prices and invalid photos", () => {
  const item = {
    title: "Dining table",
    description: "A solid timber dining table in good condition.",
    category: "Furniture",
    condition: "Good",
    suburb: "Narre Warren",
    postcode: "3805",
    state: "VIC",
    images: ["f399113d-a440-4c0c-b1c5-5a15c1563219"],
  };
  assert.equal(listingSchema.safeParse(item).success, true);
  for (const patch of [
    { price_cents: -1 },
    { price_cents: 5000 },
    { state: "" },
    { state: "CA" },
    { postcode: "x" },
    { images: [] },
    { images: [...item.images, ...item.images] },
    { category: "Weapons" },
  ])
    assert.equal(listingSchema.safeParse({ ...item, ...patch }).success, false);
});
test("date ranges use rolling cutoffs and All includes older listings", () => {
  const now = Date.parse("2026-12-08T12:00:00Z");
  assert.equal(listingCutoff("all", now), null);
  assert.equal(listingCutoff("recent", now), "2026-12-05T12:00:00.000Z");
  assert.equal(listingCutoff("week", now), "2026-12-01T12:00:00.000Z");
  assert.equal(listingCutoff("two-weeks", now), "2026-11-24T12:00:00.000Z");
  assert.equal(listingCutoff("three-weeks", now), "2026-11-17T12:00:00.000Z");
});
test("purchase state machine restricts buyers and prevents skipped or terminal transitions", () => {
  assert.equal(canTransitionPurchase("buyer", "requested", "confirmed"), false);
  assert.equal(canTransitionPurchase("buyer", "confirmed", "completed"), false);
  assert.equal(canTransitionPurchase("buyer", "requested", "cancelled"), true);
  assert.equal(
    canTransitionPurchase("seller", "requested", "completed"),
    false,
  );
  assert.equal(canTransitionPurchase("seller", "requested", "confirmed"), true);
  assert.equal(canTransitionPurchase("seller", "confirmed", "completed"), true);
  assert.equal(
    canTransitionPurchase("superadmin", "completed", "cancelled"),
    false,
  );
  assert.equal(
    canTransitionPurchase("seller", "cancelled", "confirmed"),
    false,
  );
});
