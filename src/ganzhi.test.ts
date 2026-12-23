import test from "node:test";
import assert from "node:assert/strict";
import { calculateDayGanzhi, gregorianJulianDayNumber } from "./ganzhi";

test("known anchor date is 2000-01-07 甲子 and advances by one day", () => {
  assert.equal(calculateDayGanzhi("2000-01-07").ganzhi, "甲子");
  assert.equal(calculateDayGanzhi("2000-01-08").ganzhi, "乙丑");
  assert.equal(calculateDayGanzhi("2000-01-09").ganzhi, "丙寅");
});

test("Gregorian leap day is accepted and advances correctly", () => {
  assert.equal(gregorianJulianDayNumber(2024, 2, 29) + 1, gregorianJulianDayNumber(2024, 3, 1));
  assert.throws(() => gregorianJulianDayNumber(2023, 2, 29));
});

test("date input and month/day bounds are validated", () => {
  assert.throws(() => calculateDayGanzhi("2024/02/29"));
  assert.throws(() => calculateDayGanzhi("2024-13-01"));
  assert.throws(() => calculateDayGanzhi("0000-01-01"));
});
