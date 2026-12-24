import test from "node:test";
import assert from "node:assert/strict";
import { calculateDayGanzhiAtLocalTime } from "./ganzhi-local-time";

test("midnight convention keeps the civil date at 23:00", () => {
  const result = calculateDayGanzhiAtLocalTime("2000-01-07", "23:00", "midnight");
  assert.equal(result.effectiveDate, "2000-01-07");
  assert.equal(result.dayGanzhi.ganzhi, "甲子");
});

test("Zi-hour convention advances the day at 23:00 but not at 22:59", () => {
  const before = calculateDayGanzhiAtLocalTime("2000-01-07", "22:59", "zi-hour");
  const at = calculateDayGanzhiAtLocalTime("2000-01-07", "23:00", "zi-hour");
  assert.equal(before.dayGanzhi.ganzhi, "甲子");
  assert.equal(at.effectiveDate, "2000-01-08");
  assert.equal(at.dayGanzhi.ganzhi, "乙丑");
});

test("Zi-hour convention handles month/year boundaries and leap dates", () => {
  assert.equal(calculateDayGanzhiAtLocalTime("2024-02-29", "23:30", "zi-hour").effectiveDate, "2024-03-01");
  assert.equal(calculateDayGanzhiAtLocalTime("2024-12-31", "23:00", "zi-hour").effectiveDate, "2025-01-01");
});

test("invalid local time and convention fail closed", () => {
  assert.throws(() => calculateDayGanzhiAtLocalTime("2024-01-01", "24:00"));
  assert.throws(() => calculateDayGanzhiAtLocalTime("2024-01-01", "12:60"));
  assert.throws(() => calculateDayGanzhiAtLocalTime("2024-01-01", "12:00", "unknown" as never));
});
