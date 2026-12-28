import test from "node:test";
import assert from "node:assert/strict";
import { analyzeBazi } from "./bazi-analysis";

const input = {
  date: "2024-04-10",
  time: "13:00",
  lichunAt: "2024-02-04T16:27",
  jieBoundaries: [
    { at: "2024-02-04T16:27", monthBranch: "寅" as const },
    { at: "2024-03-05T10:23", monthBranch: "卯" as const },
    { at: "2024-04-04T15:02", monthBranch: "辰" as const },
    { at: "2024-05-05T08:10", monthBranch: "巳" as const }
  ]
};

test("BaZi analysis returns four pillar ten-gods and hidden stems from day master", () => {
  const report = analyzeBazi(input);
  assert.equal(report.pillars.length, 4);
  assert.equal(report.dayMaster, report.chart.day.stem);
  assert.equal(report.pillars.find(pillar => pillar.key === "day")?.stemTenGod, "比肩");
  assert.ok(report.pillars.find(pillar => pillar.key === "month")?.hiddenStems.length);
  assert.equal(report.pillars.find(pillar => pillar.key === "year")?.ganzhi, "甲辰");
});

test("BaZi analysis preserves pillar source labels in branch interaction pairs", () => {
  const report = analyzeBazi(input);
  for (const pair of report.branchPairs) {
    assert.notEqual(pair.left.key, pair.right.key);
    assert.ok(pair.relations.length > 0);
  }
  assert.ok(Array.isArray(report.branchGroups));
  assert.ok(report.pillars.every(pillar => typeof pillar.twelveGrowthStage === "string"));
  assert.ok(Array.isArray(report.stemPairs));
  assert.equal(report.strengthEvidence.dayMaster,report.dayMaster);
  assert.ok(Array.isArray(report.strengthEvidence.supportEvidence));
  assert.ok(!("strengthScore" in report.strengthEvidence));
  assert.ok(report.judgementBoundary.length >= 2);
});

test("invalid calendar inputs fail before any BaZi analysis is returned", () => {
  assert.throws(() => analyzeBazi({ ...input, date: "2024-02-30" }));
  assert.throws(() => analyzeBazi({ ...input, jieBoundaries: [] }));
});

test("integrated BaZi report optionally includes an explicitly parameterized luck-cycle sequence", () => {
  const report = analyzeBazi(input, { sex:"男", startAgeYears:7, count:2 });
  assert.equal(report.luckCycles?.direction, "顺行");
  assert.equal(report.luckCycles?.cycles.length, 2);
  assert.equal(report.luckCycles?.cycles[0].startAgeYears, 7);
});
