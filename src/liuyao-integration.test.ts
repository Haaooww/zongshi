import test from "node:test";
import assert from "node:assert/strict";
import { buildLiuYaoChart } from "./liuyao";
import { allHexagrams } from "./hexagrams";
import { analyzeLiuYaoDynamics } from "./liuyao-dynamics";
import { BRANCH_ELEMENT } from "./five-elements";

const TRIGRAM_BITS: Record<string, string> = {
  "乾": "111", "兑": "110", "离": "101", "震": "100",
  "巽": "011", "坎": "010", "艮": "001", "坤": "000"
};

test("all 4096 original-to-changed hexagram pairs produce complete real Na Jia dynamics", () => {
  const hexagrams = allHexagrams();
  assert.equal(hexagrams.length, 64);
  let checkedPairs = 0;
  for (const original of hexagrams) {
    const originalBits = TRIGRAM_BITS[original.lower] + TRIGRAM_BITS[original.upper];
    for (const changed of hexagrams) {
      const changedBits = TRIGRAM_BITS[changed.lower] + TRIGRAM_BITS[changed.upper];
      const chart = buildLiuYaoChart(originalBits, changedBits);
      const report = analyzeLiuYaoDynamics(chart);
      const expectedMoving = [...originalBits].filter((bit, index) => bit !== changedBits[index]).length;
      assert.equal(report.movingLineCount, expectedMoving, original.name + " → " + changed.name);
      for (const line of report.lines) {
        assert.ok(line.changedBranch);
        assert.equal(line.originalElement, BRANCH_ELEMENT[line.originalBranch]);
        assert.equal(line.changedElement, BRANCH_ELEMENT[line.changedBranch]);
      }
      checkedPairs++;
    }
  }
  assert.equal(checkedPairs, 4096);
});

test("dynamics rejects inconsistent original and transformed Na Jia data", () => {
  const chart = buildLiuYaoChart("111111", "011111");
  const corrupted = {
    lines: chart.lines.map((line, index) => index === 0 ? { ...line, changedElement: "火" as const } : line)
  };
  assert.throws(() => analyzeLiuYaoDynamics(corrupted), /变爻地支与五行不一致/);
  const corruptedOriginal = {
    lines: chart.lines.map((line, index) => index === 0 ? { ...line, element: "火" as const } : line)
  };
  assert.throws(() => analyzeLiuYaoDynamics(corruptedOriginal), /原爻地支与五行不一致/);
});
