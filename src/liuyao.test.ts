import test from "node:test";
import assert from "node:assert/strict";
import { buildLiuYaoChart, sixKin } from "./liuyao";
import { allHexagrams } from "./hexagrams";

test("Qian palace pure hexagram receives standard Na Jia, six kin and Shi/Ying", () => {
  const chart = buildLiuYaoChart("111111");
  assert.equal(chart.palace, "乾");
  assert.equal(chart.palaceElement, "金");
  assert.equal(chart.palaceSequence, 1);
  assert.equal(chart.shiPosition, 6);
  assert.equal(chart.yingPosition, 3);
  assert.deepEqual(chart.lines.map(x => x.stem + x.branch), ["甲子","甲寅","甲辰","壬午","壬申","壬戌"]);
  assert.deepEqual(chart.lines.map(x => x.kin), ["子孙","妻财","父母","官鬼","兄弟","父母"]);
  assert.equal(chart.lines[5].shi, true);
  assert.equal(chart.lines[2].ying, true);
});

test("Tong Ren uses Li inner and Qian outer Na Jia and belongs to Li palace Guihun", () => {
  const chart = buildLiuYaoChart("101111");
  assert.equal(chart.hexagram.name, "天火同人");
  assert.equal(chart.palace, "离");
  assert.equal(chart.palaceSequence, 8);
  assert.equal(chart.shiPosition, 3);
  assert.equal(chart.yingPosition, 6);
  assert.deepEqual(chart.lines.map(x => x.stem + x.branch), ["己卯","己丑","己亥","壬午","壬申","壬戌"]);
});

test("six kin follows palace-element generation and control", () => {
  assert.equal(sixKin("金","金"), "兄弟");
  assert.equal(sixKin("金","水"), "子孙");
  assert.equal(sixKin("金","土"), "父母");
  assert.equal(sixKin("金","木"), "妻财");
  assert.equal(sixKin("金","火"), "官鬼");
});

test("all 64 King Wen hexagrams can be assigned to exactly one palace", () => {
  const bitsByTrigram: Record<string,string> = { "乾":"111", "兑":"110", "离":"101", "震":"100", "巽":"011", "坎":"010", "艮":"001", "坤":"000" };
  const all = allHexagrams();
  assert.equal(all.length, 64);
  const palaceCounts = new Map<string, number>();
  const sequenceKeys = new Set<string>();
  const names = new Set<string>();
  for (const item of all) {
    const bits = bitsByTrigram[item.lower] + bitsByTrigram[item.upper];
    const chart = buildLiuYaoChart(bits);
    assert.ok(chart.palace);
    names.add(item.name);
    const key = chart.palace + ":" + chart.palaceSequence;
    sequenceKeys.add(key);
    palaceCounts.set(chart.palace, (palaceCounts.get(chart.palace) ?? 0) + 1);
  }
  assert.equal(names.size, 64, "King Wen names must be unique");
  assert.equal(sequenceKeys.size, 64, "each hexagram must occupy one unique palace sequence slot");
  assert.equal(palaceCounts.size, 8, "all eight palaces must be represented");
  for (const count of palaceCounts.values()) assert.equal(count, 8, "each palace must contain eight hexagrams");
});

test("moving lines include transformed Na Jia and keep original palace for six kin", () => {
  const chart = buildLiuYaoChart("111111", "011111");
  assert.equal(chart.lines[0].changing, true);
  assert.equal(chart.lines[0].branch, "子");
  assert.equal(chart.lines[0].changedStem, "辛");
  assert.equal(chart.lines[0].changedBranch, "丑");
  assert.equal(chart.lines[0].changedKin, "父母");
  assert.equal(chart.lines[1].changing, false);
});


test("rejects contradictory day stem and sexagenary cycle inputs",()=>{
  assert.throws(()=>buildLiuYaoChart("111111","111111","乙",0),/不一致/);
  const chart=buildLiuYaoChart("111111","111111","甲",0);
  assert.deepEqual(chart.lines.map(line=>line.sixGod),["青龙","朱雀","勾陈","螣蛇","白虎","玄武"]);
});


test("six spirits start correctly for all ten day stems", () => {
  const starts: Record<string, string> = {
    "甲": "青龙", "乙": "青龙", "丙": "朱雀", "丁": "朱雀",
    "戊": "勾陈", "己": "螣蛇", "庚": "白虎", "辛": "白虎",
    "壬": "玄武", "癸": "玄武"
  };
  const cycle = ["青龙", "朱雀", "勾陈", "螣蛇", "白虎", "玄武"];
  for (const [stem, first] of Object.entries(starts)) {
    const chart = buildLiuYaoChart("111111", "111111", stem);
    const offset = cycle.indexOf(first);
    assert.deepEqual(chart.lines.map(line => line.sixGod), Array.from({ length: 6 }, (_, i) => cycle[(offset + i) % 6]), stem);
  }
});

test("旬空 matches the six standard ten-day xun across all sixty day indices", () => {
  const expected: [string, string][] = [
    ["戌", "亥"], ["申", "酉"], ["午", "未"],
    ["辰", "巳"], ["寅", "卯"], ["子", "丑"]
  ];
  for (let index = 0; index < 60; index++) {
    const chart = buildLiuYaoChart("111111", "111111", undefined, index);
    const xun = Math.floor(index / 10);
    assert.deepEqual(chart.voidBranches, expected[xun], "cycle index " + index);
    for (const line of chart.lines) {
      assert.equal(line.void, chart.voidBranches.includes(line.branch), "cycle index " + index + " / " + line.branch);
    }
  }
});
