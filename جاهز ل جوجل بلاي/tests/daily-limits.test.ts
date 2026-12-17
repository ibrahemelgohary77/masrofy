import "./setup.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildSpendingPlanProgress,
  evaluateDailyCategoryLimits,
  type Expense,
} from "../src/lib/expenses.ts";

const exp = (date: string, category: string, amount: number, id = `${date}-${category}-${amount}`) =>
  ({ id, date, category, amount, note: "" }) as unknown as Expense;

// 10 نوفمبر 2026: باقي 21 يوم بما فيهم النهارده (نوفمبر 30 يوم)
const now = new Date(2026, 10, 10, 12, 0, 0);

test("الليمت اليومي = الباقي قبل النهارده ÷ الأيام المتبقية", () => {
  const [row] = evaluateDailyCategoryLimits(
    [exp("2026-11-02", "أكل وشرب", 900)],
    { "أكل وشرب": 3000 },
    now,
  );
  assert.equal(row.daysLeft, 21);
  assert.equal(row.dailyAllowance, 100); // (3000-900)/21
  assert.equal(row.todayRemaining, 100);
  assert.equal(row.status, "ok");
});

test("الصرف النهارده ما بيغيّرش الرقم اليومي بس بيقلّل الباقي", () => {
  const [row] = evaluateDailyCategoryLimits(
    [exp("2026-11-02", "أكل وشرب", 900), exp("2026-11-10", "أكل وشرب", 90)],
    { "أكل وشرب": 3000 },
    now,
  );
  assert.equal(row.dailyAllowance, 100);
  assert.equal(row.todayRemaining, 10);
  assert.equal(row.status, "approaching");
});

test("تعدّي اليوم بيتعلّم exceeded", () => {
  const [row] = evaluateDailyCategoryLimits(
    [exp("2026-11-10", "مواصلات", 150)],
    { مواصلات: 2100 },
    now,
  );
  assert.equal(row.dailyAllowance, 100);
  assert.equal(row.todayRemaining, -50);
  assert.equal(row.status, "exceeded");
});

test("لو ليمت الشهر خلص المسموح اليومي صفر", () => {
  const [row] = evaluateDailyCategoryLimits(
    [exp("2026-11-03", "ترفيه", 500)],
    { ترفيه: 400 },
    now,
  );
  assert.equal(row.dailyAllowance, 0);
  assert.equal(row.monthExceeded, true);
  assert.equal(row.status, "exceeded");
});

test("مصروفات شهور تانية ما بتتحسبش", () => {
  const [row] = evaluateDailyCategoryLimits(
    [exp("2026-10-30", "أكل وشرب", 5000)],
    { "أكل وشرب": 2100 },
    now,
  );
  assert.equal(row.spentThisMonth, 0);
  assert.equal(row.dailyAllowance, 100);
});

test("خطة الصرف اليومي والأسبوعي بتستثني الإيجار", () => {
  const plan = buildSpendingPlanProgress({
    expenses: [exp("2026-11-10", "أكل وشرب", 60), exp("2026-11-10", "سكن وإيجار", 3000)],
    weeklyTarget: 700,
    weeklySpend: 260,
    date: now,
  });
  assert.ok(plan);
  assert.equal(plan.dailyTarget, 100);
  assert.equal(plan.todaySpent, 60);
  assert.equal(plan.todayRemaining, 40);
  assert.equal(plan.weekRemaining, 440);
  assert.equal(buildSpendingPlanProgress({ expenses: [], weeklyTarget: 0, weeklySpend: 0, date: now }), null);
});

test("زيادة صغيرة (≤ 5 جنيه أو 5%) مش بتتعتبر تعدّي", () => {
  const e = [exp("2026-11-10", "أكل وشرب", 103)];
  const [row] = evaluateDailyCategoryLimits(e, { "أكل وشرب": 2100 }, now);
  assert.equal(row.dailyAllowance, 100);
  assert.equal(row.status, "approaching"); // 103 مش أكتر من 105 (100 + 5)
  const big = evaluateDailyCategoryLimits([exp("2026-11-10", "أكل وشرب", 110)], { "أكل وشرب": 2100 }, now)[0];
  assert.equal(big.status, "exceeded");
  const plan = buildSpendingPlanProgress({ expenses: [exp("2026-11-10", "أكل وشرب", 702 / 7 + 1)], weeklyTarget: 700, weeklySpend: 0, date: now });
  assert.equal(plan?.todayStatus, "approaching");
});
