import { describe, expect, it } from "vitest";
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

describe("classical monthly gua shen", () => {
  it("counts yang-held世 from 子 at the first line", () => {
    const report = resolveLiuYaoGuaShen(chart(6, true, ["子", "丑", "寅", "卯", "辰", "巳"]));
    expect(report.branch).toBe("巳");
    expect(report.status).toBe("已自动推算");
  });
  it("counts yin-held世 from 午 at the first line", () => {
    const report = resolveLiuYaoGuaShen(chart(3, false, ["午", "未", "申", "酉", "戌", "亥"]));
    expect(report.branch).toBe("申");
  });
  it("does not equate an absent gua-shen branch with an automatic bad verdict", () => {
    const report = resolveLiuYaoGuaShen(chart(2, true, ["子", "丑", "辰", "巳", "午", "未"]));
    expect(report.branch).toBe("丑");
    expect(report.position).toBe(2);
    expect(report.explanation.join(" ")).toContain("不可单凭");
  });
});
