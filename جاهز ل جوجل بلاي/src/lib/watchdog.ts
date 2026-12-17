import {
  formatMoney,
  roundMoney,
  todayKey,
  type DailyCategoryLimit,
  type Expense,
  type SpendingPlanProgress,
} from "./expenses";

/** "الرقيب": بيتابع الشخص أول بأول ويقوله وضعه دلوقتي من غير لوم ومن غير مجاملة. */

export type WatchdogLevel = "idle" | "ok" | "watch" | "alert";
export type WatchdogAction = "tracker" | "plan";

export type WatchdogStatus = {
  level: WatchdogLevel;
  headline: string;
  detail: string;
  action: WatchdogAction;
};

const RENT_CATEGORY = "سكن وإيجار";
/** بعد الساعة دي لو لسه مسجّلش حاجة النهارده الرقيب بيفكّره. */
export const EVENING_HOUR = 18;

function dateKeyFromDate(date: Date): string {
  return todayKey(date);
}

function previousDay(date: Date, back: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() - back, 12, 0, 0);
  return d;
}

export function evaluateWatchdog({
  expenses,
  limits,
  plan,
  noSpendDays = [],
  observation = null,
  now = new Date(),
}: {
  expenses: Expense[];
  limits: DailyCategoryLimit[];
  plan: SpendingPlanProgress | null;
  /** أيام الشخص أكّد فيها إنه ما صرفش حاجة. */
  noSpendDays?: string[];
  /** لو لسه في مرحلة الملاحظة: الرقيب بيتابع التسجيل بس، من غير حدود ولا نصايح. */
  observation?: { daysDone: number; daysNeeded: number } | null;
  now?: Date;
}): WatchdogStatus {
  if (observation) {
    const day = dateKeyFromDate(now);
    const loggedToday = expenses.some((item) => item.date === day) || noSpendDays.includes(day);
    const progress = `يوم ${Math.min(observation.daysDone + (loggedToday ? 0 : 1), observation.daysNeeded)} من ${observation.daysNeeded}`;
    if (!loggedToday && now.getHours() >= EVENING_HOUR) {
      return {
        level: "watch",
        headline: "لسه ما سجلتش النهارده",
        detail: "سجّل مصروفك، أو اضغط «ما صرفتش النهارده». كل يوم بيتحسب في القياس.",
        action: "tracker",
      };
    }
    return {
      level: loggedToday ? "ok" : "idle",
      headline: loggedToday ? `اتسجّل النهارده (${observation.daysDone} من ${observation.daysNeeded})` : `بنقيس عاداتك: ${progress}`,
      detail: loggedToday ? "تمام. كمّل بكرة." : "سجّل أي مصروف أول بأول، وبعد الأيام دي نبني خطتك.",
      action: "tracker",
    };
  }

  if (!plan && limits.length === 0) {
    return {
      level: "idle",
      headline: "اعمل خطتك أو حط ليمت لفئة",
      detail: "عشان أتابعك يوم بيوم وما تحتاجش تستلف.",
      action: "plan",
    };
  }

  // 1) أي تعدّي النهارده أو الأسبوع أو ليمت الشهر
  const monthDone = limits.find((l) => l.monthExceeded);
  if (monthDone) {
    return {
      level: "alert",
      headline: `ليمت «${monthDone.category}» خلص للشهر`,
      detail: "أي صرف تاني فيها زيادة عن حدك. استنى لو تقدر أو قلّل من فئة تانية.",
      action: "tracker",
    };
  }
  const overCategory = limits.find((l) => l.status === "exceeded");
  if (overCategory) {
    // حصة اليوم زادت بس ليمت الشهر لسه فيه رصيد: تنبيه هادي، والحصة بتتظبط تلقائيًا على باقي أيام الدورة
    return {
      level: "watch",
      headline: `عدّيت حصة اليوم في «${overCategory.category}» بـ ${formatMoney(Math.abs(overCategory.todayRemaining))}`,
      detail: `ليمت الشهر لسه فيه ${formatMoney(overCategory.monthRemaining)}، وحصة الأيام الجاية بتتظبط.`,
      action: "tracker",
    };
  }
  if (plan && plan.todayStatus === "exceeded") {
    // يوم واحد زاد وأسبوعك لسه سليم: تنبيه هادي مش إنذار، عشان ما نزعجش الشخص على يوم عادي
    if (plan.weekRemaining > 0) {
      return {
        level: "watch",
        headline: `عدّيت يومك بـ ${formatMoney(Math.abs(plan.todayRemaining))}`,
        detail: `بس أسبوعك لسه فيه ${formatMoney(plan.weekRemaining)} من ${formatMoney(plan.weeklyTarget)}.`,
        action: "tracker",
      };
    }
    return {
      level: "alert",
      headline: `عدّيت يومك بـ ${formatMoney(Math.abs(plan.todayRemaining))}`,
      detail: "وأسبوعك كمان خلص. كفاية صرف النهارده.",
      action: "tracker",
    };
  }
  if (plan && plan.weekRemaining < 0) {
    return {
      level: "alert",
      headline: `عدّيت ميزانية الأسبوع بـ ${formatMoney(Math.abs(plan.weekRemaining))}`,
      detail: "قلّل الأيام اللي فاضلة على الضروري بس.",
      action: "tracker",
    };
  }

  // 2) قرّب من الحد
  const nearCategory = limits.find((l) => l.status === "approaching");
  if (nearCategory) {
    return {
      level: "watch",
      headline: `قربت من حد «${nearCategory.category}»`,
      detail: `فاضلك ${formatMoney(nearCategory.todayRemaining)} النهارده. فكّر قبل أي صرف جديد.`,
      action: "tracker",
    };
  }
  if (plan && plan.todayStatus === "approaching") {
    return {
      level: "watch",
      headline: "قربت من حد يومك",
      detail: `فاضلك ${formatMoney(plan.todayRemaining)} النهارده.`,
      action: "tracker",
    };
  }

  // 3) لسه ما سجلتش
  const today = dateKeyFromDate(now);
  const hasExpenseToday = expenses.some((item) => item.date === today);
  const noSpendToday = noSpendDays.includes(today);
  if (noSpendToday && !hasExpenseToday) {
    return {
      level: "ok",
      headline: "يوم من غير صرف. برافو",
      detail: plan
        ? `وفّرت النهارده ${formatMoney(plan.dailyTarget)} من يومك.`
        : "كل يوم من غير صرف زيادة بيقرّبك من أهدافك.",
      action: "tracker",
    };
  }
  const loggedToday = hasExpenseToday || noSpendToday;
  if (!loggedToday && now.getHours() >= EVENING_HOUR) {
    return {
      level: "watch",
      headline: "لسه ما سجلتش النهارده",
      detail: "لو صرفت أي حاجة النهارده سجّلها دلوقتي عشان يومك يتحسب صح.",
      action: "tracker",
    };
  }

  // 4) ماشي تمام
  const left = plan ? plan.todayRemaining : null;
  return {
    level: "ok",
    headline: "ماشي كويس النهارده",
    detail: left !== null ? `لسه فاضلك ${formatMoney(left)} من يومك.` : "كل حدودك سليمة لحد دلوقتي.",
    action: "tracker",
  };
}

export type ExpenseFeedback = {
  level: "ok" | "watch" | "alert";
  title: string;
  body: string;
};

const severity = { ok: 0, approaching: 1, exceeded: 2 } as const;

/** رد فوري بعد تسجيل مصروف: فاضلك كام، أو عدّيت بكام. بيرجّع null لو مفيش خطة ولا ليمت. */
export function buildExpenseFeedback({
  expense,
  limits,
  plan,
  now = new Date(),
}: {
  expense: Pick<Expense, "date" | "category" | "amount">;
  limits: DailyCategoryLimit[];
  plan: SpendingPlanProgress | null;
  now?: Date;
}): ExpenseFeedback | null {
  if (expense.date !== dateKeyFromDate(now)) return null;
  type Candidate = { sev: number; fb: ExpenseFeedback };
  const candidates: Candidate[] = [];

  const catLimit = limits.find((l) => l.category === expense.category);
  if (catLimit) {
    if (catLimit.monthExceeded) {
      candidates.push({
        sev: 3,
        fb: {
          level: "alert",
          title: `ليمت «${catLimit.category}» خلص للشهر`,
          body: `صرفت ${formatMoney(catLimit.spentThisMonth)} من ${formatMoney(catLimit.monthlyBudget)}.`,
        },
      });
    } else if (catLimit.status === "exceeded") {
      candidates.push({
        sev: 1,
        fb: {
          level: "watch",
          title: `عدّيت حصة اليوم في «${catLimit.category}»`,
          body: `زيادة ${formatMoney(Math.abs(catLimit.todayRemaining))} عن حصة اليوم (${formatMoney(catLimit.dailyAllowance)}). ليمت الشهر لسه فيه ${formatMoney(catLimit.monthRemaining)}.`,
        },
      });
    } else if (catLimit.status === "approaching") {
      candidates.push({
        sev: 1,
        fb: {
          level: "watch",
          title: `قربت من حد «${catLimit.category}»`,
          body: `فاضلك ${formatMoney(catLimit.todayRemaining)} بس النهارده.`,
        },
      });
    } else {
      candidates.push({
        sev: 0,
        fb: {
          level: "ok",
          title: "اتسجّل. كويس",
          body: `فاضلك ${formatMoney(catLimit.todayRemaining)} النهارده في «${catLimit.category}».`,
        },
      });
    }
  }

  if (plan && expense.category !== RENT_CATEGORY) {
    const sev = severity[plan.todayStatus];
    if (plan.todayStatus === "exceeded") {
      const weekOk = plan.weekRemaining > 0;
      candidates.push({
        sev: weekOk ? 1 : 2,
        fb: {
          level: weekOk ? "watch" : "alert",
          title: "عدّيت يومك",
          body: weekOk
            ? `زيادة ${formatMoney(Math.abs(plan.todayRemaining))} عن خطتك، بس أسبوعك لسه فيه ${formatMoney(plan.weekRemaining)}.`
            : `زيادة ${formatMoney(Math.abs(plan.todayRemaining))} عن خطتك (${formatMoney(plan.dailyTarget)}) وأسبوعك خلص.`,
        },
      });
    } else if (plan.todayStatus === "approaching") {
      candidates.push({
        sev,
        fb: { level: "watch", title: "قربت من حد يومك", body: `فاضلك ${formatMoney(plan.todayRemaining)} النهارده.` },
      });
    } else {
      candidates.push({
        sev,
        fb: { level: "ok", title: "اتسجّل. كويس", body: `فاضلك ${formatMoney(plan.todayRemaining)} من يومك.` },
      });
    }
  }

  if (candidates.length === 0) return null;
  // الأخطر يكسب. عند التعادل بنفضّل رسالة الفئة (اللي اتحطت أولاً في القايمة).
  return candidates.reduce((best, c) => (c.sev > best.sev ? c : best)).fb;
}

export type AdherenceSummary = {
  /** null لو امبارح مفيش تسجيل (مش هنقدر نحكم). */
  yesterday: { spent: number; within: boolean; diff: number } | null;
  /** عدد الأيام المتتالية الملتزمة (لازم تسجيل + صرف ≤ الخطة). */
  streak: number;
};

/** التزام الشخص بخطة اليوم الواحد. اليوم اللي من غير تسجيل بيقطع السلسلة لأننا مش قادرين نتأكد. */
export function evaluateAdherence({
  expenses,
  dailyTarget,
  noSpendDays = [],
  now = new Date(),
}: {
  expenses: Expense[];
  dailyTarget: number;
  noSpendDays?: string[];
  now?: Date;
}): AdherenceSummary {
  if (!(dailyTarget > 0)) return { yesterday: null, streak: 0 };
  const byDay = new Map<string, number>();
  for (const item of expenses) {
    if (item.category === RENT_CATEGORY) continue;
    byDay.set(item.date, roundMoney((byDay.get(item.date) ?? 0) + item.amount));
  }
  const loggedDays = new Set([...expenses.map((item) => item.date), ...noSpendDays]);
  const dayResult = (date: Date) => {
    const key = dateKeyFromDate(date);
    if (!loggedDays.has(key)) return null;
    const spent = byDay.get(key) ?? 0;
    return { spent, within: spent <= dailyTarget, diff: roundMoney(dailyTarget - spent) };
  };

  const yesterday = dayResult(previousDay(now, 1));

  let streak = 0;
  // النهارده بيتحسب بس لو لسه ملتزم، وما بيقطعش السلسلة لو لسه ما سجلش.
  const today = dayResult(now);
  if (today?.within) streak += 1;
  for (let back = 1; back <= 60; back += 1) {
    const r = dayResult(previousDay(now, back));
    if (!r || !r.within) break;
    streak += 1;
  }
  return { yesterday, streak };
}
