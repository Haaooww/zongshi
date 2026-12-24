import test from "node:test";
import assert from "node:assert/strict";
import { resolveLiuYaoGuaShen } from "./liuyao-gua-shen";
import { buildLiuYaoCalendarCandidates, rankLiuYaoTimingDates } from "./liuyao-timing-calendar";
import { analyzeLiuYao } from "./liuyao-analysis";
import { buildLiuYaoChart } from "./liuyao";

test("gua-shen refuses to invent a lineage-dependent result", () => {
  const unresolved = resolveLiuYaoGuaShen();
  assert.equal(unresolved.status, "待指定");
  assert.ok(unresolved.explanation.some(item => item.includes("流派")));
});

test("gua-shen accepts only an explicit, named manual override", () => {
  const report = resolveLiuYaoGuaShen({
    position: 3, branch: "午", methodLabel: "用户指定的卦身口诀", source: "人工确认"
  });
  assert.equal(report.status, "已确认");
  assert.equal(report.position, 3);
  assert.equal(report.branch, "午");
  assert.throws(() => resolveLiuYaoGuaShen({
    position: 7, branch: "午", methodLabel: "invalid", source: "人工确认"
  }));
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
