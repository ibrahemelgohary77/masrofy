import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateObservation, OBSERVATION_DAYS } from "../src/lib/observation.ts";
import { describeGoalReality, evaluateGoalReality } from "../src/lib/goalReality.ts";
import type { Expense } from "../src/lib/expenses.ts";

const exp = (date: string, category: string, amount: number) =>
  ({ id: `${date}-${category}-${amount}`, date, category, amount, note: "" }) as unknown as Expense;
const now = new Date(2026, 11, 20, 12);

test("يوم 'ما صرفتش' بيتحسب يوم مكتمل", () => {
  const e = [exp("2026-12-01", "أكل", 90), exp("2026-12-02", "أكل", 60)];
  const o = evaluateObservation({ expenses: e, noSpendDays: ["2026-12-03"], now });
  assert.equal(o.daysDone, 3);
  assert.equal(o.complete, false);
  assert.equal(o.avgDaily, 50); // (90+60+0)/3
});

test("7 أيام (منهم يوم من غير صرف) = ملاحظة مكتملة وتقدير شهري", () => {
  const e = [
    exp("2026-12-01", "أكل", 90),
    exp("2026-12-02", "مواصلات", 35),
    exp("2026-12-03", "أكل", 60),
    exp("2026-12-05", "أكل", 120),
    exp("2026-12-06", "مواصلات", 45),
    exp("2026-12-07", "أكل", 70),
  ];
  const o = evaluateObservation({ expenses: e, noSpendDays: ["2026-12-04"], now });
  assert.equal(o.daysDone, OBSERVATION_DAYS);
  assert.equal(o.complete, true);
  assert.equal(o.variableSpent, 420);
  assert.equal(o.avgDaily, 60);
  assert.equal(o.projectedMonthly, 1800);
  assert.equal(o.topCategories[0].category, "أكل");
});

test("الإيجار والفواتير بتتحسب شهرية مش بتتضرب في 30", () => {
  const e = [exp("2026-12-01", "سكن وإيجار", 3000), exp("2026-12-01", "أكل", 100), exp("2026-12-02", "أكل", 100)];
  const o = evaluateObservation({ expenses: e, now });
  assert.equal(o.fixedMonthly, 3000);
  assert.equal(o.avgDaily, 100);
  assert.equal(o.projectedMonthly, 6000); // 100*30 + 3000
});

test("القياس بيثبت على أول 7 أيام ومبيتأثرش بالأيام اللي بعدها", () => {
  const first = Array.from({ length: 7 }, (_, i) => exp(`2026-12-0${i + 1}`, "أكل", 100));
  const later = [exp("2026-12-15", "أكل", 5000)];
  const o = evaluateObservation({ expenses: [...first, ...later], now });
  assert.equal(o.avgDaily, 100);
});

test("أيام مستقبلية مش بتتحسب", () => {
  const o = evaluateObservation({ expenses: [exp("2026-12-25", "أكل", 100)], noSpendDays: ["2026-12-26"], now });
  assert.equal(o.daysDone, 0);
});

test("سيناريو المستخدم: 13000 دخل و50000 تحويشة وهدف 300000 في 24 شهر", () => {
  const g = evaluateGoalReality({
    income: 13000, savings: 50000, debtPayment: 0, goalAmount: 300000, goalMonths: 24, observedMonthlySpend: null,
  });
  assert.ok(g);
  assert.equal(g.remaining, 250000);
  assert.equal(g.requiredMonthly, 10417);
  assert.equal(Math.round(g.requiredShare * 100), 80);
  assert.equal(g.maxMonthlySpend, 2583);
  assert.equal(g.maxDailySpend, 86);
  assert.equal(g.impossibleOnIncome, false);
  assert.equal(g.observed, null);
});

test("بعد الملاحظة: مصروف 1800 = الهدف واقعي وأسرع من المدة", () => {
  const g = evaluateGoalReality({
    income: 13000, savings: 50000, debtPayment: 0, goalAmount: 300000, goalMonths: 24, observedMonthlySpend: 1800,
  })!;
  assert.equal(g.observed?.surplus, 11200);
  assert.equal(g.observed?.coversGoal, true);
  assert.equal(g.observed?.monthsNeeded, 23);
  assert.equal(g.observed?.runwayMonths, 27.8);
  const text = describeGoalReality(g).join(" ");
  assert.match(text, /كفاية لهدفك/);
  assert.match(text, /سنتين/);
});

test("بعد الملاحظة: مصروف عالي = بنقول الفجوة بالأرقام", () => {
  const g = evaluateGoalReality({
    income: 13000, savings: 50000, debtPayment: 0, goalAmount: 300000, goalMonths: 24, observedMonthlySpend: 6000,
  })!;
  assert.equal(g.observed?.coversGoal, false);
  assert.equal(g.observed?.surplus, 7000);
  assert.equal(g.observed?.shortfallMonthly, 3417);
  assert.equal(g.observed?.monthsNeeded, 36);
});

test("هدف أكبر من الدخل نفسه = impossibleOnIncome", () => {
  const g = evaluateGoalReality({
    income: 5000, savings: 0, debtPayment: 500, goalAmount: 300000, goalMonths: 12, observedMonthlySpend: null,
  })!;
  assert.equal(g.impossibleOnIncome, true);
  assert.match(describeGoalReality(g).join(" "), /تعديل/);
});

test("هدف متحقق بالفعل، وبيانات ناقصة = null", () => {
  const done = evaluateGoalReality({ income: 9000, savings: 400000, debtPayment: 0, goalAmount: 300000, goalMonths: 12, observedMonthlySpend: null })!;
  assert.equal(done.alreadyReached, true);
  assert.equal(evaluateGoalReality({ income: 9000, savings: 0, debtPayment: 0, goalAmount: 0, goalMonths: 12, observedMonthlySpend: null }), null);
});

import { parseGoalText, capWeeklyTargetByGoal } from "../src/lib/goalReality.ts";
import { evaluateRecentSpend } from "../src/lib/observation.ts";

test("جملة الهدف: المبلغ والمدة بيتفهموا منها", () => {
  assert.deepEqual(parseGoalText("أحوش 300 ألف جنيه في سنتين"), { amount: 300000, months: 24 });
  assert.deepEqual(parseGoalText("20000 في 8 شهور"), { amount: 20000, months: 8 });
  assert.deepEqual(parseGoalText("في 8 شهور أجمع ٢٠٬٠٠٠"), { amount: 20000, months: 8 });
  assert.deepEqual(parseGoalText("عربية بـ 450 ألف في 3 سنين"), { amount: 450000, months: 36 });
  assert.deepEqual(parseGoalText("جهاز عروسة"), {});
  assert.deepEqual(parseGoalText("أحوش 50000 في سنة"), { amount: 50000, months: 12 });
});

test("سقف الأسبوع بيتربط بالهدف: 86 جنيه في اليوم بدل 183", () => {
  const g = evaluateGoalReality({
    income: 13000, savings: 50000, debtPayment: 0, goalAmount: 300000, goalMonths: 24, observedMonthlySpend: 1800,
  })!;
  const weekly = capWeeklyTargetByGoal(1285, g);
  assert.equal(weekly, 603);
  assert.equal(Math.floor(weekly / 7), 86);
});

test("هدف مش متحقق بصرف الشخص: السقف يثبت على صرفه الحالي مش على الحد النظري", () => {
  const g = evaluateGoalReality({
    income: 13000, savings: 50000, debtPayment: 0, goalAmount: 300000, goalMonths: 24, observedMonthlySpend: 6000,
  })!;
  assert.equal(capWeeklyTargetByGoal(9999, g), 1400);
});

test("من غير هدف أو هدف مستحيل: الخطة زي ما هي", () => {
  assert.equal(capWeeklyTargetByGoal(1285, null), 1285);
  const impossible = evaluateGoalReality({
    income: 5000, savings: 0, debtPayment: 500, goalAmount: 300000, goalMonths: 12, observedMonthlySpend: null,
  })!;
  assert.equal(capWeeklyTargetByGoal(800, impossible), 800);
});

test("الإيجار بيتخصم من السقف المتغيّر", () => {
  const g = evaluateGoalReality({
    income: 13000, savings: 50000, debtPayment: 0, goalAmount: 300000, goalMonths: 24, observedMonthlySpend: 5000,
  })!;
  assert.equal(capWeeklyTargetByGoal(9999, g, 1000), Math.round((4000 * 7) / 30));
});

test("التقدير المستمر: مصروف كبير مرة واحدة بيدوب بعد ما التسجيل يكمّل", () => {
  const days = Array.from({ length: 30 }, (_, i) => `2026-12-${String(i + 1).padStart(2, "0")}`);
  const e: Expense[] = days.map((d) => exp(d, "أكل", 60));
  e.push(exp("2026-12-02", "صحة وعلاج", 600));
  const first = evaluateObservation({ expenses: e, now: new Date(2026, 11, 31, 12) });
  const recent = evaluateRecentSpend({ expenses: e, now: new Date(2026, 11, 31, 12) });
  assert.ok(first.avgDaily > 140);
  assert.equal(recent.daysDone, 30);
  assert.equal(recent.avgDaily, 80);
  assert.ok(recent.projectedMonthly < first.projectedMonthly / 1.5);
});

test("التقدير المستمر بياخد آخر 30 يوم بس", () => {
  const old = Array.from({ length: 10 }, (_, i) => exp(`2026-10-${String(i + 1).padStart(2, "0")}`, "أكل", 1000));
  const recentDays = Array.from({ length: 30 }, (_, i) => exp(`2026-12-${String(i + 1).padStart(2, "0")}`, "أكل", 50));
  const r = evaluateRecentSpend({ expenses: [...old, ...recentDays], now: new Date(2026, 11, 31, 12) });
  assert.equal(r.avgDaily, 50);
});
