import { roundMoney, todayKey, type Expense } from "./expenses";

/** عدد أيام التسجيل اللي بنقيس فيها عادات الشخص قبل ما نبني خطة شخصية. */
export const OBSERVATION_DAYS = 7;

/** أبواب بتتكرر شهريًا مش يوميًا، فمش بنضربها في 30 عشان ما تبوّظش المتوسط. */
export const FIXED_CATEGORIES = ["سكن وإيجار", "فواتير"];

export type ObservationStatus = {
  daysDone: number;
  daysNeeded: number;
  complete: boolean;
  /** الأيام اللي اتحسبت. */
  days: string[];
  /** مصروف متغيّر في الأيام دي (من غير الإيجار والفواتير). */
  variableSpent: number;
  /** متوسط الصرف اليومي المتغيّر. */
  avgDaily: number;
  /** إيجار وفواتير اتسجّلت في الفترة، متحوّلة لشهر. */
  fixedMonthly: number;
  /** تقدير الصرف الشهري = متوسط اليوم × 30 + الثابت. */
  projectedMonthly: number;
  topCategories: { category: string; amount: number; share: number }[];
};

function summarize(days: string[], expenses: Expense[], daysNeeded: number, spanDays: number): ObservationStatus {
  const inWindow = new Set(days);
  let variableSpent = 0;
  let fixedSum = 0;
  const byCategory = new Map<string, number>();
  for (const item of expenses) {
    if (!inWindow.has(item.date)) continue;
    if (FIXED_CATEGORIES.includes(item.category)) fixedSum += item.amount;
    else variableSpent += item.amount;
    byCategory.set(item.category, (byCategory.get(item.category) ?? 0) + item.amount);
  }
  const daysDone = days.length;
  const avgDaily = daysDone > 0 ? roundMoney(variableSpent / daysDone) : 0;
  // الإيجار والفواتير بتتحسب شهرية: المجموع على فترة الملاحظة متحوّل لـ 30 يوم
  const fixedMonthly = spanDays > 0 ? roundMoney((fixedSum * 30) / Math.max(30, spanDays)) : 0;
  const projectedMonthly = Math.round(avgDaily * 30 + fixedMonthly);
  const totalAll = Array.from(byCategory.values()).reduce((a, b) => a + b, 0);
  const topCategories = Array.from(byCategory.entries())
    .map(([category, amount]) => ({
      category,
      amount: roundMoney(amount),
      share: totalAll > 0 ? Math.round((amount / totalAll) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3);
  return {
    daysDone,
    daysNeeded,
    complete: daysDone >= daysNeeded,
    days,
    variableSpent: roundMoney(variableSpent),
    avgDaily,
    fixedMonthly,
    projectedMonthly,
    topCategories,
  };
}

function loggedDaysSorted(expenses: Expense[], noSpendDays: string[], now: Date): string[] {
  const today = todayKey(now);
  const logged = new Set<string>();
  for (const item of expenses) if (item.date <= today) logged.add(item.date);
  for (const day of noSpendDays) if (day <= today) logged.add(day);
  return Array.from(logged).sort();
}

function spanOf(days: string[]): number {
  if (days.length === 0) return 0;
  const a = new Date(`${days[0]}T12:00:00`).getTime();
  const b = new Date(`${days[days.length - 1]}T12:00:00`).getTime();
  return Math.round((b - a) / 86_400_000) + 1;
}

/**
 * "يوم مكتمل" = يوم فيه تسجيل مصروف، أو الشخص أكّد فيه إنه ما صرفش حاجة.
 * يوم "ما صرفتش" مهم زي أي يوم تاني (وغالبًا هو أكتر يوم بيكشف العادة الحقيقية).
 * أسبوع الملاحظة بيتقاس على أول 7 أيام بالترتيب، فتقدمه ثابت.
 */
export function evaluateObservation({
  expenses,
  noSpendDays = [],
  now = new Date(),
  daysNeeded = OBSERVATION_DAYS,
}: {
  expenses: Expense[];
  noSpendDays?: string[];
  now?: Date;
  daysNeeded?: number;
}): ObservationStatus {
  const days = loggedDaysSorted(expenses, noSpendDays, now).slice(0, daysNeeded);
  return summarize(days, expenses, daysNeeded, spanOf(days));
}

/**
 * التقدير المستمر: متوسط آخر 30 يوم تسجيل. ده اللي الخطة بتمشي عليه بعد أسبوع الملاحظة،
 * فأي مصروف كبير مرة واحدة (دكتور مثلًا) بيدوب مع الوقت بدل ما يثبّت التقدير للأبد.
 */
export function evaluateRecentSpend({
  expenses,
  noSpendDays = [],
  now = new Date(),
  windowDays = 30,
}: {
  expenses: Expense[];
  noSpendDays?: string[];
  now?: Date;
  windowDays?: number;
}): ObservationStatus {
  const days = loggedDaysSorted(expenses, noSpendDays, now).slice(-windowDays);
  return summarize(days, expenses, windowDays, spanOf(days));
}
