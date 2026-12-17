import { test } from "node:test";
import assert from "node:assert/strict";
import { planCheckins, NATIVE_CHECKIN_BASE_ID } from "../src/lib/notify.ts";

const at = (h: number, m = 0) => new Date(2026, 11, 2, h, m, 0);

test("قبل ميعاد التذكير ولسه ما سجلش: النهارده + 6 أيام، وأول رسالة بتذكر يومه", () => {
  const plan = planCheckins({ now: at(10), timeHHMM: "21:00", loggedToday: false, dailyTarget: 160 });
  assert.equal(plan.length, 7);
  assert.equal(plan[0].id, NATIVE_CHECKIN_BASE_ID);
  assert.equal(plan[0].at.getHours(), 21);
  assert.equal(plan[0].at.getDate(), 2);
  assert.match(plan[0].title, /لسه ما سجلتش/);
  assert.match(plan[0].body, /160/);
});

test("لو سجّل النهارده بنتخطى تنبيه النهارده", () => {
  const plan = planCheckins({ now: at(10), timeHHMM: "21:00", loggedToday: true });
  assert.equal(plan.length, 6);
  assert.equal(plan[0].at.getDate(), 3);
  assert.doesNotMatch(plan[0].title, /لسه ما سجلتش/);
});

test("بعد ميعاد التذكير بنبدأ من بكرة", () => {
  const plan = planCheckins({ now: at(22), timeHHMM: "21:00", loggedToday: false });
  assert.equal(plan.length, 6);
  assert.equal(plan[0].at.getDate(), 3);
});

test("وقت غلط = مفيش جدولة", () => {
  assert.deepEqual(planCheckins({ now: at(10), timeHHMM: "25:99", loggedToday: false }), []);
});

test("المعرّفات فريدة", () => {
  const plan = planCheckins({ now: at(10), timeHHMM: "20:30", loggedToday: false });
  assert.equal(new Set(plan.map((p) => p.id)).size, plan.length);
});
