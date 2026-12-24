import { test } from "node:test";
import assert from "node:assert/strict";
import { buildLiuYaoChart } from "./liuyao";
import { analyzeLiuYaoEnvironment } from "./liuyao-environment";

test("environment audit reports month clash, void and tomb candidates separately", () => {
  const chart = buildLiuYaoChart("111111", "111111");
  const lines = chart.lines.map(line => ({ ...line, void: line.position === 1 }));
  const report = analyzeLiuYaoEnvironment({ lines }, "午", "子");
  assert.equal(report.lines.length, 6);
  assert.ok(report.lines.some(line => line.flags.includes("月破")));
  assert.ok(report.lines.some(line => line.flags.includes("旬空")));
  assert.ok(report.lines.every(line => line.tombBranches.length === 1));
});

test("rejects incomplete and inconsistent chart data", () => {
  const chart = buildLiuYaoChart("111111", "111111");
  assert.throws(() => analyzeLiuYaoEnvironment({ lines: chart.lines.slice(0, 5) }, "子", "丑"), /完整六个/);
  const invalid = chart.lines.map((line, i) => i ? line : { ...line, element: "火" as const });
  assert.throws(() => analyzeLiuYaoEnvironment({ lines: invalid }, "子", "丑"), /五行不一致/);
});
