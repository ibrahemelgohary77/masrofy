import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveAllowedOrigin } from "../src/lib/cors.ts";

test("أصل تطبيق Capacitor مسموح", () => {
  assert.equal(resolveAllowedOrigin("https://localhost", ""), "https://localhost");
  assert.equal(resolveAllowedOrigin("capacitor://localhost", ""), "capacitor://localhost");
});
test("أصل غريب مرفوض، وبدون Origin مفيش CORS", () => {
  assert.equal(resolveAllowedOrigin("https://evil.example", ""), null);
  assert.equal(resolveAllowedOrigin(undefined, ""), null);
});
test("ALLOWED_ORIGINS من البيئة بتتضاف وبتتنضّف من السلاش الأخير", () => {
  assert.equal(resolveAllowedOrigin("https://app.masrofy.example", "https://app.masrofy.example/ , https://x.test"), "https://app.masrofy.example");
});
