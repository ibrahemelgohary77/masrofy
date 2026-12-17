/**
 * تشخيص محلي بالكامل (مفيش أي حاجة بتتبعت لأي سيرفر).
 * بيسجّل أيام الاستخدام وآخر الأخطاء، عشان تقرير التجربة اللي المستخدم بيبعته بنفسه
 * يفيدك وإنت بتختبر النسخة (APK) مع ناس حقيقيين.
 */
export const DIAG_KEY = "@masrofy/diag/v1";

export type Diagnostics = {
  firstOpen: string;
  activeDays: string[];
  errors: { at: string; message: string }[];
};

function dayKey(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function readDiagnostics(storage: Pick<Storage, "getItem"> = window.localStorage): Diagnostics | null {
  try {
    const raw = storage.getItem(DIAG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Diagnostics>;
    if (typeof parsed.firstOpen !== "string" || !Array.isArray(parsed.activeDays)) return null;
    return {
      firstOpen: parsed.firstOpen,
      activeDays: parsed.activeDays.filter((d): d is string => typeof d === "string").slice(-120),
      errors: Array.isArray(parsed.errors) ? parsed.errors.slice(-5) : [],
    };
  } catch {
    return null;
  }
}

function write(storage: Pick<Storage, "setItem">, value: Diagnostics) {
  try {
    storage.setItem(DIAG_KEY, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export function recordOpen(
  storage: Pick<Storage, "getItem" | "setItem"> = window.localStorage,
  now = new Date(),
): Diagnostics {
  const today = dayKey(now);
  const current = readDiagnostics(storage) ?? { firstOpen: today, activeDays: [], errors: [] };
  if (!current.activeDays.includes(today)) current.activeDays.push(today);
  write(storage, current);
  return current;
}

export function recordError(
  message: string,
  storage: Pick<Storage, "getItem" | "setItem"> = window.localStorage,
  now = new Date(),
) {
  const current = readDiagnostics(storage) ?? { firstOpen: dayKey(now), activeDays: [], errors: [] };
  current.errors.push({ at: now.toISOString(), message: message.slice(0, 160) });
  current.errors = current.errors.slice(-5);
  write(storage, current);
}

export function installDiagnostics() {
  if (typeof window === "undefined") return;
  recordOpen();
  window.addEventListener("error", (event) => recordError(event.message || "error"));
  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason instanceof Error ? event.reason.message : String(event.reason ?? "rejection");
    recordError(`promise: ${reason}`);
  });
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime()) / 86400000);
}

/** تقرير تجربة بدون أي أرقام مالية أو بيانات شخصية: أعداد وتواريخ بس. */
export function buildTestReport(input: {
  diag: Diagnostics | null;
  lessonsDone: number;
  lessonsTotal: number;
  loggedDays: number;
  hasProfile: boolean;
  ledgerEntries: number;
  remindersOn: boolean;
  userAgent: string;
  today: string;
}): string {
  const { diag } = input;
  const retention = (day: number) =>
    diag && diag.activeDays.some((d) => daysBetween(diag.firstOpen, d) === day) ? "نعم" : "لا";
  const lines = [
    "تقرير تجربة مصروفي (بدون أرقام مالية)",
    `أول فتح: ${diag?.firstOpen ?? "غير معروف"}`,
    `عدد أيام الاستخدام: ${diag?.activeDays.length ?? 0}`,
    `رجع في اليوم التاني؟ ${retention(1)} | بعد 7 أيام؟ ${retention(7)} | بعد 30 يوم؟ ${retention(30)}`,
    `الدروس المكتملة: ${input.lessonsDone} من ${input.lessonsTotal}`,
    `أيام تسجيل المصروفات: ${input.loggedDays}`,
    `عمل خطة؟ ${input.hasProfile ? "نعم" : "لا"} | حركات في دفتر التقدم: ${input.ledgerEntries}`,
    `التذكير اليومي: ${input.remindersOn ? "شغال" : "مقفول"}`,
    `الجهاز: ${input.userAgent.slice(0, 120)}`,
    `أخطاء مسجلة: ${diag?.errors.length ? diag.errors.map((e) => `[${e.at.slice(0, 10)}] ${e.message}`).join(" ; ") : "مفيش"}`,
    "",
    "ملاحظتك: ",
  ];
  return lines.join("\n");
}
