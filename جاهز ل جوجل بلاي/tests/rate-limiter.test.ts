import { test } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response } from "express";
import { createRateLimiter } from "../src/lib/rateLimit.ts";

function run(limiter: ReturnType<typeof createRateLimiter>, ip: string) {
  let status = 200;
  let passed = false;
  const headers: Record<string, string> = {};
  const res = {
    setHeader: (k: string, v: string) => void (headers[k] = v),
    status: (c: number) => {
      status = c;
      return { json: () => undefined };
    },
  } as unknown as Response;
  limiter({ ip, socket: {} } as unknown as Request, res, () => void (passed = true));
  return { status, passed, headers };
}

test("الـ rate limiter: بيسمح بالحد ويرفض اللي بعده بـ 429", () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 3, message: "x" });
  for (let i = 0; i < 3; i++) assert.equal(run(limiter, "1.1.1.1").passed, true);
  const blocked = run(limiter, "1.1.1.1");
  assert.equal(blocked.passed, false);
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers["Retry-After"]) > 0);
});

test("الـ rate limiter: كل IP له عداد مستقل", () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 1, message: "x" });
  assert.equal(run(limiter, "2.2.2.2").passed, true);
  assert.equal(run(limiter, "3.3.3.3").passed, true);
  assert.equal(run(limiter, "2.2.2.2").passed, false);
});
