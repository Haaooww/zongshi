import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateBaZiLuckCycles, determineLuckCycleDirection } from "./bazi-luck-cycles";

test("luck cycle direction follows year-stem polarity and sex", () => {
  assert.equal(determineLuckCycleDirection("甲","男"), "顺行");
  assert.equal(determineLuckCycleDirection("甲","女"), "逆行");
  assert.equal(determineLuckCycleDirection("乙","男"), "逆行");
  assert.equal(determineLuckCycleDirection("乙","女"), "顺行");
});

test("generates sequential ten-year pillars from month pillar", () => {
  const report = calculateBaZiLuckCycles({
    monthPillar:{stem:"甲",branch:"子"}, yearStem:"甲", sex:"男", startAgeYears:6, count:3
  });
  assert.equal(report.direction, "顺行");
  assert.deepEqual(report.cycles.map(x=>[x.stem,x.branch]), [["乙","丑"],["丙","寅"],["丁","卯"]]);
  assert.deepEqual(report.cycles.map(x=>x.startAgeYears), [6,16,26]);
});

test("rejects invalid ages and cycle counts", () => {
  assert.throws(()=>calculateBaZiLuckCycles({monthPillar:{stem:"甲",branch:"子"},yearStem:"甲",sex:"男",startAgeYears:-1}));
  assert.throws(()=>calculateBaZiLuckCycles({monthPillar:{stem:"甲",branch:"子"},yearStem:"甲",sex:"男",startAgeYears:6,count:13}));
});
