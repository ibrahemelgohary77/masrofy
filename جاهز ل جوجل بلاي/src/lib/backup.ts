export const BACKUP_PREFIX = "@masrofy/";
/** مفاتيح تخص الجهاز نفسه ومالهاش لازمة في النسخة الاحتياطية */
const EXCLUDED_KEYS = new Set(["@masrofy/diag/v1", "@masrofy/welcome-seen/v1"]);
const MAX_TOTAL_BYTES = 4.5 * 1024 * 1024;

export type BackupFile = {
  app: "masrofy";
  version: 1;
  exportedAt: string;
  data: Record<string, string>;
};

type ReadableStorage = Pick<Storage, "length" | "key" | "getItem">;
type WritableStorage = ReadableStorage & Pick<Storage, "setItem" | "removeItem">;

function appKeys(storage: ReadableStorage): string[] {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && key.startsWith(BACKUP_PREFIX) && !EXCLUDED_KEYS.has(key)) keys.push(key);
  }
  return keys.sort();
}

export function createBackup(storage: ReadableStorage, now = new Date()): BackupFile {
  const data: Record<string, string> = {};
  for (const key of appKeys(storage)) {
    const value = storage.getItem(key);
    if (value !== null) data[key] = value;
  }
  return { app: "masrofy", version: 1, exportedAt: now.toISOString(), data };
}

const MUST_BE_ARRAY = [
  "@masrofy/expenses/v1",
  "@masrofy/progress-ledger/v1",
  "@masrofy/completed-lessons/v1",
];
const MUST_BE_OBJECT = ["@masrofy/financial-profile/v1"];

export function parseBackup(text: string): { ok: true; file: BackupFile } | { ok: false; error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: "الملف مش نسخة احتياطية صالحة (مش JSON)." };
  }
  if (!raw || typeof raw !== "object") return { ok: false, error: "شكل الملف غير مفهوم." };
  const file = raw as Partial<BackupFile>;
  if (file.app !== "masrofy" || file.version !== 1 || !file.data || typeof file.data !== "object") {
    return { ok: false, error: "الملف ده مش نسخة احتياطية من مصروفي." };
  }
  let total = 0;
  const data: Record<string, string> = {};
  for (const [key, value] of Object.entries(file.data)) {
    if (!key.startsWith(BACKUP_PREFIX) || key.length > 200 || EXCLUDED_KEYS.has(key)) continue;
    if (typeof value !== "string") return { ok: false, error: "فيه بيانات تالفة في الملف." };
    total += key.length + value.length;
    if (total > MAX_TOTAL_BYTES) return { ok: false, error: "الملف أكبر من المسموح." };
    data[key] = value;
  }
  for (const key of MUST_BE_ARRAY) {
    if (key in data) {
      try {
        if (!Array.isArray(JSON.parse(data[key]))) throw new Error("not array");
      } catch {
        return { ok: false, error: "بيانات المصروفات أو الدروس في الملف تالفة." };
      }
    }
  }
  for (const key of MUST_BE_OBJECT) {
    if (key in data) {
      try {
        const parsed = JSON.parse(data[key]);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not object");
      } catch {
        return { ok: false, error: "بيانات الخطة في الملف تالفة." };
      }
    }
  }
  if (Object.keys(data).length === 0) return { ok: false, error: "النسخة فاضية." };
  return { ok: true, file: { app: "masrofy", version: 1, exportedAt: String(file.exportedAt ?? ""), data } };
}

/** بيستبدل بيانات التطبيق الحالية بمحتوى النسخة. بيرجّع عدد العناصر المستعادة. */
export function restoreBackup(storage: WritableStorage, file: BackupFile): number {
  for (const key of appKeys(storage)) storage.removeItem(key);
  let count = 0;
  for (const [key, value] of Object.entries(file.data)) {
    storage.setItem(key, value);
    count += 1;
  }
  return count;
}
