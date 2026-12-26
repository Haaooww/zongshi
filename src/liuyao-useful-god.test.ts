import test from "node:test";
import assert from "node:assert/strict";
import { analyzeUsefulGod } from "./liuyao-useful-god";
import type { LiuYaoChart } from "./liuyao";

const chart = {
  lines: [
    { position:1, stem:"甲", branch:"寅", element:"木", kin:"父母", shi:false, ying:false, changing:false },
    { position:2, stem:"丙", branch:"午", element:"火", kin:"兄弟", shi:false, ying:false, changing:true },
    { position:3, stem:"戊", branch:"辰", element:"土", kin:"妻财", shi:true, ying:false, changing:false },
    { position:4, stem:"庚", branch:"申", element:"金", kin:"官鬼", shi:false, ying:true, changing:false },
    { position:5, stem:"壬", branch:"子", element:"水", kin:"子孙", shi:false, ying:false, changing:false },
    { position:6, stem:"甲", branch:"卯", element:"木", kin:"父母", shi:false, ying:false, changing:false }
  ],
  hiddenLines: [{ position:3, kin:"父母", stem:"甲", branch:"寅", element:"木" }]
} as unknown as LiuYaoChart;

test("useful god relationship chain resolves from selected six kin", () => {
  const report = analyzeUsefulGod(chart, "妻财");
  assert.equal(report.status, "READY");
  assert.equal(report.usefulElement, "土");
  assert.equal(report.originalElement, "火");
  assert.equal(report.tabooElement, "木");
  assert.equal(report.enemyElement, "水");
  assert.equal(report.entries.find(x => x.position===3 && x.source==="明爻")?.role, "用神");
  assert.equal(report.entries.find(x => x.position===2)?.role, "原神");
  assert.equal(report.entries.find(x => x.position===1)?.role, "忌神");
  assert.equal(report.entries.find(x => x.position===5)?.role, "仇神");
  assert.equal(report.entries.find(x => x.source==="伏神")?.role, "忌神");
});

test("missing useful god is explicit instead of silently guessing", () => {
  const report = analyzeUsefulGod({ lines: chart.lines.filter(line => line.position === 1), hiddenLines: [] }, "父母");
  assert.equal(report.status, "READY");
  const missing = analyzeUsefulGod({ lines: [], hiddenLines: [] }, "父母");
  assert.equal(missing.status, "MISSING_USEFUL_GOD");
  assert.equal(missing.usefulElement, null);
});

test("multiple visible or hidden candidates are not silently reduced to the first line", () => {
  const duplicate = {
    ...chart,
    lines: chart.lines.map(line => line.position === 6 ? { ...line, kin:"妻财" } : line)
  } as unknown as LiuYaoChart;
  const report = analyzeUsefulGod(duplicate, "妻财");
  assert.equal(report.status, "MULTIPLE_USEFUL_GOD");
  assert.equal(report.usefulElement, null);
  assert.deepEqual(report.usefulCandidates.map(x=>x.position), [3,6]);
  assert.equal(report.entries.filter(x=>x.role==="用神候选").length, 2);
});

test("manual selection resolves a multiple useful god and leaves other candidates unselected", () => {
  const duplicate = {
    ...chart,
    lines: chart.lines.map(line => line.position === 6 ? { ...line, kin: "妻财" } : line)
  } as unknown as LiuYaoChart;
  const report = analyzeUsefulGod(duplicate, "妻财", { source: "明爻", position: 6 });
  assert.equal(report.status, "READY");
  assert.deepEqual(report.selectedCandidate, { source: "明爻", position: 6 });
  assert.equal(report.entries.find(entry => entry.position === 6 && entry.source === "明爻")?.role, "用神");
  assert.equal(report.entries.find(entry => entry.position === 3 && entry.source === "明爻")?.role, "用神候选");
});

test("invalid manual candidate selection is rejected without falling back to the first candidate", () => {
  const duplicate = {
    ...chart,
    lines: chart.lines.map(line => line.position === 6 ? { ...line, kin: "妻财" } : line)
  } as unknown as LiuYaoChart;
  const report = analyzeUsefulGod(duplicate, "妻财", { source: "伏神", position: 6 });
  assert.equal(report.status, "INVALID_USEFUL_GOD_SELECTION");
  assert.equal(report.usefulElement, null);
});

test("manual selection can explicitly choose a hidden-line useful god", () => {
  const report = analyzeUsefulGod(chart, "父母", { source: "伏神", position: 3 });
  assert.equal(report.status, "READY");
  assert.deepEqual(report.selectedCandidate, { source: "伏神", position: 3 });
  assert.equal(report.entries.find(entry => entry.source === "伏神" && entry.position === 3)?.role, "用神");
  assert.equal(report.entries.filter(entry => entry.kin === "父母" && entry.role === "用神候选").length, 2);
});
