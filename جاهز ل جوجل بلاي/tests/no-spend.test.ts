import "./setup.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadNoSpendDays, saveNoSpendDays, type Expense } from "../src/lib/expenses.ts";
import { analyzeLoggingInactivity } from "../src/lib/finance.ts";

const exp = (date: string) =>
  ({ id: date, date, category: "أكل وشرب", amount: 10, note: "" }) as unknown as Expense;

test("أيام ما صرفتش بتتحفظ وتتحمّل من غير تكرار وبترفض القيم الغلط", () => {
  saveNoSpendDays(["2026-11-03", "2026-11-03", "2026-11-01"]);
  assert.deepEqual(loadNoSpendDays(), ["2026-11-01", "2026-11-03"]);
  window.localStorage.setItem("@masrofy/no-spend-days/v1", JSON.stringify(["x", 5, "2026-11-05"]));
  assert.deepEqual(loadNoSpendDays(), ["2026-11-05"]);
  window.localStorage.setItem("@masrofy/no-spend-days/v1", "not json");
  assert.deepEqual(loadNoSpendDays(), []);
});

test("تذكير الغياب ما بيزنّش لو الشخص سجّل 'ما صرفتش' امبارح", () => {
  const now = new Date(2026, 10, 10, 12);
  const e = [exp("2026-11-05")];
  assert.equal(analyzeLoggingInactivity(e, now).isInactive, true);
  assert.equal(analyzeLoggingInactivity(e, now, ["2026-11-09"]).isInactive, false);
});
