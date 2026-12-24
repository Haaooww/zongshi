import test from "node:test";
import assert from "node:assert/strict";
import { allHexagrams } from "./hexagrams";
import { buildLiuYaoChart, sixKin } from "./liuyao";
import { BRANCH_ELEMENT, type Branch } from "./five-elements";

const TRIGRAM_BITS: Record<string, string> = {
  "乾": "111", "兑": "110", "离": "101", "震": "100",
  "巽": "011", "坎": "010", "艮": "001", "坤": "000"
};
const HEXAGRAM_BITS = allHexagrams().map(hex => TRIGRAM_BITS[hex.lower] + TRIGRAM_BITS[hex.upper]);

test("all 64 base charts preserve six-line, palace, kin and Shi/Ying invariants", () => {
  assert.equal(HEXAGRAM_BITS.length, 64);
  for (const bits of HEXAGRAM_BITS) {
    const chart = buildLiuYaoChart(bits);
    assert.equal(chart.lines.length, 6, bits);
    assert.equal(chart.lines.filter(line => line.shi).length, 1, bits + " must have one Shi");
    assert.equal(chart.lines.filter(line => line.ying).length, 1, bits + " must have one Ying");
    assert.equal(chart.shiPosition, chart.lines.find(line => line.shi)?.position, bits);
    assert.equal(chart.yingPosition, chart.lines.find(line => line.ying)?.position, bits);
    for (let index = 0; index < 6; index++) {
      const line = chart.lines[index];
      assert.equal(line.position, index + 1, bits + " line order");
      assert.equal(line.element, BRANCH_ELEMENT[line.branch as Branch], bits + " branch element");
      assert.equal(line.kin, sixKin(chart.palaceElement, line.element), bits + " six kin");
      assert.equal(line.changing, false, bits + " unchanged chart");
      assert.equal(line.changedBranch, undefined, bits + " unchanged line must not carry changed branch");
    }
  }
});

test("all 4096 original/changed chart pairs keep every transformed Na Jia field aligned", () => {
  let checkedPairs = 0;
  for (const originalBits of HEXAGRAM_BITS) {
    for (const changedBits of HEXAGRAM_BITS) {
      const original = buildLiuYaoChart(originalBits, changedBits);
      const changed = buildLiuYaoChart(changedBits);
      assert.equal(original.lines.length, 6, originalBits + " -> " + changedBits);
      for (let index = 0; index < 6; index++) {
        const line = original.lines[index];
        const target = changed.lines[index];
        const expectedMoving = originalBits[index] !== changedBits[index];
        assert.equal(line.changing, expectedMoving, originalBits + " -> " + changedBits + " line " + (index + 1));
        if (expectedMoving) {
          assert.equal(line.changedStem, target.stem, "changed stem");
          assert.equal(line.changedBranch, target.branch, "changed branch");
          assert.equal(line.changedElement, target.element, "changed element");
          assert.equal(line.changedKin, sixKin(original.palaceElement, target.element), "changed kin must retain original palace");
        } else {
          assert.equal(line.changedStem, undefined, "static stem omitted");
          assert.equal(line.changedBranch, undefined, "static branch omitted");
          assert.equal(line.changedElement, undefined, "static element omitted");
          assert.equal(line.changedKin, undefined, "static kin omitted");
        }
      }
      checkedPairs++;
    }
  }
  assert.equal(checkedPairs, 4096);
});
