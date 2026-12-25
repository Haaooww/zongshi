import test from "node:test";
import assert from "node:assert/strict";
import { resolveLiuYaoGuaShen } from "./liuyao-gua-shen";
import type { LiuYaoChart } from "./liuyao";

function chart(shiPosition: number, yang: boolean, branches: string[]): LiuYaoChart {
  return {
    hexagram: { number: 1, name: "测试卦", upper: "乾", lower: "乾", bits: "111111" } as any,
    palace: "乾",
    palaceElement: "金",
    palaceSequence: 1,
    shiPosition,
    yingPosition: ((shiPosition + 2) % 6) + 1,
    voidBranches: ["", ""],
    hiddenLines: [],
    lines: branches.map((branch, index) => ({
      position: index + 1, stem: "甲", branch, element: "水", kin: "父母",
      shi: index + 1 === shiPosition, ying: false, changing: false,
      yang: index + 1 === shiPosition ? yang : true
    }))
  } as LiuYaoChart;
}

test("counts yang-held世 from 子 at the first line", () => {
    const report = resolveLiuYaoGuaShen(chart(6, true, ["子", "丑", "寅", "卯", "辰", "巳"]));
    assert.equal(report.branch, "巳");
    assert.equal(report.status, "已自动推算");
    assert.match(report.judgement, /宗师.*判断/);
});

test("counts yin-held世 from 午 at the first line", () => {
    const report = resolveLiuYaoGuaShen(chart(3, false, ["午", "未", "申", "酉", "戌", "亥"]));
    assert.equal(report.branch, "申");
    assert.match(report.judgement, /辅助线索/);
});

test("does not equate an absent gua-shen branch with an automatic bad verdict", () => {
    const report = resolveLiuYaoGuaShen(chart(2, true, ["子", "寅", "辰", "巳", "午", "未"]));
    assert.equal(report.branch, "丑");
    assert.equal(report.position, undefined);
    assert.match(report.explanation.join(" "), /不可单凭/);
});

test("missing original yin-yang metadata never guesses gua shen", () => {
  const base = chart(2, true, ["子", "丑", "寅", "卯", "辰", "巳"]);
  base.lines[1].yang = undefined;
  const report = resolveLiuYaoGuaShen(base);
  assert.equal(report.status, "待排");
  assert.match(report.judgement, /不会猜测/);
});

test("calculates classical shi shen separately from monthly gua shen", () => {
  const report = resolveLiuYaoGuaShen(chart(6, true, ["巳", "丑", "寅", "卯", "辰", "子"]));
  assert.equal(report.shiShenPosition, 1);
  assert.equal(report.shiShenBranch, "子");
  assert.match(report.judgement, /月卦身看所问事体/);
});
