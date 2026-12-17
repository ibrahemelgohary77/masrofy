import "./setup.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  clampPayday,
  getBudgetCycle,
  isDateInCycle,
  loadIncomeEntries,
  loadIncomeSettings,
  saveIncomeEntries,
  saveIncomeSettings,
  sumExtraIncome,
} from "../src/lib/cycle.ts";
import { evaluateCategoryBudgets, evaluateDailyCategoryLimits, sumForCycle, type Expense } from "../src/lib/expenses.ts";

const exp = (date: string, category: string, amount: number) =>
  ({ id: `${date}-${category}-${amount}`, date, category, amount, note: "" }) as unknown as Expense;

test("يوم القبض 1 = الشهر الميلادي بالظبط", () => {
  const c = getBudgetCycle(new Date(2026, 11, 2), 1);
  assert.equal(c.startKey, "2026-12-01");
  assert.equal(c.endKey, "2026-12-31");
  assert.equal(c.daysTotal, 31);
  assert.equal(c.daysLeft, 30);
});

test("يوم القبض 27 وإحنا 2 ديسمبر: الدورة من 27 نوفمبر لـ 26 ديسمبر", () => {
  const c = getBudgetCycle(new Date(2026, 11, 2), 27);
  assert.equal(c.startKey, "2026-11-27");
  assert.equal(c.endKey, "2026-12-26");
  assert.equal(c.daysLeft, 25);
});

test("يوم القبض نفسه بيبدأ دورة جديدة، واليوم اللي قبله آخر يوم في القديمة", () => {
  const onPayday = getBudgetCycle(new Date(2026, 10, 27), 27);
  assert.equal(onPayday.startKey, "2026-11-27");
  assert.equal(onPayday.daysLeft, onPayday.daysTotal);
  const dayBefore = getBudgetCycle(new Date(2026, 10, 26), 27);
  assert.equal(dayBefore.startKey, "2026-10-27");
  assert.equal(dayBefore.endKey, "2026-11-26");
  assert.equal(dayBefore.daysLeft, 1);
});

test("عبور رأس السنة", () => {
  const c = getBudgetCycle(new Date(2027, 0, 5), 15);
  assert.equal(c.startKey, "2026-12-15");
  assert.equal(c.endKey, "2027-01-14");
  assert.equal(isDateInCycle("2026-12-31", c), true);
  assert.equal(isDateInCycle("2027-01-15", c), false);
});

test("يوم القبض بيتحصر بين 1 و28", () => {
  assert.equal(clampPayday(31), 28);
  assert.equal(clampPayday(0), 1);
  assert.equal(clampPayday("abc"), 1);
  assert.equal(clampPayday(27.4), 27);
});

test("الليمت اليومي بيحسب من يوم القبض مش من أول الشهر", () => {
  const now = new Date(2026, 11, 2); // 2 ديسمبر
  const cycle = getBudgetCycle(now, 27);
  const e = [
    exp("2026-11-20", "أكل وشرب", 5000), // قبل الدورة: مش بيتحسب
    exp("2026-11-28", "أكل وشرب", 500), // جوه الدورة
  ];
  const [row] = evaluateDailyCategoryLimits(e, { "أكل وشرب": 3000 }, now, cycle);
  assert.equal(row.spentThisMonth, 500);
  assert.equal(row.daysLeft, 25);
  assert.equal(row.dailyAllowance, 100); // (3000-500)/25
  const [status] = evaluateCategoryBudgets(e, { "أكل وشرب": 3000 }, now, cycle);
  assert.equal(status.spent, 500);
  assert.equal(sumForCycle(e, cycle), 500);
});

test("الدخل الإضافي بيتجمع للدورة الحالية بس", () => {
  const cycle = getBudgetCycle(new Date(2026, 11, 2), 27);
  const entries = [
    { id: "a", date: "2026-11-26", amount: 900, note: "" },
    { id: "b", date: "2026-11-30", amount: 1200, note: "شغل" },
    { id: "c", date: "2026-12-01", amount: 300.5, note: "" },
  ];
  assert.equal(sumExtraIncome(entries, cycle), 1500.5);
});

test("الإعدادات والدخل الإضافي بيتحفظوا ويتنضّفوا", () => {
  saveIncomeSettings({ payday: 40, incomeType: "irregular" });
  assert.deepEqual(loadIncomeSettings(), { payday: 28, incomeType: "irregular" });
  window.localStorage.setItem("@masrofy/income-settings/v1", "garbage");
  assert.deepEqual(loadIncomeSettings(), { payday: 1, incomeType: "fixed" });
  saveIncomeEntries([{ id: "x", date: "2026-12-01", amount: 100, note: "n" }]);
  window.localStorage.setItem(
    "@masrofy/income-entries/v1",
    JSON.stringify([{ id: "ok", date: "2026-12-01", amount: 5 }, { id: "bad", date: "x", amount: 5 }, { id: "neg", date: "2026-12-01", amount: -1 }]),
  );
  assert.deepEqual(loadIncomeEntries().map((e) => e.id), ["ok"]);
});
