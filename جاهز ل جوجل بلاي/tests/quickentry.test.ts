import { test } from "node:test";
import assert from "node:assert/strict";
import { parseQuickEntry } from "../src/lib/quickEntry.ts";

const CATS = ["أكل وشرب", "مواصلات", "فواتير", "سكن وإيجار", "صحة وعلاج", "مشتريات", "خروجات وكافيه", "أخرى"];

test("مبلغ ثم وصف", () => {
  assert.deepEqual(parseQuickEntry("50 أكل", CATS), { amount: 50, category: "أكل وشرب", note: "أكل" });
});
test("وصف ثم مبلغ، وأرقام عربي", () => {
  const e = parseQuickEntry("مواصلات ٧٥", CATS);
  assert.equal(e?.amount, 75);
  assert.equal(e?.category, "مواصلات");
});
test("فاصلة الآلاف والإيجار", () => {
  const e = parseQuickEntry("1,200 ايجار", CATS);
  assert.equal(e?.amount, 1200);
  assert.equal(e?.category, "سكن وإيجار");
});
test("ألف و k", () => {
  assert.equal(parseQuickEntry("2 ألف فاتورة كهربا", CATS)?.amount, 2000);
  assert.equal(parseQuickEntry("2 ألف فاتورة كهربا", CATS)?.category, "فواتير");
  assert.equal(parseQuickEntry("3k بنزين", CATS)?.amount, 3000);
});
test("عشري، وقهوة = خروجات وكافيه", () => {
  const e = parseQuickEntry("30.5 قهوة", CATS);
  assert.equal(e?.amount, 30.5);
  assert.equal(e?.category, "خروجات وكافيه");
});
test("مبلغ بس: من غير فئة ولا ملاحظة", () => {
  assert.deepEqual(parseQuickEntry("50", CATS), { amount: 50, category: null, note: "" });
});
test("كلمة الجنيه مش بتدخل الملاحظة", () => {
  assert.equal(parseQuickEntry("50 جنيه غدا", CATS)?.note, "غدا");
});
test("من غير رقم أو بصفر = null", () => {
  assert.equal(parseQuickEntry("أكل", CATS), null);
  assert.equal(parseQuickEntry("0 أكل", CATS), null);
  assert.equal(parseQuickEntry("", CATS), null);
});
test("الفئة لازم تكون من الفئات المتاحة", () => {
  assert.equal(parseQuickEntry("50 قهوة", ["أكل وشرب", "أخرى"])?.category, null);
});
test("وصف غريب = من غير فئة", () => {
  assert.equal(parseQuickEntry("120 هدية لصاحبي", CATS)?.category, null);
});

import { importQuickAddEntries } from "../src/lib/quickAddNative.ts";

test("استيراد الإشعار: بتاريخ لحظة الكتابة، والغلط بيتفصل", () => {
  const night = new Date(2026, 11, 2, 23, 50).getTime();
  const morning = new Date(2026, 11, 3, 8, 5).getTime();
  const { expenses, failed } = importQuickAddEntries(
    [
      { text: "٧٠ مواصلات", ts: morning },
      { text: "50 أكل", ts: night },
      { text: "من غير رقم", ts: night + 1000 },
    ],
    CATS,
  );
  assert.deepEqual(expenses.map((e) => [e.date, e.amount, e.category]), [
    ["2026-12-02", 50, "أكل وشرب"],
    ["2026-12-03", 70, "مواصلات"],
  ]);
  assert.deepEqual(failed, ["من غير رقم"]);
  assert.equal(new Set(expenses.map((e) => e.id)).size, 2);
});
