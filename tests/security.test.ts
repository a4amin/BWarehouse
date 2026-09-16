import { test } from "node:test";
import assert from "node:assert/strict";
import {
  otpRequestSchema,
  otpVerifySchema,
  listingSchema,
  canTransitionPurchase,
} from "../src/lib/validation";
import { hashToken, codeHash, equalHash, token } from "../src/lib/security";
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
test("listings reject negative prices, duplicate image IDs and empty photos", () => {
  const item = {
    title: "Dining table",
    description: "A solid timber dining table in good condition.",
    price_cents: 5000,
    category: "Furniture",
    condition: "Good",
    suburb: "Narre Warren",
    postcode: "3805",
    images: ["f399113d-a440-4c0c-b1c5-5a15c1563219"],
  };
  assert.equal(listingSchema.safeParse(item).success, true);
  for (const patch of [
    { price_cents: -1 },
    { price_cents: 1.5 },
    { postcode: "x" },
    { images: [] },
    { images: [...item.images, ...item.images] },
    { category: "Weapons" },
  ])
    assert.equal(listingSchema.safeParse({ ...item, ...patch }).success, false);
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
