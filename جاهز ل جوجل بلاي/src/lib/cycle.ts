/**
 * دورة الميزانية: من يوم القبض لحد اليوم اللي قبل القبض الجاي.
 * لو يوم القبض 1 فالدورة هي الشهر الميلادي بالظبط (نفس السلوك القديم).
 * بنحصر يوم القبض بين 1 و28 عشان الشهور القصيرة ما تعملش لخبطة.
 */

export type IncomeType = "fixed" | "irregular";
export type IncomeSettings = { payday: number; incomeType: IncomeType };
export type IncomeEntry = { id: string; date: string; amount: number; note: string };

export const DEFAULT_INCOME_SETTINGS: IncomeSettings = { payday: 1, incomeType: "fixed" };

const SETTINGS_KEY = "@masrofy/income-settings/v1";
const ENTRIES_KEY = "@masrofy/income-entries/v1";
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function clampPayday(value: unknown): number {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return 1;
  return Math.min(28, Math.max(1, n));
}

export function loadIncomeSettings(): IncomeSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_INCOME_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<IncomeSettings>;
    return {
      payday: clampPayday(parsed.payday ?? 1),
      incomeType: parsed.incomeType === "irregular" ? "irregular" : "fixed",
    };
  } catch {
    return DEFAULT_INCOME_SETTINGS;
  }
}

export function saveIncomeSettings(settings: IncomeSettings): void {
  try {
    window.localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ payday: clampPayday(settings.payday), incomeType: settings.incomeType }),
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadIncomeEntries(): IncomeEntry[] {
  try {
    const raw = window.localStorage.getItem(ENTRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is IncomeEntry =>
          Boolean(item) &&
          typeof (item as IncomeEntry).id === "string" &&
          typeof (item as IncomeEntry).date === "string" &&
          DATE_RE.test((item as IncomeEntry).date) &&
          typeof (item as IncomeEntry).amount === "number" &&
          Number.isFinite((item as IncomeEntry).amount) &&
          (item as IncomeEntry).amount > 0,
      )
      .map((item) => ({ id: item.id, date: item.date, amount: item.amount, note: String(item.note ?? "") }))
      .slice(-500);
  } catch {
    return [];
  }
}

export function saveIncomeEntries(entries: IncomeEntry[]): void {
  try {
    window.localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries.slice(-500)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export type BudgetCycle = {
  /** أول يوم في الدورة (YYYY-MM-DD) */
  startKey: string;
  /** آخر يوم في الدورة (YYYY-MM-DD) */
  endKey: string;
  daysTotal: number;
  /** الأيام المتبقية بما فيها النهارده */
  daysLeft: number;
  payday: number;
};

function pad(n: number): string {
  return String(n).padStart(2, "0");
}
function keyOf(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
function dayDiff(a: Date, b: Date): number {
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ub - ua) / 86_400_000);
}

export function getBudgetCycle(date: Date, paydayInput: number): BudgetCycle {
  const payday = clampPayday(paydayInput);
  const start =
    date.getDate() >= payday
      ? new Date(date.getFullYear(), date.getMonth(), payday)
      : new Date(date.getFullYear(), date.getMonth() - 1, payday);
  const next = new Date(start.getFullYear(), start.getMonth() + 1, payday);
  const end = new Date(next.getFullYear(), next.getMonth(), next.getDate() - 1);
  return {
    startKey: keyOf(start),
    endKey: keyOf(end),
    daysTotal: dayDiff(start, next),
    daysLeft: Math.max(1, dayDiff(date, next)),
    payday,
  };
}

export function isDateInCycle(dateKey: string, cycle: BudgetCycle): boolean {
  return dateKey >= cycle.startKey && dateKey <= cycle.endKey;
}

export function sumExtraIncome(entries: IncomeEntry[], cycle: BudgetCycle): number {
  const total = entries
    .filter((entry) => isDateInCycle(entry.date, cycle))
    .reduce((sum, entry) => sum + entry.amount, 0);
  return Math.round(total * 100) / 100;
}
