import { todayKey, type Expense } from "./expenses";
import { parseQuickEntry } from "./quickEntry";

/** جسر JS لإضافة "إشعار التسجيل السريع" على أندرويد (الكود الأصلي في native/android). */

export type QuickAddRaw = { text: string; ts: number };

type QuickAddPlugin = {
  enable(): Promise<void>;
  disable(): Promise<void>;
  refresh(): Promise<void>;
  drain(): Promise<{ entries: QuickAddRaw[] }>;
};

export const QUICK_ADD_PREF_KEY = "@masrofy/quick-add/v1";

type CapacitorLike = {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  registerPlugin?: (name: string) => unknown;
  Plugins?: Record<string, unknown>;
};

export function getQuickAddPlugin(): QuickAddPlugin | null {
  if (typeof window === "undefined") return null;
  const cap = (window as unknown as { Capacitor?: CapacitorLike }).Capacitor;
  if (!cap?.isNativePlatform?.() || cap.getPlatform?.() !== "android") return null;
  const plugin = (cap.registerPlugin ? cap.registerPlugin("QuickAdd") : cap.Plugins?.QuickAdd) as
    | QuickAddPlugin
    | undefined;
  return plugin ?? null;
}

export function quickAddAvailable(): boolean {
  return getQuickAddPlugin() !== null;
}

export function loadQuickAddPref(): boolean {
  try {
    return window.localStorage.getItem(QUICK_ADD_PREF_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveQuickAddPref(enabled: boolean): void {
  try {
    window.localStorage.setItem(QUICK_ADD_PREF_KEY, enabled ? "1" : "0");
  } catch {
    // ignore
  }
}

/** بيحوّل اللي اتكتب في الإشعار لمصروفات. اللي مش مفهوم بيرجع في failed عشان نعرّفه للشخص. */
export function importQuickAddEntries(
  raw: QuickAddRaw[],
  categories: string[],
): { expenses: Expense[]; failed: string[] } {
  const expenses: Expense[] = [];
  const failed: string[] = [];
  const sorted = [...raw].sort((a, b) => a.ts - b.ts);
  sorted.forEach((entry, index) => {
    const parsed = parseQuickEntry(entry.text, categories);
    if (!parsed) {
      failed.push(String(entry.text ?? "").slice(0, 60));
      return;
    }
    expenses.push({
      id: `qa-${entry.ts}-${index}`,
      // التاريخ بتاع لحظة الكتابة في الإشعار، مش لحظة فتح التطبيق
      date: todayKey(new Date(entry.ts)),
      category: parsed.category ?? "أخرى",
      amount: parsed.amount,
      note: parsed.note,
    });
  });
  return { expenses, failed };
}
