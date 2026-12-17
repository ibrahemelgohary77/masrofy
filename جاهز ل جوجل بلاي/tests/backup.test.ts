import "./setup.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createBackup, parseBackup, restoreBackup } from "../src/lib/backup.ts";
import { buildTestReport, recordError, recordOpen, readDiagnostics } from "../src/lib/diagnostics.ts";

function fakeStorage(initial: Record<string, string> = {}) {
  const m = new Map(Object.entries(initial));
  return {
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => (m.has(k) ? (m.get(k) as string) : null),
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    dump: () => Object.fromEntries(m),
  };
}

const sample = {
  "@masrofy/expenses/v1": JSON.stringify([{ id: "1", date: "2026-12-01", category: "أكل", amount: 40, note: "" }]),
  "@masrofy/completed-lessons/v1": JSON.stringify(["money-map"]),
  "@masrofy/financial-profile/v1": JSON.stringify({ income: 9000 }),
  "other-app/key": "لا يخصنا",
  "@masrofy/diag/v1": "{}",
};

test("النسخة الاحتياطية: بتاخد مفاتيح مصروفي بس وبتستثني التشخيص", () => {
  const backup = createBackup(fakeStorage(sample));
  assert.deepEqual(Object.keys(backup.data).sort(), [
    "@masrofy/completed-lessons/v1",
    "@masrofy/expenses/v1",
    "@masrofy/financial-profile/v1",
  ]);
});

test("نسخة ثم استعادة على جهاز تاني = نفس البيانات", () => {
  const backup = createBackup(fakeStorage(sample));
  const parsed = parseBackup(JSON.stringify(backup));
  assert.ok(parsed.ok);
  const target = fakeStorage({ "@masrofy/expenses/v1": "[]", "@masrofy/stale/v1": "x", "other-app/key": "y" });
  const restored = restoreBackup(target, parsed.file);
  assert.equal(restored, 3);
  const dump = target.dump();
  assert.equal(dump["@masrofy/stale/v1"], undefined, "المفاتيح القديمة لازم تتمسح");
  assert.equal(dump["other-app/key"], "y", "بيانات تطبيقات تانية متتمسحش");
  assert.equal(dump["@masrofy/financial-profile/v1"], sample["@masrofy/financial-profile/v1"]);
});

test("ملفات تالفة أو مش بتاعتنا بتترفض", () => {
  assert.equal(parseBackup("مش json").ok, false);
  assert.equal(parseBackup(JSON.stringify({ app: "other", version: 1, data: {} })).ok, false);
  assert.equal(
    parseBackup(JSON.stringify({ app: "masrofy", version: 1, data: { "@masrofy/expenses/v1": "{مش مصفوفة" } })).ok,
    false,
  );
  assert.equal(
    parseBackup(JSON.stringify({ app: "masrofy", version: 1, data: { "@masrofy/financial-profile/v1": "[]" } })).ok,
    false,
  );
  assert.equal(parseBackup(JSON.stringify({ app: "masrofy", version: 1, data: {} })).ok, false);
});

test("الاستعادة بتتجاهل مفاتيح مش بتاعتنا جوه الملف", () => {
  const parsed = parseBackup(
    JSON.stringify({
      app: "masrofy",
      version: 1,
      data: { "@masrofy/completed-lessons/v1": "[]", "evil/key": "x", "@masrofy/diag/v1": "{}" },
    }),
  );
  assert.ok(parsed.ok);
  assert.deepEqual(Object.keys(parsed.file.data), ["@masrofy/completed-lessons/v1"]);
});

test("التشخيص: أيام الاستخدام والأخطاء وتقرير بدون أرقام مالية", () => {
  const st = fakeStorage();
  recordOpen(st, new Date("2026-12-01T10:00:00"));
  recordOpen(st, new Date("2026-12-01T18:00:00"));
  recordOpen(st, new Date("2026-12-02T09:00:00"));
  recordOpen(st, new Date("2026-12-08T09:00:00"));
  for (let i = 0; i < 8; i++) recordError(`خطأ ${i}`, st, new Date("2026-12-08T10:00:00"));
  const diag = readDiagnostics(st);
  assert.ok(diag);
  assert.equal(diag.activeDays.length, 3);
  assert.equal(diag.errors.length, 5, "بيحتفظ بآخر 5 أخطاء بس");
  const report = buildTestReport({
    diag,
    lessonsDone: 4,
    lessonsTotal: 11,
    loggedDays: 3,
    hasProfile: true,
    ledgerEntries: 2,
    remindersOn: true,
    userAgent: "Android",
    today: "2026-12-08",
  });
  assert.match(report, /رجع في اليوم التاني؟ نعم/);
  assert.match(report, /بعد 7 أيام؟ نعم/);
  assert.match(report, /بعد 30 يوم؟ لا/);
  assert.doesNotMatch(report, /9000|income|دخل/);
});
