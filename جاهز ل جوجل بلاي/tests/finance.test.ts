import "./setup.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CORE_LESSONS,
  FINANCIAL_GLOSSARY,
  GROW_MONEY_LESSONS,
  LESSONS,
  analyzeMonthlyRunRate,
  applyLedgerEntryToProfile,
  buildPlan,
  buildSavingsTimelineFromLedger,
  debtProgressFromLedger,
  evaluateGrowTrackAccess,
  getDailyLessonSchedule,
  getJourneyGuide,
  getStage,
  investmentReadiness,
  isMonthlyUpdateDue,
  ledgerFeedbackMessage,
  type FinancialProfile,
  type ProgressLedgerEntry,
} from "../src/lib/finance.ts";

const baseProfile = (over: Partial<FinancialProfile> = {}): FinancialProfile =>
  ({
    income: 9000,
    monthlyEssentials: 5000,
    debts: 0,
    debtPayment: 0,
    debtMonths: 0,
    debtInstallmentsRemaining: 0,
    savings: 0,
    goal: "",
    spendingHabits: [],
    savingOpportunity: "",
    coachAnalysis: "",
    ...over,
  }) as FinancialProfile;

let entryId = 0;
const entry = (type: ProgressLedgerEntry["type"], amount: number): ProgressLedgerEntry => ({
  id: `t${entryId++}`,
  date: "2026-12-01",
  type,
  amount,
  createdAt: "2026-12-01T10:00:00.000Z",
});

// ---------- سلامة المحتوى التعليمي ----------
test("كل الدروس: ids فريدة وفيها شرح ومثال وسؤال بإجابة صحيحة", () => {
  const ids = new Set<string>();
  for (const lesson of LESSONS) {
    assert.ok(!ids.has(lesson.id), `id مكرر: ${lesson.id}`);
    ids.add(lesson.id);
    assert.ok(lesson.title.length > 3, lesson.id);
    assert.ok(lesson.body.length > 40, `${lesson.id}: الشرح قصير`);
    assert.ok(lesson.example.lines.length > 0 && lesson.example.result, `${lesson.id}: المثال ناقص`);
    assert.ok(lesson.quiz.options.length >= 2, `${lesson.id}: خيارات السؤال`);
    assert.ok(
      Number.isInteger(lesson.quiz.correctIndex) &&
        lesson.quiz.correctIndex >= 0 &&
        lesson.quiz.correctIndex < lesson.quiz.options.length,
      `${lesson.id}: correctIndex خارج النطاق`,
    );
  }
});

test("المنهج: 11 درس أساسي (4+3+4) و6 دروس تنمية أموال", () => {
  assert.equal(CORE_LESSONS.length, 11);
  assert.equal(CORE_LESSONS.filter((l) => l.phase === "understand").length, 4);
  assert.equal(CORE_LESSONS.filter((l) => l.phase === "habits").length, 3);
  assert.equal(CORE_LESSONS.filter((l) => l.phase === "goals").length, 4);
  assert.equal(GROW_MONEY_LESSONS.length, 6);
});

test("القاموس: ids فريدة ولكل مصطلح تعريف ومثال", () => {
  const ids = new Set(FINANCIAL_GLOSSARY.map((g) => g.id));
  assert.equal(ids.size, FINANCIAL_GLOSSARY.length);
  for (const term of FINANCIAL_GLOSSARY) {
    assert.ok(term.simpleMeaning.length > 10 && term.egyptianExample.length > 10, term.id);
  }
});

// ---------- المراحل ----------
test("getStage: العجز والديون الثقيلة قبل أي هدف", () => {
  assert.equal(getStage(null, 0), "basics");
  assert.equal(getStage(baseProfile({ debts: 30000, debtPayment: 2000 }), 9800), "debts");
  assert.equal(getStage(baseProfile(), 8000), "spending");
});

test("getStage: مفيش مرحلة استثمار طول ما فيه دين", () => {
  const withSmallDebt = baseProfile({ debts: 1000, debtPayment: 500, savings: 100000 });
  assert.notEqual(getStage(withSmallDebt, 4000), "investing");
  const debtFree = baseProfile({ savings: 100000 });
  assert.equal(getStage(debtFree, 4000), "investing");
});

test("getStage: بدون ديون وبدون طوارئ = emergency", () => {
  assert.equal(getStage(baseProfile(), 4000), "emergency");
});

// ---------- الخطة ----------
test("buildPlan: عجز = rescue ومفيش تحويش مقترح", () => {
  const plan = buildPlan(baseProfile({ debts: 30000, debtPayment: 2000 }), 9800);
  assert.equal(plan.kind, "rescue");
  assert.equal(plan.saving, 0);
});

test("buildPlan: الديون الثقيلة بتتقفل قبل التحويش", () => {
  const plan = buildPlan(baseProfile({ debts: 30000, debtPayment: 2000 }), 5400);
  assert.equal(plan.kind, "debt");
  assert.ok(plan.recommendedDebtPayment >= 2000);
});

test("buildPlan: مفيش أرقام NaN أو سالبة في أي سيناريو", () => {
  const cases: [Partial<FinancialProfile>, number][] = [
    [{}, 0],
    [{ debts: 5000, debtPayment: 1000 }, 3000],
    [{ debts: 80000, debtPayment: 500 }, 4000],
    [{ savings: 50000 }, 4000],
    [{ goal: "عربية", goalAmount: 100000, goalMonths: 12 } as Partial<FinancialProfile>, 4500],
    [{ income: 3000, monthlyEssentials: 3500 }, 3500],
  ];
  for (const [over, tracked] of cases) {
    const plan = buildPlan(baseProfile(over), tracked);
    for (const key of ["saving", "flexible", "weeklyFlexible", "dailyFlexible", "extraDebt"] as const) {
      assert.ok(Number.isFinite(plan[key]) && plan[key] >= 0, `${key} غلط في ${JSON.stringify(over)}`);
    }
  }
});

// ---------- دفتر التقدم ----------
test("السداد بيقلل الدين، والسداد الزايد ما بيخليهوش سالب", () => {
  const p = baseProfile({ debts: 3000, debtPayment: 1000, debtMonths: 3, debtInstallmentsRemaining: 3 });
  const after = applyLedgerEntryToProfile(p, entry("debt-payment", 1000));
  assert.equal(after.debts, 2000);
  const over = applyLedgerEntryToProfile(p, entry("debt-payment", 99999));
  assert.ok(over.debts >= 0);
});

test("قفل الدين بالكامل بيصفّر الدين والقسط", () => {
  const p = baseProfile({ debts: 3000, debtPayment: 1000, debtMonths: 3, debtInstallmentsRemaining: 3 });
  const after = applyLedgerEntryToProfile(p, entry("debt-payoff", 3000));
  assert.equal(after.debts, 0);
  assert.equal(after.debtPayment, 0);
});

test("السحب من التوفير مش بيروح تحت الصفر، ودين جديد بيزود الدين", () => {
  const p = baseProfile({ savings: 500 });
  assert.ok(applyLedgerEntryToProfile(p, entry("saving-withdraw", 5000)).savings >= 0);
  assert.equal(applyLedgerEntryToProfile(p, entry("saving-deposit", 1500)).savings, 2000);
  assert.ok(applyLedgerEntryToProfile(p, entry("new-debt", 4000)).debts >= 4000);
});

test("نسبة سداد الدين من الدفتر", () => {
  const profile = baseProfile({ debts: 26640, debtPayment: 2000 });
  const ledger = [entry("debt-payment", 3360)];
  const progress = debtProgressFromLedger(profile, ledger);
  assert.ok(progress);
  assert.equal(progress.start, 30000);
  assert.equal(progress.pct, 11);
  assert.equal(debtProgressFromLedger(profile, []), null);
});

test("رسايل الإنجاز: قفل الدين وعتبة 25%", () => {
  const before = baseProfile({ debts: 1000, debtPayment: 500 });
  const after = applyLedgerEntryToProfile(before, entry("debt-payoff", 1000));
  assert.match(ledgerFeedbackMessage(before, after, entry("debt-payoff", 1000), [], 4000), /خلصت كل ديونك/);

  const start = baseProfile({ debts: 10000, debtPayment: 1000 });
  const paid = entry("debt-payment", 3000);
  const next = applyLedgerEntryToProfile(start, paid);
  assert.match(ledgerFeedbackMessage(start, next, paid, [], 4000), /25%/);
});

// ---------- فتح دروس الاستثمار والجاهزية ----------
test("دروس تنمية الأموال مقفولة مع وجود دين ومفتوحة بعد خلاص الدين + 3 أيام", () => {
  assert.equal(evaluateGrowTrackAccess({ profile: baseProfile({ debts: 100 }), uniqueLoggedDays: 10 }).unlocked, false);
  assert.equal(evaluateGrowTrackAccess({ profile: baseProfile(), uniqueLoggedDays: 2 }).unlocked, false);
  assert.equal(evaluateGrowTrackAccess({ profile: baseProfile(), uniqueLoggedDays: 3 }).unlocked, true);
  assert.equal(evaluateGrowTrackAccess({ profile: null, uniqueLoggedDays: 10 }).unlocked, false);
});

test("جاهزية الاستثمار: 3 شروط", () => {
  assert.equal(investmentReadiness(baseProfile({ savings: 30000 }), 4000).ready, true);
  assert.equal(investmentReadiness(baseProfile({ savings: 30000, debts: 10 }), 4000).ready, false);
  assert.equal(investmentReadiness(baseProfile({ savings: 100 }), 4000).ready, false);
});

// ---------- محرك المسار ----------
const sched = (completed: string[], todayDone: string[] = [], date = "2026-12-01") =>
  getDailyLessonSchedule({
    completedIds: completed,
    pace: { date, completedTodayIds: todayDone, extraUnlockedCount: 0 },
    trackLessons: CORE_LESSONS,
    now: new Date(`${date}T10:00:00`),
  });

const guideFor = (o: {
  completed?: string[];
  days?: number;
  loggedToday?: boolean;
  profile?: FinancialProfile | null;
  todayDone?: string[];
  monthlyUpdateDue?: boolean;
}) => {
  const completed = o.completed ?? [];
  const profile = o.profile ?? null;
  return getJourneyGuide({
    completedIds: completed,
    uniqueLoggedDays: o.days ?? 0,
    loggedToday: o.loggedToday ?? false,
    profile,
    stage: getStage(profile, 4000),
    schedule: sched(completed, o.todayDone ?? []),
    monthlyUpdateDue: o.monthlyUpdateDue ?? false,
    growUnlocked: false,
  });
};

test("المسار: أول يوم = درس ثم تسجيل، والمرحلة الحالية 'افهم'", () => {
  const g = guideFor({});
  assert.equal(g.currentId, "understand");
  assert.equal(g.next?.id, "lesson");
  assert.deepEqual(g.mission.map((m) => m.id), ["lesson", "track"]);
  assert.equal(g.steps.length, 6);
});

test("المسار: بعد حد الدروس اليومي بيروح للتسجيل", () => {
  const ids = CORE_LESSONS.slice(0, 2).map((l) => l.id);
  const g = guideFor({ completed: ids, todayDone: ids });
  assert.equal(g.next?.id, "track");
});

test("المسار: بعد التسجيل وخلاص الدروس = خلصت مهمة النهارده", () => {
  const ids = CORE_LESSONS.slice(0, 2).map((l) => l.id);
  const g = guideFor({ completed: ids, todayDone: ids, loggedToday: true });
  assert.equal(g.next, null);
  assert.equal(g.allDoneToday, true);
  assert.ok(g.tomorrow.length > 5);
});

test("المسار: 'اعمل خطتك' بتظهر بس بعد الأساسيات + 3 أيام + العادات", () => {
  const prereq = CORE_LESSONS.filter((l) => l.phase !== "goals").map((l) => l.id);
  assert.equal(guideFor({ completed: prereq.slice(0, 5), days: 3 }).mission.some((m) => m.id === "plan"), false);
  assert.equal(guideFor({ completed: prereq, days: 2 }).mission.some((m) => m.id === "plan"), false);
  const ready = guideFor({ completed: prereq, days: 3 });
  assert.equal(ready.mission[0].id, "plan");
  assert.equal(ready.currentId, "plan");
});

test("المسار: التأكيد الشهري بيظهر بس لو فيه خطة", () => {
  const prereq = CORE_LESSONS.filter((l) => l.phase !== "goals").map((l) => l.id);
  const g = guideFor({ completed: prereq, days: 5, profile: baseProfile({ debts: 5000, debtPayment: 1000 }), monthlyUpdateDue: true });
  assert.ok(g.mission.some((m) => m.id === "checkin"));
  assert.equal(guideFor({ completed: prereq, days: 5, monthlyUpdateDue: true }).mission.some((m) => m.id === "checkin"), false);
});

test("المسار: الخطوات بتتقفل بالترتيب الصحيح (done/current/upcoming)", () => {
  const prereq = CORE_LESSONS.filter((l) => l.phase !== "goals").map((l) => l.id);
  const g = guideFor({ completed: prereq, days: 3, profile: baseProfile({ debts: 5000, debtPayment: 1000 }) });
  assert.deepEqual(
    g.steps.map((s) => s.status),
    ["done", "done", "done", "done", "current", "upcoming"],
  );
});

// ---------- محاكاة سنة كاملة (regression) ----------
test("محاكاة حسن: الديون تخلص خلال 16 شهر والتوفير بيزيد", () => {
  let profile = baseProfile({
    debts: 30000,
    debtPayment: 2000,
    debtMonths: 15,
    debtInstallmentsRemaining: 15,
  });
  const spend = [9800, 9500, 9100, 8300, 7700, 7000, 6500, 6200, 6000, 5800, 5600, 5500, 5400, 5400, 5300, 5300, 5300, 5300];
  let id = 0;
  for (let m = 0; m < spend.length; m++) {
    const plan = buildPlan(profile, spend[m]);
    if (profile.debts > 0) {
      const pay = Math.min(profile.debts, Math.max(profile.debtPayment, Math.round(plan.recommendedDebtPayment * 0.9)));
      profile = applyLedgerEntryToProfile(profile, { ...entry("debt-payment", pay), id: `s${id++}` });
    }
    const saved = Math.max(0, Math.round(plan.saving * 0.9));
    if (saved > 0) profile = applyLedgerEntryToProfile(profile, { ...entry("saving-deposit", saved), id: `s${id++}` });
    assert.ok(Number.isFinite(profile.debts) && profile.debts >= 0);
    assert.ok(Number.isFinite(profile.savings) && profile.savings >= 0);
  }
  assert.equal(profile.debts, 0, "الدين لازم يخلص");
  assert.ok(profile.savings > 3000, `التوفير ${profile.savings}`);
});

// ---------- نص التذكير اليومي ----------
import { buildMissionReminder } from "../src/lib/notify.ts";

test("التذكير: بيذكر الخطوة الجاية، وبيختفي لما اليوم يخلص", () => {
  const open = buildMissionReminder(guideFor({}));
  assert.ok(open);
  assert.match(open.body, /درس|سجّل/);
  const ids = CORE_LESSONS.slice(0, 2).map((l) => l.id);
  assert.equal(buildMissionReminder(guideFor({ completed: ids, todayDone: ids, loggedToday: true })), null);
});

// ---------- حد الدرسين يوميًا والبدء من الدرس الخامس بدون إعادة ما سبق ----------
test("الدروس: درسين في اليوم بس والداخل على الدرس 5 يبدأ منه مباشرة بدون إعادة 1-4", () => {
  const completedFour = CORE_LESSONS.slice(0, 4).map((l) => l.id);

  // اليوم الجديد: مخلصش دروس النهارده، يدخل على الدرس 5 مباشرة
  const dayStart = getDailyLessonSchedule({
    completedIds: completedFour,
    pace: { date: "2026-12-01", completedTodayIds: completedFour.slice(2, 4), extraUnlockedCount: 0 },
    trackLessons: CORE_LESSONS,
    now: new Date("2026-12-02T10:00:00"),
  });
  assert.equal(dayStart.todayCount, 0);
  assert.equal(dayStart.reachedDailyCap, false);
  assert.equal(dayStart.nextTodayLesson?.id, CORE_LESSONS[4].id);

  // بعد ما يخلص الدرس 5: يفتح الدرس 6
  const afterFive = getDailyLessonSchedule({
    completedIds: [...completedFour, CORE_LESSONS[4].id],
    pace: { date: "2026-12-02", completedTodayIds: [CORE_LESSONS[4].id], extraUnlockedCount: 0 },
    trackLessons: CORE_LESSONS,
    now: new Date("2026-12-02T10:05:00"),
  });
  assert.equal(afterFive.todayCount, 1);
  assert.equal(afterFive.reachedDailyCap, false);
  assert.equal(afterFive.nextTodayLesson?.id, CORE_LESSONS[5].id);

  // بعد ما يخلص الدرس 6: يتقفل اليوم عند درسين وميفتحش الـ 7 النهارده
  const afterSix = getDailyLessonSchedule({
    completedIds: [...completedFour, CORE_LESSONS[4].id, CORE_LESSONS[5].id],
    pace: {
      date: "2026-12-02",
      completedTodayIds: [CORE_LESSONS[4].id, CORE_LESSONS[5].id],
      extraUnlockedCount: 0,
    },
    trackLessons: CORE_LESSONS,
    now: new Date("2026-12-02T10:15:00"),
  });
  assert.equal(afterSix.todayCount, 2);
  assert.equal(afterSix.reachedDailyCap, true);
  assert.equal(afterSix.nextTodayLesson, null);

  // اليوم التالي: يدخل على الدرس 7 مباشرة بدون إعادة 1-6
  const nextDay = getDailyLessonSchedule({
    completedIds: CORE_LESSONS.slice(0, 6).map((l) => l.id),
    pace: {
      date: "2026-12-02",
      completedTodayIds: [CORE_LESSONS[4].id, CORE_LESSONS[5].id],
      extraUnlockedCount: 0,
    },
    trackLessons: CORE_LESSONS,
    now: new Date("2026-12-03T09:00:00"),
  });
  assert.equal(nextDay.reachedDailyCap, false);
  assert.equal(nextDay.nextTodayLesson?.id, CORE_LESSONS[6].id);
});

// ---------- محاكاة مستخدم مديون لمدة سنة كاملة وإصلاح عيوب الدين والمتابعة ----------
test("عيوب المديون: الدين غير المقسّط، صفر الفائض، التحديث الشهري، وفاتورة أول الشهر", () => {
  // 1) دين من غير قسط ثابت: المرحلة والخطة متطابقين
  const informalDebt = baseProfile({ income: 10000, monthlyEssentials: 6000, debts: 12000, debtPayment: 0 });
  assert.equal(getStage(informalDebt, 6000), "debts");
  const informalPlan = buildPlan(informalDebt, 6000);
  assert.equal(informalPlan.kind, "debt");
  assert.ok(informalPlan.recommendedDebtPayment > 0);

  // 2) فائض صفر مع دين: خطة دين واضحة ومش بيقول تكمّل الطوارئ في شهر واحد بـ 0 جنيه
  const zeroSurplus = baseProfile({ income: 10000, monthlyEssentials: 7000, debts: 20000, debtPayment: 3000 });
  const zeroPlan = buildPlan(zeroSurplus, 7000);
  assert.equal(zeroPlan.kind, "debt");
  assert.equal(zeroPlan.saving, 0);

  // 3) التحديث الشهري ما يطلبش تحديث في أول يوم ولا بعد أسبوع من تحديث نهاية الشهر
  assert.equal(isMonthlyUpdateDue([], null, new Date("2026-12-01T10:00:00")), false);
  assert.equal(
    isMonthlyUpdateDue(
      [],
      { lastMonthlyCheckInMonth: "2026-11", lastUpdatedAt: "2026-11-28" },
      new Date("2026-12-05T10:00:00"),
    ),
    false,
  );
  assert.equal(
    isMonthlyUpdateDue(
      [],
      { lastMonthlyCheckInMonth: "2026-11", lastUpdatedAt: "2026-11-01" },
      new Date("2026-12-05T10:00:00"),
    ),
    true,
  );

  // 4) فاتورة كهرباء/نت في أول الشهر ما تتضربش × 15 في تقدير الصرف
  const runRate = analyzeMonthlyRunRate(
    [
      { id: "e1", amount: 3000, category: "سكن وإيجار", note: "", date: "2026-12-01", createdAt: "2026-12-01T10:00:00.000Z" },
      { id: "e2", amount: 1200, category: "فواتير", note: "", date: "2026-12-02", createdAt: "2026-12-02T10:00:00.000Z" },
      { id: "e3", amount: 200, category: "أكل وشرب", note: "", date: "2026-12-03", createdAt: "2026-12-03T10:00:00.000Z" },
    ],
    new Date("2026-12-03T12:00:00"),
  );
  assert.equal(runRate.fixedRentTotal, 4200);
  assert.ok(runRate.projectedMonthlyTotal < 8000, `projected was ${runRate.projectedMonthlyTotal}`);
});

test("محاكاة سنة كاملة (12 شهر) لمستخدم مديون مستهتر بدأ يلتزم بالخطة", () => {
  let profile = baseProfile({
    income: 12000,
    monthlyEssentials: 7500,
    debts: 36000,
    debtPayment: 3000,
    debtMonths: 12,
    debtInstallmentsRemaining: 12,
    savings: 0,
    goal: "أحوش 25 ألف جنيه في سنتين",
    goalAmount: 25000,
    goalMonths: 24,
  });

  // الشهر 1-2: صرف متهور فوق المرتب -> خطة إنقاذ؛ من الشهر 3: التزم وخفّض الصرف لـ 6800-7200
  const monthlySpend = [9600, 9100, 7400, 7200, 7000, 6900, 6800, 6800, 6800, 6800, 6800, 6800];
  let ledger: ProgressLedgerEntry[] = [];
  let seq = 0;

  for (let m = 0; m < 12; m++) {
    const plan = buildPlan(profile, monthlySpend[m]);
    if (profile.debts > 0) {
      // في الشهر الأخير، التوصية عمرها ما تعدّي الدين المتبقي
      assert.ok(
        plan.recommendedDebtPayment <= profile.debts,
        `الشهر ${m + 1}: قسط مقترح ${plan.recommendedDebtPayment} أكبر من الدين ${profile.debts}`,
      );
      const paid = Math.min(profile.debts, Math.max(profile.debtPayment, plan.recommendedDebtPayment));
      const e: ProgressLedgerEntry = {
        id: `y-${seq++}`,
        date: `2026-${String(m + 1).padStart(2, "0")}-28`,
        type: paid >= profile.debts ? "debt-payoff" : "debt-payment",
        amount: paid,
        createdAt: `2026-${String(m + 1).padStart(2, "0")}-28T10:00:00.000Z`,
      };
      ledger = [e, ...ledger];
      profile = applyLedgerEntryToProfile(profile, e);
    }
    if (plan.saving > 0 && monthlySpend[m] <= profile.income) {
      const e: ProgressLedgerEntry = {
        id: `y-${seq++}`,
        date: `2026-${String(m + 1).padStart(2, "0")}-29`,
        type: "saving-deposit",
        amount: plan.saving,
        createdAt: `2026-${String(m + 1).padStart(2, "0")}-29T10:00:00.000Z`,
      };
      ledger = [e, ...ledger];
      profile = applyLedgerEntryToProfile(profile, e);
    }
  }

  assert.equal(profile.debts, 0, "بنهاية السنة الديون اتقفلت بالكامل");
  assert.ok(profile.savings >= 6000, `التوفير بعد السنة وصل ${profile.savings}`);
  assert.equal(evaluateGrowTrackAccess({ profile, uniqueLoggedDays: 12 }).unlocked, true);
  assert.notEqual(getStage(profile, 6800), "debts");
});

test("تطور المدخرات: حساب الرصيد التراكمي والبدائي من progressLedger", () => {
  // بدون حركات توفير: القائمة فاضية مع حفظ الرصيد الحالي
  const empty = buildSavingsTimelineFromLedger(
    [{ id: "d1", date: "2026-10-01", type: "debt-payment", amount: 1000, createdAt: "2026-10-01T10:00:00.000Z" }],
    2500,
  );
  assert.equal(empty.points.length, 0);
  assert.equal(empty.currentBalance, 2500);

  // رصيد مبدئي 1000 -> إيداع 1500 (10/01) -> إيداع 500 ثم سحب 300 نفس اليوم (10/15) -> إيداع 2000 (11/01) = 4700
  // progressLedger مخزّن بالأحدث أولاً
  const ledger: ProgressLedgerEntry[] = [
    { id: "s4", date: "2026-11-01", type: "saving-deposit", amount: 2000, createdAt: "2026-11-01T09:00:00.000Z" },
    { id: "s3", date: "2026-10-15", type: "saving-withdraw", amount: 300, createdAt: "2026-10-15T18:00:00.000Z" },
    { id: "s2", date: "2026-10-15", type: "saving-deposit", amount: 500, createdAt: "2026-10-15T09:00:00.000Z" },
    { id: "s1", date: "2026-10-01", type: "saving-deposit", amount: 1500, createdAt: "2026-10-01T10:00:00.000Z" },
  ];
  const timeline = buildSavingsTimelineFromLedger(ledger, 4700);
  assert.equal(timeline.startingBalance, 1000);
  assert.equal(timeline.totalDeposited, 4000);
  assert.equal(timeline.totalWithdrawn, 300);
  assert.equal(timeline.netChange, 3700);
  assert.equal(timeline.currentBalance, 4700);
  assert.equal(timeline.operationsCount, 4);
  assert.deepEqual(
    timeline.points.map((p) => p.balance),
    [1000, 2500, 2700, 4700],
  );
});
