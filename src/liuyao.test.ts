import test from "node:test";
import assert from "node:assert/strict";
import { buildLiuYaoChart, sixKin } from "./liuyao";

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
  const all = ["111111","000000","100010","010001","010111","111010","000010","010000","011111","111110","000111","111000","101111","111101","000001","100000","110100","001011","000110","011000","101100","001101","001000","000100","111100","001111","001100","110011","010010","101101","110001","100011","111001","100111","101000","000101","011101","101110","010001","100010","001110","011100","110111","111011","110000","000011","110010","010011","110101","101011","100100","001001","011001","100110","100101","101001","011011","110110","011010","010110","011110","100001","010101","101010"];
  assert.equal(all.length, 64);
  for (const bits of all) assert.ok(buildLiuYaoChart(bits).palace);
});
