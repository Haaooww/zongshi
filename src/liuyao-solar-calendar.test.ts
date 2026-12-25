import test from "node:test";
import assert from "node:assert/strict";
import { calculateLiuYaoDateCalendar } from "./liuyao-solar-calendar";

test("solar-term month branch follows Jie boundaries, not Gregorian months", () => {
  assert.equal(calculateLiuYaoDateCalendar("2024-02-03").monthBranch, "丑");
  assert.equal(calculateLiuYaoDateCalendar("2024-02-05").monthBranch, "寅");
  assert.equal(calculateLiuYaoDateCalendar("2024-03-06").monthBranch, "卯");
  assert.equal(calculateLiuYaoDateCalendar("2024-04-05").monthBranch, "辰");
  assert.equal(calculateLiuYaoDateCalendar("2024-05-06").monthBranch, "巳");
  assert.equal(calculateLiuYaoDateCalendar("2024-06-06").monthBranch, "午");
  assert.equal(calculateLiuYaoDateCalendar("2024-08-08").monthBranch, "申");
  assert.equal(calculateLiuYaoDateCalendar("2024-12-07").monthBranch, "子");
});

test("calendar derives day ganzhi from the selected Gregorian date", () => {
  const result = calculateLiuYaoDateCalendar("2024-02-05");
  assert.equal(result.dayGanzhi.date, "2024-02-05");
  assert.equal(result.dayGanzhi.ganzhi.length, 2);
  assert.equal(result.timezone, "Asia/Kuala_Lumpur");
});

test("invalid Gregorian dates are rejected", () => {
  assert.throws(() => calculateLiuYaoDateCalendar("2024-02-30"));
});

test("date-only calendar visibly flags a day near a Jie boundary", () => {
  const boundaryDay = calculateLiuYaoDateCalendar("2024-02-04");
  const ordinaryDay = calculateLiuYaoDateCalendar("2024-02-05");
  assert.equal(boundaryDay.nearJieBoundary,true);
  assert.equal(ordinaryDay.nearJieBoundary,false);
  assert.match(boundaryDay.note,/准确起卦时刻复核/);
});

