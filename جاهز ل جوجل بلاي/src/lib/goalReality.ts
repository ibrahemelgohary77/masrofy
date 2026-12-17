import { OBSERVATION_DAYS } from "./observation";
import { normalizeDigits } from "./quickEntry";

/** حسبة هدف الادخار من اللي الشخص كتبه بنفسه (من غير أي تخمين في المصروف). */

export type GoalRealityInput = {
  income: number;
  savings: number;
  debtPayment: number;
  goalAmount: number;
  goalMonths: number;
  /** المصروف الشهري الحقيقي بعد الملاحظة. null لو لسه بنقيس. */
  observedMonthlySpend: number | null;
};

export type GoalReality = {
  goalAmount: number;
  goalMonths: number;
  savings: number;
  remaining: number;
  alreadyReached: boolean;
  requiredMonthly: number;
  /** نسبة المطلوب توفيره من الدخل (0 إلى 1+). */
  requiredShare: number;
  /** أقصى مصروف شهري يفضل معاه الهدف ممكن. بيبقى سالب لو المطلوب أكبر من الدخل. */
  maxMonthlySpend: number;
  maxDailySpend: number;
  /** المطلوب + القسط أكبر من الدخل نفسه. */
  impossibleOnIncome: boolean;
  observed: null | {
    monthlySpend: number;
    surplus: number;
    coversGoal: boolean;
    monthsNeeded: number | null;
    shortfallMonthly: number;
    runwayMonths: number | null;
  };
};

export function evaluateGoalReality(input: GoalRealityInput): GoalReality | null {
  const { income, savings, debtPayment, goalAmount, goalMonths, observedMonthlySpend } = input;
  if (!(goalAmount > 0) || !(goalMonths > 0) || !(income > 0)) return null;

  const remaining = Math.max(0, Math.round(goalAmount - Math.max(0, savings)));
  const requiredMonthly = Math.ceil(remaining / goalMonths);
  const available = income - Math.max(0, debtPayment);
  const maxMonthlySpend = Math.round(available - requiredMonthly);

  let observed: GoalReality["observed"] = null;
  if (observedMonthlySpend !== null && observedMonthlySpend >= 0) {
    const surplus = Math.round(available - observedMonthlySpend);
    observed = {
      monthlySpend: Math.round(observedMonthlySpend),
      surplus,
      coversGoal: surplus >= requiredMonthly,
      monthsNeeded: remaining === 0 ? 0 : surplus > 0 ? Math.ceil(remaining / surplus) : null,
      shortfallMonthly: Math.max(0, requiredMonthly - surplus),
      runwayMonths:
        observedMonthlySpend > 0 ? Math.round((Math.max(0, savings) / observedMonthlySpend) * 10) / 10 : null,
    };
  }

  return {
    goalAmount,
    goalMonths,
    savings: Math.max(0, savings),
    remaining,
    alreadyReached: remaining === 0,
    requiredMonthly,
    requiredShare: income > 0 ? requiredMonthly / income : 0,
    maxMonthlySpend,
    maxDailySpend: Math.floor(Math.max(0, maxMonthlySpend) / 30),
    impossibleOnIncome: requiredMonthly > available,
    observed,
  };
}

const nf = new Intl.NumberFormat("ar-EG-u-nu-latn", { maximumFractionDigits: 0 });
const money = (n: number) => `${nf.format(Math.round(n))} ج.م`;

function monthsLabel(months: number): string {
  if (months === 12) return "سنة";
  if (months === 24) return "سنتين";
  if (months > 12 && months % 12 === 0) return `${nf.format(months / 12)} سنين`;
  if (months === 1) return "شهر";
  if (months === 2) return "شهرين";
  if (months <= 10) return `${nf.format(months)} شهور`;
  return `${nf.format(months)} شهر`;
}

/** جُمل عربي بسيطة بتعرض الحسبة بأرقام الشخص نفسه، من غير نصايح ومن غير افتراض إنه مبتدئ. */
export function describeGoalReality(g: GoalReality): string[] {
  const lines: string[] = [];
  if (g.alreadyReached) {
    lines.push(`تحويشتك (${money(g.savings)}) وصلت لهدفك (${money(g.goalAmount)}) فعلًا.`);
    return lines;
  }
  lines.push(
    `هدفك ${money(g.goalAmount)} في ${monthsLabel(g.goalMonths)}. معاك ${money(g.savings)}، فالمتبقي ${money(g.remaining)}.`,
  );
  lines.push(
    `ده محتاج توفّر ${money(g.requiredMonthly)} كل شهر (${nf.format(Math.round(g.requiredShare * 100))}٪ من دخلك).`,
  );

  if (!g.observed) {
    if (g.impossibleOnIncome) {
      lines.push("المبلغ ده أكبر من اللي بيفضل من دخلك بعد الأقساط، فالمدة أو الهدف محتاجين تعديل.");
    } else {
      lines.push(
        `يعني مصروفك الشهري لازم يفضل أقل من ${money(g.maxMonthlySpend)} (حوالي ${money(g.maxDailySpend)} في اليوم).`,
      );
    }
    lines.push(`هنقيس مصروفك الحقيقي ${nf.format(OBSERVATION_DAYS)} أيام ونقولك لو الرقم ده واقعي ليك.`);
    return lines;
  }

  const o = g.observed;
  lines.push(`مصروفك حوالي ${money(o.monthlySpend)} في الشهر، وفائضك الشهري ${money(o.surplus)}.`);
  if (o.coversGoal) {
    const early = o.monthsNeeded !== null && o.monthsNeeded < g.goalMonths;
    lines.push(
      early
        ? `ده كفاية لهدفك: على الوتيرة دي هتوصله في حوالي ${monthsLabel(o.monthsNeeded as number)} بدل ${monthsLabel(g.goalMonths)}.`
        : `ده كفاية لهدفك في ${monthsLabel(g.goalMonths)}.`,
    );
  } else if (o.monthsNeeded !== null) {
    lines.push(
      `المطلوب ${money(g.requiredMonthly)} والفائض ${money(o.surplus)}، فهتوصل للهدف في حوالي ${monthsLabel(o.monthsNeeded)} بدل ${monthsLabel(g.goalMonths)}. ولو عايزه في ${monthsLabel(g.goalMonths)} لازم يقل مصروفك ${money(o.shortfallMonthly)} في الشهر.`,
    );
  } else {
    lines.push("مصروفك الحالي أعلى من دخلك بعد الأقساط، فمفيش فائض يتوجّه للهدف دلوقتي.");
  }
  if (o.runwayMonths !== null && g.savings > 0) {
    lines.push(`وتحويشتك الحالية بتغطي مصروفك حوالي ${nf.format(o.runwayMonths)} شهر.`);
  }
  return lines;
}

const TIME_UNIT = /^\s*(شهر|شهور|اشهر|أشهر|سنه|سنة|سنين|سنوات)/;

/**
 * بيفهم المبلغ والمدة من جملة الهدف لو الشخص كتبهم في الجملة بدل الخانات.
 * "أحوش 300 ألف في سنتين" ← 300000 / 24 شهر. "20000 في 8 شهور" ← 20000 / 8.
 */
export function parseGoalText(raw: string): { amount?: number; months?: number } {
  const text = normalizeDigits(String(raw ?? ""));
  const out: { amount?: number; months?: number } = {};

  const unit = /(\d+(?:\.\d+)?)\s*(شهر|شهور|اشهر|أشهر|سنه|سنة|سنين|سنوات)/.exec(text);
  if (unit) {
    const n = Number(unit[1]);
    out.months = Math.round(/^س/.test(unit[2]) ? n * 12 : n);
  } else if (/سنتين|سنتان/.test(text)) out.months = 24;
  else if (/شهرين/.test(text)) out.months = 2;
  else if (/(^|\s)(سنه|سنة)(\s|$)/.test(text)) out.months = 12;
  if (out.months !== undefined && !(out.months > 0)) delete out.months;

  const numberRe = /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)(\s*(?:ألف|الف|k)(?![\u0600-\u06FFa-z]))?/gi;
  let match: RegExpExecArray | null;
  while ((match = numberRe.exec(text))) {
    const after = text.slice(match.index + match[0].length);
    if (!match[2] && TIME_UNIT.test(after)) continue; // ده رقم مدة مش مبلغ
    let value = Number(match[1].replace(/,/g, ""));
    if (match[2]) value *= 1000;
    if (value > 0 && Number.isFinite(value)) {
      out.amount = Math.round(value);
      break;
    }
  }
  return out;
}

/**
 * سقف الصرف الأسبوعي بيتربط بالهدف: لو الشخص عنده هدف ادخار، يومه ما يعدّيش الحد اللي يخلّي الهدف ممكن.
 * لو صرفه الفعلي أعلى من الحد ده (يعني الهدف محتاج تعديل) مش بنزنّ عليه كل يوم: بنثبّت السقف على صرفه الحالي،
 * وكارت الهدف هو اللي بيوضّح الفجوة بالأرقام.
 */
export function capWeeklyTargetByGoal(
  weeklyTarget: number,
  goal: GoalReality | null,
  fixedMonthly = 0,
): number {
  if (!goal || goal.alreadyReached || goal.impossibleOnIncome) return weeklyTarget;
  const ceilingMonthly = Math.max(0, goal.maxMonthlySpend - Math.max(0, fixedMonthly));
  const ceilingWeekly = (ceilingMonthly * 7) / 30;
  let cap = ceilingWeekly;
  if (goal.observed && !goal.observed.coversGoal) {
    const observedWeekly = (Math.max(0, goal.observed.monthlySpend - Math.max(0, fixedMonthly)) * 7) / 30;
    cap = Math.max(ceilingWeekly, observedWeekly);
  }
  return Math.min(weeklyTarget, Math.round(cap));
}
