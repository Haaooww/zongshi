import test from "node:test";
import assert from "node:assert/strict";
import { analyzeLiuYaoBranchNetwork } from "./liuyao-branch-network";
import { buildLiuYaoChart } from "./liuyao";

test("branch network keeps source identity and detects month/day pair relations", () => {
  const chart = buildLiuYaoChart("111111");
  const report = analyzeLiuYaoBranchNetwork(chart, { monthBranch: "子", dayBranch: "午" });
  assert.equal(report.nodes.length, 8);
  assert.ok(report.pairs.some(pair =>
    pair.left.id === "month" && pair.right.id === "day" && pair.relations.includes("六冲")
  ));
  assert.ok(report.pairs.some(pair =>
    pair.left.kind === "本卦爻" && pair.right.id === "month" && pair.relations.length > 0
  ));
});

test("complete three-combination and three-meeting groups are only emitted when all branches exist", () => {
  const chart = buildLiuYaoChart("111111");
  const complete = analyzeLiuYaoBranchNetwork(chart, { monthBranch: "子", dayBranch: "申" });
  assert.ok(complete.groups.some(group =>
    group.relation === "三合" && ["申", "子", "辰"].every(branch => group.branches.includes(branch as never))
  ));
  const incomplete = analyzeLiuYaoBranchNetwork(buildLiuYaoChart("000000"), { monthBranch: "子" });
  assert.ok(!incomplete.groups.some(group => group.relation === "三合" && group.branches.includes("申" as never)));
});

test("transformed branches are a separate layer and moving lines must supply a changed branch", () => {
  const chart = buildLiuYaoChart("111111", "011111");
  const report = analyzeLiuYaoBranchNetwork(chart, { includeChangedLines: true });
  assert.equal(report.nodes.filter(node => node.kind === "变爻").length, 1);
  assert.ok(report.nodes.some(node => node.id === "changed-1"));
  const invalid = {
    lines: chart.lines.map((line, index) => index === 0 ? { ...line, changedBranch: undefined } : line)
  };
  assert.throws(() => analyzeLiuYaoBranchNetwork(invalid, { includeChangedLines: true }), /缺少变爻地支/);
});

test("invalid month/day branches and incomplete charts are rejected", () => {
  const chart = buildLiuYaoChart("111111");
  assert.throws(() => analyzeLiuYaoBranchNetwork(chart, { monthBranch: "13" }));
  assert.throws(() => analyzeLiuYaoBranchNetwork({ lines: chart.lines.slice(1) }));
});

test("all 144 month/day branch pairs preserve explicit nodes and only emit valid pair relations", () => {
  const chart = buildLiuYaoChart("101010");
  const branches = ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
  for (const monthBranch of branches) {
    for (const dayBranch of branches) {
      const report = analyzeLiuYaoBranchNetwork(chart, { monthBranch, dayBranch });
      assert.equal(report.nodes.filter(node => node.kind === "本卦爻").length, 6);
      assert.equal(report.nodes.filter(node => node.kind === "月建").length, 1);
      assert.equal(report.nodes.filter(node => node.kind === "日辰").length, 1);
      for (const pair of report.pairs) {
        assert.ok(pair.relations.length > 0);
        assert.ok(report.nodes.some(node => node.id === pair.left.id));
        assert.ok(report.nodes.some(node => node.id === pair.right.id));
      }
    }
  }
});
