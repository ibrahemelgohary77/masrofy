import "./setup.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildSpendingPlanProgress,
  evaluateDailyCategoryLimits,
  type Expense,
} from "../src/lib/expenses.ts";
import { buildExpenseFeedback, evaluateAdherence, evaluateWatchdog } from "../src/lib/watchdog.ts";

const exp = (date: string, category: string, amount: number) =>
  ({ id: `${date}-${category}-${amount}`, date, category, amount, note: "" }) as unknown as Expense;

const morning = new Date(2026, 10, 10, 10, 0, 0);
const night = new Date(2026, 10, 10, 20, 0, 0);

const setup = (expenses: Expense[], now: Date, budgets = { "أكل وشرب": 2100 }) => {
  const limits = evaluateDailyCategoryLimits(expenses, budgets, now);
  const plan = buildSpendingPlanProgress({ expenses, weeklyTarget: 700, weeklySpend: 0, date: now });
  return { limits, plan };
};

test("من غير خطة ولا ليمت: الرقيب idle ويدعو لعمل خطة", () => {
  const s = evaluateWatchdog({ expenses: [], limits: [], plan: null, now: morning });
  assert.equal(s.level, "idle");
  assert.equal(s.action, "plan");
});

test("تعدّي حصة اليوم في فئة (وليمت الشهر لسه فيه) بيطلّع تنبيه هادي", () => {
  const e = [exp("2026-11-10", "أكل وشرب", 150)];
  const { limits, plan } = setup(e, morning);
  const s = evaluateWatchdog({ expenses: e, limits, plan, now: morning });
  assert.equal(s.level, "watch");
  assert.match(s.headline, /أكل وشرب/);
  assert.match(s.headline, /حصة اليوم/);
});

test("ليمت الشهر خلص بيطلّع إنذار", () => {
  const e = [exp("2026-11-03", "ترفيه", 500)];
  const { limits, plan } = setup(e, morning, { ترفيه: 400 });
  const s = evaluateWatchdog({ expenses: e, limits, plan, now: morning });
  assert.equal(s.level, "alert");
  assert.match(s.headline, /خلص/);
});

test("قرب من الحد = watch", () => {
  const e = [exp("2026-11-10", "أكل وشرب", 85)];
  const { limits, plan } = setup(e, morning);
  assert.equal(evaluateWatchdog({ expenses: e, limits, plan, now: morning }).level, "watch");
});

test("بالليل من غير تسجيل = watch بيفكّر", () => {
  const { limits, plan } = setup([], night);
  const s = evaluateWatchdog({ expenses: [], limits, plan, now: night });
  assert.equal(s.level, "watch");
  assert.match(s.headline, /ما سجلتش/);
});

test("الصبح من غير تسجيل = ok", () => {
  const { limits, plan } = setup([], morning);
  assert.equal(evaluateWatchdog({ expenses: [], limits, plan, now: morning }).level, "ok");
});

test("الرد الفوري: الأخطر يكسب", () => {
  const e = [exp("2026-11-10", "أكل وشرب", 40), exp("2026-11-10", "مواصلات", 130)];
  const { limits, plan } = setup(e, morning, { "أكل وشرب": 2100, مواصلات: 2100 });
  const fb = buildExpenseFeedback({ expense: e[1], limits, plan, now: morning });
  assert.ok(fb);
  assert.equal(fb.level, "watch");
});

test("الرد الفوري على مصروف تاريخ قديم = null", () => {
  const e = [exp("2026-11-05", "أكل وشرب", 40)];
  const { limits, plan } = setup(e, morning);
  assert.equal(buildExpenseFeedback({ expense: e[0], limits, plan, now: morning }), null);
});

test("التزام امبارح والسلسلة، واليوم من غير تسجيل بيقطعها", () => {
  const e = [
    exp("2026-11-09", "أكل وشرب", 80),
    exp("2026-11-08", "أكل وشرب", 90),
    exp("2026-11-06", "أكل وشرب", 50),
  ];
  const a = evaluateAdherence({ expenses: e, dailyTarget: 100, now: morning });
  assert.equal(a.yesterday?.within, true);
  assert.equal(a.streak, 2); // 9 و 8 ملتزمين، 7 مفيهوش تسجيل فقطع
});

test("امبارح عدّى = السلسلة صفر", () => {
  const e = [exp("2026-11-09", "أكل وشرب", 300)];
  const a = evaluateAdherence({ expenses: e, dailyTarget: 100, now: morning });
  assert.equal(a.yesterday?.within, false);
  assert.equal(a.streak, 0);
});

test("يوم 'ما صرفتش' بيوقّف تذكير المساء ويطلّع رسالة تشجيع", () => {
  const { limits, plan } = setup([], night);
  const s = evaluateWatchdog({ expenses: [], limits, plan, noSpendDays: ["2026-11-10"], now: night });
  assert.equal(s.level, "ok");
  assert.match(s.headline, /من غير صرف/);
});

test("'ما صرفتش' بيتحسب يوم ملتزم في السلسلة", () => {
  const e = [exp("2026-11-08", "أكل وشرب", 90)];
  const a = evaluateAdherence({ expenses: e, dailyTarget: 100, noSpendDays: ["2026-11-09"], now: morning });
  assert.equal(a.yesterday?.within, true);
  assert.equal(a.yesterday?.spent, 0);
  assert.equal(a.streak, 2);
});

test("يوم زاد وأسبوع سليم = تنبيه هادي مش إنذار", () => {
  const e = [exp("2026-11-10", "مشتريات", 300)];
  const plan = buildSpendingPlanProgress({ expenses: e, weeklyTarget: 700, weeklySpend: 300, date: morning });
  const s = evaluateWatchdog({ expenses: e, limits: [], plan, now: morning });
  assert.equal(s.level, "watch");
  assert.match(s.detail, /أسبوعك لسه فيه/);
  const fb = buildExpenseFeedback({ expense: e[0], limits: [], plan, now: morning });
  assert.equal(fb?.level, "watch");
});

test("يوم زاد وأسبوع خلص = إنذار", () => {
  const e = [exp("2026-11-10", "مشتريات", 300)];
  const plan = buildSpendingPlanProgress({ expenses: e, weeklyTarget: 700, weeklySpend: 800, date: morning });
  assert.equal(evaluateWatchdog({ expenses: e, limits: [], plan, now: morning }).level, "alert");
});
