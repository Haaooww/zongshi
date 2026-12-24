import test from "node:test";
import assert from "node:assert/strict";
import { allHexagrams } from "./hexagrams";
import { buildLiuYaoChart } from "./liuyao";
import { analyzeFuShen } from "./liuyao-fushen";
import { elementRelation } from "./five-elements";

const bits: Record<string, string> = { "乾":"111", "兑":"110", "离":"101", "震":"100", "巽":"011", "坎":"010", "艮":"001", "坤":"000" };

test("all palace hidden lines resolve to a unique visible flying line at the same position", () => {
  let hiddenCount = 0;
  for (const hex of allHexagrams()) {
    const chart = buildLiuYaoChart(bits[hex.lower] + bits[hex.upper]);
    const report = analyzeFuShen(chart);
    assert.equal(report.entries.length, chart.hiddenLines.length);
    const positions = new Set(report.entries.map(item => item.position));
    assert.equal(positions.size, report.entries.length);
    for (const entry of report.entries) {
      hiddenCount++;
      assert.equal(entry.hidden.position, entry.flying.position);
      assert.equal(entry.relation, elementRelation(entry.flying.element, entry.hidden.element));
    }
  }
  assert.ok(hiddenCount > 0);
});

test("no hidden lines is an explicit non-error state", () => {
  const chart = buildLiuYaoChart("111111");
  const report = analyzeFuShen(chart);
  assert.equal(report.status, "NO_HIDDEN_LINES");
  assert.deepEqual(report.entries, []);
});

test("rejects duplicate or invalid hidden positions and missing flying lines", () => {
  const chart = buildLiuYaoChart("111111");
  const hidden = { position: 7, kin: "父母" as const, stem: "甲", branch: "子", element: "水" as const };
  assert.throws(() => analyzeFuShen({ lines: chart.lines, hiddenLines: [hidden] }), /1 至 6/);
  const valid = { ...hidden, position: 1 };
  assert.throws(() => analyzeFuShen({ lines: chart.lines.slice(1), hiddenLines: [valid] }), /完整六个爻位/);
  assert.throws(() => analyzeFuShen({ lines: chart.lines, hiddenLines: [valid, valid] }), /不可重复/);
});

test("rejects incomplete visible six-line chart even when no hidden lines exist",()=>{
 const chart=buildLiuYaoChart("111111");
 assert.throws(()=>analyzeFuShen({lines:chart.lines.slice(0,5),hiddenLines:[]}),/完整六个爻位/);
});

test("rejects flying or hidden branch-element mismatches",()=>{
 const chart=buildLiuYaoChart("111111");
 const badVisible=chart.lines.map((line,index)=>index===0?{...line,element:"火" as const}:line);
 assert.throws(()=>analyzeFuShen({lines:badVisible,hiddenLines:[]}),/飞神地支与五行不一致/);
 const badHidden=[{position:1,kin:"父母" as const,stem:"甲",branch:"子",element:"火" as const}];
 assert.throws(()=>analyzeFuShen({lines:chart.lines,hiddenLines:badHidden}),/伏神地支与五行不一致/);
});
