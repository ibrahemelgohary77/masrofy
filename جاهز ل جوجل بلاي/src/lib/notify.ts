import type { JourneyGuide } from "./finance";

export type MissionReminder = { title: string; body: string };

/** نص تذكير مبني على الخطوة الجاية في الرحلة. بيرجّع null لو المستخدم خلّص مهمة اليوم. */
export function buildMissionReminder(guide: JourneyGuide): MissionReminder | null {
  const next = guide.next;
  if (!next) return null;
  const remaining = guide.mission.filter((item) => !item.done).length;
  return {
    title: "مصروفي — مهمتك النهارده",
    body:
      remaining > 1
        ? `${next.label}. وفاضل ${remaining} خطوات صغيرة، كلها في دقايق.`
        : `${next.label}. خطوة واحدة وتخلّص يومك.`,
  };
}

export const NATIVE_REMINDER_ID = 4101;
export const GENERIC_NATIVE_REMINDER: MissionReminder = {
  title: "مصروفي — مهمتك النهارده",
  body: "درس صغير وتسجيل مصروفك. دقيقتين بس وتكمّل رحلتك.",
};

type LocalNotificationsPlugin = {
  requestPermissions: () => Promise<{ display?: string }>;
  schedule: (options: unknown) => Promise<unknown>;
  cancel: (options: { notifications: { id: number }[] }) => Promise<unknown>;
};

function nativePlugin(): LocalNotificationsPlugin | null {
  if (typeof window === "undefined") return null;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean; Plugins?: Record<string, unknown> } })
    .Capacitor;
  if (!cap || !cap.isNativePlatform || !cap.isNativePlatform()) return null;
  const plugin = cap.Plugins?.LocalNotifications as LocalNotificationsPlugin | undefined;
  return plugin ?? null;
}

export function isNativeReminderAvailable(): boolean {
  return nativePlugin() !== null;
}

/**
 * جدولة تذكير يومي أصلي (بيشتغل والتطبيق مقفول) لو التطبيق متغلّف بـ Capacitor
 * ومثبّت فيه @capacitor/local-notifications. غير كده بيرجّع false والتطبيق بيكمّل
 * بالتذكير العادي اللي بيشتغل بس والتطبيق مفتوح.
 */
export async function scheduleNativeDailyReminder(timeHHMM: string): Promise<boolean> {
  const plugin = nativePlugin();
  if (!plugin) return false;
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeHHMM);
  if (!match) return false;
  try {
    const permission = await plugin.requestPermissions();
    if (permission.display !== "granted") return false;
    await plugin.cancel({ notifications: [{ id: NATIVE_REMINDER_ID }] });
    await plugin.schedule({
      notifications: [
        {
          id: NATIVE_REMINDER_ID,
          title: GENERIC_NATIVE_REMINDER.title,
          body: GENERIC_NATIVE_REMINDER.body,
          schedule: { on: { hour: Number(match[1]), minute: Number(match[2]) }, allowWhileIdle: true },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

export async function cancelNativeDailyReminder(): Promise<void> {
  const plugin = nativePlugin();
  if (!plugin) return;
  try {
    await plugin.cancel({ notifications: [{ id: NATIVE_REMINDER_ID }] });
  } catch {
    // ignore
  }
}

// ───────── تذكيرات المساء الذكية (Capacitor فقط) ─────────
// بدل تذكير ثابت كل يوم، بنجدول تنبيهات لأيام جاية، وبنتخطى النهارده لو الشخص سجّل خلاص.
// بنعيد الجدولة كل ما التطبيق يتفتح أو الشخص يسجّل، فالتنبيه ما بيزنّش على حد ملتزم.

export const NATIVE_CHECKIN_BASE_ID = 4110;
export const NATIVE_CHECKIN_DAYS = 7;

export type CheckinNotification = { id: number; at: Date; title: string; body: string };

const FUTURE_CHECKIN_BODIES = [
  "دقيقة واحدة وتقفل يومك: سجّل اللي صرفته، أو اضغط «ما صرفتش النهارده».",
  "اللي بيسجّل أول بأول بيعرف فلوسه رايحة فين. سجّل مصروف النهارده.",
  "يومك لسه ممكن يتظبط. سجّل مصروفك وشوف فاضلك كام.",
  "كل يوم متسجّل بيقرّبك من أهدافك. ادخل سجّل صرفك.",
];

export function planCheckins({
  now,
  timeHHMM,
  loggedToday,
  dailyTarget = 0,
  days = NATIVE_CHECKIN_DAYS,
}: {
  now: Date;
  timeHHMM: string;
  loggedToday: boolean;
  dailyTarget?: number;
  days?: number;
}): CheckinNotification[] {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeHHMM);
  if (!match) return [];
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const out: CheckinNotification[] = [];
  for (let i = 0; i < days; i += 1) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hour, minute, 0, 0);
    if (at.getTime() <= now.getTime() + 60_000) continue; // فات أو فاضل أقل من دقيقة
    if (i === 0 && loggedToday) continue; // سجّل النهارده فمش هنزعجه
    const first = out.length === 0 && i === 0;
    out.push({
      id: NATIVE_CHECKIN_BASE_ID + i,
      at,
      title: first ? "لسه ما سجلتش النهارده" : "مصروفي — قفّل يومك",
      body: first
        ? dailyTarget > 0
          ? `يومك كان بـ ${Math.round(dailyTarget)} ج.م. سجّل صرفك، أو اضغط «ما صرفتش النهارده».`
          : "سجّل صرفك النهارده، أو اضغط «ما صرفتش النهارده»."
        : FUTURE_CHECKIN_BODIES[i % FUTURE_CHECKIN_BODIES.length],
    });
  }
  return out;
}

const allCheckinIds = () =>
  Array.from({ length: NATIVE_CHECKIN_DAYS }, (_, i) => ({ id: NATIVE_CHECKIN_BASE_ID + i }));

export async function scheduleSmartCheckins(items: CheckinNotification[]): Promise<boolean> {
  const plugin = nativePlugin();
  if (!plugin) return false;
  try {
    const permission = await plugin.requestPermissions();
    if (permission.display !== "granted") return false;
    await plugin.cancel({ notifications: allCheckinIds() });
    if (items.length === 0) return true;
    await plugin.schedule({
      notifications: items.map((item) => ({
        id: item.id,
        title: item.title,
        body: item.body,
        schedule: { at: item.at, allowWhileIdle: true },
      })),
    });
    return true;
  } catch {
    return false;
  }
}

export async function cancelSmartCheckins(): Promise<void> {
  const plugin = nativePlugin();
  if (!plugin) return;
  try {
    await plugin.cancel({ notifications: allCheckinIds() });
  } catch {
    // ignore
  }
}

/** بيطلب صلاحية الإشعارات (أندرويد 13+). بيرجّع true لو متاحة. */
export async function requestNativeNotificationPermission(): Promise<boolean> {
  const plugin = nativePlugin();
  if (!plugin) return false;
  try {
    const permission = await plugin.requestPermissions();
    return permission.display === "granted";
  } catch {
    return false;
  }
}
