import assert from "node:assert/strict";
import test from "node:test";
import jwt from "jsonwebtoken";
import { createSessionToken, getJwtSecret, normalizeEmail, validatePassword } from "./auth.js";

test("normalizes email addresses before account lookup", () => {
  assert.equal(normalizeEmail("  USER@Example.COM "), "user@example.com");
});

test("rejects malformed email addresses", () => {
  assert.throws(() => normalizeEmail("not-an-email"), { status: 400 });
});

test("password validation enforces bcrypt's safe input range", () => {
  assert.equal(validatePassword("password8"), "password8");
  assert.throws(() => validatePassword("short"), { status: 400 });
  assert.throws(() => validatePassword("é".repeat(37)), { status: 400 });
});

test("session tokens require a strong secret and expire after seven days", () => {
  const secret = "test-secret-with-more-than-thirty-two-bytes";
  assert.throws(() => getJwtSecret("too-short"));
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = secret;
  try {
    const token = createSessionToken("user-id");
    const payload = jwt.verify(token, secret);
    assert.equal(payload.sub, "user-id");
    assert.equal(payload.exp - payload.iat, 7 * 24 * 60 * 60);
  } finally {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});
