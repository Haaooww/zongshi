import test from "node:test";
import assert from "node:assert/strict";
import { resolveLiuYaoGuaShen } from "./liuyao-gua-shen";
import { buildLiuYaoCalendarCandidates, rankLiuYaoTimingDates } from "./liuyao-timing-calendar";
import { analyzeLiuYao } from "./liuyao-analysis";
import { buildLiuYaoChart } from "./liuyao";

test("gua-shen waits only until a chart exists, then uses the classical automatic rule", () => {
  const unresolved = resolveLiuYaoGuaShen();
  assert.equal(unresolved.status, "待排");
  const chart = buildLiuYaoChart("111111", "111111", "甲", 0);
  const report = resolveLiuYaoGuaShen(chart);
  assert.equal(report.status, "已自动推算");
  assert.equal(report.branch, "巳");
  assert.ok(report.judgement.includes("宗师综合判断"));
  assert.ok(report.explanation.some(item => item.includes("阳世从子起数")));
});

test("timing calendar maps civil day pillars and requires sourced month branch", () => {
  const candidates = buildLiuYaoCalendarCandidates({
    dates: ["2000-01-07"],
    monthBranchByDate: { "2000-01-07": "寅" },
    calendarSource: "verified fixture month branch"
  });
  assert.equal(candidates[0].dayGanzhi, "甲子");
  assert.equal(candidates[0].dayBranch, "子");
  assert.deepEqual(candidates[0].voidBranches, ["戌", "亥"]);
  assert.throws(() => buildLiuYaoCalendarCandidates({
    dates: ["2000-01-07"], monthBranchByDate: {}, calendarSource: "missing month branch"
  }));
});

test("timing candidates are ranked with transparent date evidence", () => {
  const candidates = buildLiuYaoCalendarCandidates({
    dates: ["2000-01-07", "2000-01-08"],
    monthBranchByDate: { "2000-01-07": "寅", "2000-01-08": "寅" },
    calendarSource: "verified fixture month branch"
  });
  const report = rankLiuYaoTimingDates({
    usefulGodBranch: "子", voidBranches: ["戌", "亥"], candidates
  });
  assert.equal(report.dates[0].date, "2000-01-07");
  assert.ok(report.dates[0].matchedSignals.includes("用神值日"));
  assert.equal(report.ruleVersion, "liuyao-timing-calendar-ranking-v1");
});

test("integrated Liuyao report returns complete structure and evidence ledgers", () => {
  const chart = buildLiuYaoChart("111111", "011111", "甲", 0);
  const report = analyzeLiuYao({ chart, monthBranch: "寅", dayBranch: "子", selectedKin: "妻财" });
  assert.equal(report.engineVersion, "0.3.5");
  assert.equal(report.hexagramStructure.palaceStage, "本宫");
  assert.equal(report.judgementLedger.lines.length, 6);
  assert.ok(Array.isArray(report.judgementLedger.interactions));
  assert.ok(Array.isArray(report.judgementLedger.formations));
});
