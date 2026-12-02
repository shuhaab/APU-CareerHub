import assert from "node:assert/strict";
import { test } from "node:test";

process.env.NEXT_PUBLIC_SUPPORT_EMAIL = "support@example.test";
const { supportEmail, SUPPORT_EMAIL, SUPPORT_MAILTO } = await import("../src/lib/support.ts");

test("supportEmail trims valid addresses and rejects missing or malformed ones", () => {
  assert.equal(supportEmail("help@uni.edu.my"), "help@uni.edu.my");
  assert.equal(supportEmail(" help@uni.edu.my "), "help@uni.edu.my");
  for (const bad of [undefined, "", "not-an-email", "a@b"]) {
    assert.throws(() => supportEmail(bad), /NEXT_PUBLIC_SUPPORT_EMAIL must be set to a valid email address/);
  }
});

test("module exports the configured address and mailto link", () => {
  assert.equal(SUPPORT_EMAIL, "support@example.test");
  assert.equal(SUPPORT_MAILTO, "mailto:support@example.test");
});
