import { BRANCHES, BRANCH_ELEMENT, branchPairRelations, generates, controls, type Branch, type BranchRelation, type Element } from "./five-elements";
import type { LiuYaoChart } from "./liuyao";

export type MovingLineEffect = "回头生" | "回头克" | "化泄" | "化制" | "无直接五行生克";
export interface LiuYaoMovingLineAnalysis {
  position: number;
  originalBranch: Branch;
  originalElement: Element;
  changedBranch: Branch;
  changedElement: Element;
  effect: MovingLineEffect;
  branchRelations: BranchRelation[];
  notes: string[];
}
export interface LiuYaoDynamicsReport {
  movingLineCount: number;
  lines: LiuYaoMovingLineAnalysis[];
  ruleVersion: "liuyao-moving-line-dynamics-v1";
  notes: string[];
}

/**
 * Describes each moving line's transformed Na Jia relation to its own original line.
 * This is a transparent relation layer, not a complete traditional judgement.
 */
export function analyzeLiuYaoDynamics(chart: Pick<LiuYaoChart, "lines">): LiuYaoDynamicsReport {
  const positions = new Set<number>();
  for (const line of chart.lines) {
    if (!Number.isInteger(line.position) || line.position < 1 || line.position > 6) {
      throw new Error("爻位必须是 1 至 6");
    }
    if (positions.has(line.position)) throw new Error("爻位不可重复：" + line.position);
    positions.add(line.position);
    if (!(BRANCHES as readonly string[]).includes(line.branch)) throw new Error("原爻地支无效");
    if (line.element !== BRANCH_ELEMENT[line.branch as Branch]) throw new Error("原爻地支与五行不一致");
    if (line.changing) {
      if (!line.changedBranch || !line.changedElement) {
        throw new Error("动爻缺少变出纳甲资料，不能分析回头生克");
      }
      if (!(BRANCHES as readonly string[]).includes(line.changedBranch)) throw new Error("变爻地支无效");
      if (line.changedElement !== BRANCH_ELEMENT[line.changedBranch as Branch]) throw new Error("变爻地支与五行不一致");
    }
  }
  if (positions.size !== 6) throw new Error("六爻资料必须包含完整六个爻位");
  const lines = chart.lines.filter(line => line.changing).map(line => {
    if (!line.changedBranch || !line.changedElement) {
      throw new Error("动爻缺少变出纳甲资料，不能分析回头生克");
    }
    const originalBranch = line.branch as Branch;
    const changedBranch = line.changedBranch as Branch;
    const originalElement = line.element as Element;
    const changedElement = line.changedElement as Element;
    let effect: MovingLineEffect = "无直接五行生克";
    if (generates(changedElement, originalElement)) effect = "回头生";
    else if (controls(changedElement, originalElement)) effect = "回头克";
    else if (generates(originalElement, changedElement)) effect = "化泄";
    else if (controls(originalElement, changedElement)) effect = "化制";
    const branchRelations = branchPairRelations(originalBranch, changedBranch);
    const notes: string[] = [];
    if (effect !== "无直接五行生克") notes.push(effect);
    if (branchRelations.includes("六合")) notes.push("本支与变支六合");
    if (branchRelations.includes("六冲")) notes.push("本支与变支六冲");
    if (branchRelations.includes("六害")) notes.push("本支与变支六害");
    if (branchRelations.includes("六破")) notes.push("本支与变支六破");
    if (branchRelations.includes("三刑")) notes.push("本支与变支子卯相刑");
    if (branchRelations.includes("自刑")) notes.push("本支与变支同支自刑");
    if (branchRelations.length === 0 && effect === "无直接五行生克") notes.push("未见直接五行生克或已编码的地支关系");
    return { position: line.position, originalBranch, originalElement, changedBranch, changedElement, effect, branchRelations, notes };
  });
  return {
    movingLineCount: lines.length,
    lines,
    ruleVersion: "liuyao-moving-line-dynamics-v1",
    notes: ["仅比较动爻原支与变支的五行生克及已编码的地支关系。", "尚未纳入月日旺衰、动变爻之间的交互、伏神、进退神、反吟伏吟与应期，不能单独作为吉凶结论。"]
  };
}
