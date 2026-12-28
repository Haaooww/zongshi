import test from "node:test";
import { auditLiuYaoBranchFormations } from "./liuyao-branch-formations";
import { auditLiuYaoTimingCandidates } from "./liuyao-timing-audit";
import assert from "node:assert/strict";
import { analyzeLiuYao } from "./liuyao-analysis";
import { buildLiuYaoChart, type LiuYaoChart } from "./liuyao";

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


test("does not assemble a false formation by mixing original and changed line branches", () => {
  const chart: Pick<LiuYaoChart, "lines"> = {
    lines: [
      { position: 1, stem: "庚", branch: "申", element: "金", kin: "兄弟", shi: false, ying: false, changing: false, void: false },
      { position: 2, stem: "壬", branch: "子", element: "水", kin: "子孙", shi: false, ying: false, changing: true, changedBranch: "午", void: false },
      { position: 3, stem: "戊", branch: "戌", element: "土", kin: "父母", shi: false, ying: false, changing: true, changedBranch: "辰", void: false },
      { position: 4, stem: "乙", branch: "卯", element: "木", kin: "妻财", shi: false, ying: false, changing: false, void: false },
      { position: 5, stem: "丙", branch: "巳", element: "火", kin: "官鬼", shi: false, ying: false, changing: false, void: false },
      { position: 6, stem: "己", branch: "丑", element: "土", kin: "父母", shi: false, ying: false, changing: false, void: false }
    ]
  };
  const report = auditLiuYaoBranchFormations(chart, "巳", "酉");
  assert.equal(report.formations.some(item =>
    item.kind === "三合局" && item.branches.includes("申") && item.branches.includes("子") && item.branches.includes("辰")
  ), false);
});


test("timing evidence names only the day or month branch that actually clashes or combines with the useful god", () => {
  const report = auditLiuYaoTimingCandidates({
    usefulGodBranch: "子",
    monthBranch: "丑",
    dayBranch: "午",
    voidBranches: [],
    movingLines: []
  });
  const combine = report.signals.find(item => item.signal === "用神逢合候选");
  const clash = report.signals.find(item => item.signal === "用神逢冲候选");
  assert.deepEqual(combine?.branches, ["子", "丑"]);
  assert.deepEqual(clash?.branches, ["子", "午"]);
  assert.match(combine?.evidence.join("、") ?? "", /月建/);
  assert.match(clash?.evidence.join("、") ?? "", /日辰/);
});


test("response timing distinguishes a moving line that transforms into the useful-god branch", () => {
  const report = auditLiuYaoTimingCandidates({
    usefulGodBranch: "子",
    monthBranch: "寅",
    dayBranch: "卯",
    voidBranches: [],
    movingLines: [{ position: 2, branch: "午", changedBranch: "子" }]
  });
  const transformed = report.signals.find(item => item.signal === "动爻化用神候选");
  assert.deepEqual(transformed?.linePositions, [2]);
  assert.match(transformed?.evidence.join("、") ?? "", /变化结果触及用神/);
});
