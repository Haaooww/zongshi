import test from "node:test";
import assert from "node:assert/strict";
import { analyzeLiuYao } from "./liuyao-analysis";
import { buildLiuYaoChart } from "./liuyao";

test("integrated Liuyao report exposes separate auditable layers without inventing a verdict", () => {
  const chart = buildLiuYaoChart("111111", "011111", "甲", 0);
  const report = analyzeLiuYao({
    chart,
    monthBranch: "寅",
    dayBranch: "子",
    selectedKin: "妻财"
  });
  assert.equal(report.engineId, "zongshi-liuyao-analysis");
  assert.equal(report.engineVersion, "0.3.5");
  assert.equal(report.status, "READY");
  assert.equal(report.strength.lines.length, 6);
  assert.equal(report.dynamics.movingLineCount, 1);
  assert.equal(report.advanceRetreat.movingLineCount, 1);
  assert.ok(report.branchNetwork.nodes.some(node => node.kind === "月建"));
  assert.ok(report.branchNetwork.nodes.some(node => node.kind === "日辰"));
  assert.equal(report.environment.lines.length, 6);
  assert.equal(report.environment.ruleVersion, "liuyao-environment-audit-v1");
  assert.ok(report.usefulGod);
  assert.ok(!("verdict" in report));
  assert.ok(report.judgementBoundary.length >= 3);
});

test("multiple useful-god candidates block automatic selection in the integrated report", () => {
  const chart = buildLiuYaoChart("111111");
  const report = analyzeLiuYao({ chart, monthBranch: "寅", dayBranch: "子", selectedKin: "父母" });
  assert.equal(report.status, "REQUIRES_USEFUL_GOD_SELECTION");
  assert.equal(report.usefulGod?.status, "MULTIPLE_USEFUL_GOD");
  assert.ok(report.warnings.some(warning => warning.includes("人工确认")));
});

test("invalid month/day input fails closed instead of returning a partial report", () => {
  const chart = buildLiuYaoChart("111111");
  assert.throws(() => analyzeLiuYao({ chart, monthBranch: "无", dayBranch: "子" }));
  assert.throws(() => analyzeLiuYao({ chart, monthBranch: "寅", dayBranch: "无" }));
});

test("seven-pair and eight-pair advance-retreat profiles remain independently selectable", () => {
  const chart = buildLiuYaoChart("111111", "111101");
  const seven = analyzeLiuYao({ chart, monthBranch: "寅", dayBranch: "子" });
  const eight = analyzeLiuYao({
    chart, monthBranch: "寅", dayBranch: "子",
    advanceRetreatProfile: "zengshan-bu-yi-8-pair-v1"
  });
  assert.equal(seven.advanceRetreat.profile, "zengshan-bu-yi-7-pair-v1");
  assert.equal(eight.advanceRetreat.profile, "zengshan-bu-yi-8-pair-v1");
});

test("explicit candidate selection is carried through the integrated analysis report", () => {
  const chart = buildLiuYaoChart("111111");
  const report = analyzeLiuYao({
    chart,
    monthBranch: "寅",
    dayBranch: "子",
    selectedKin: "父母",
    selectedCandidate: { source: "明爻", position: 6 }
  });
  assert.equal(report.status, "READY");
  assert.deepEqual(report.usefulGod?.selectedCandidate, { source: "明爻", position: 6 });
});

test("integrated report includes conservative hidden-movement and return-chanting audit",()=>{
 const chart=buildLiuYaoChart("111111","111110");
 const report=analyzeLiuYao({chart,monthBranch:"子",dayBranch:"午"});
 assert.equal(report.extendedDynamics.ruleVersion,"liuyao-hidden-movement-and-return-v1");
 assert.equal(report.extendedDynamics.lines.length,6);
 assert.ok(report.extendedDynamics.lines.some(line=>line.staticDayClash==="暗动候选"));
});
