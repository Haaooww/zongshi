import { analyzeFuShen, type FuShenRelation } from "./liuyao-fushen";
import { analyzeLiuYaoStrength, type SeasonalStrength } from "./liuyao-strength";
import type { LiuYaoChart, FuShenLine } from "./liuyao";
import type { Branch, BranchRelation, Element, ElementRelation } from "./five-elements";

export interface FuShenSideStrength {
  branch: Branch;
  element: Element;
  seasonalStrength: SeasonalStrength;
  monthElementRelation: ElementRelation;
  dayElementRelation: ElementRelation;
  monthBranchRelations: BranchRelation[];
  dayBranchRelations: BranchRelation[];
}
export interface FuShenStrengthEntry {
  position: number;
  kin: FuShenLine["kin"];
  hidden: FuShenSideStrength;
  flying: FuShenSideStrength & { changing: boolean };
  relation: FuShenRelation;
  relationMeaning: string;
}
export interface FuShenStrengthReport {
  status: "READY" | "NO_HIDDEN_LINES";
  ruleVersion: "liuyao-fushen-strength-v1";
  strengthRuleVersion: "liuyao-month-day-strength-v5";
  entries: FuShenStrengthEntry[];
  notes: string[];
}

/**
 * Evaluates hidden and flying lines independently against month/day influences.
 * It intentionally does not collapse these factors into a judgement about
 * whether the hidden line can emerge or whether the hexagram is auspicious.
 */
export function analyzeFuShenStrength(
  chart: Pick<LiuYaoChart, "lines" | "hiddenLines">,
  monthBranch: string,
  dayBranch: string
): FuShenStrengthReport {
  const relationReport = analyzeFuShen(chart);
  const hiddenReport = analyzeLiuYaoStrength(
    chart.hiddenLines.map(line => ({ position: line.position, branch: line.branch as Branch, element: line.element as Element })),
    monthBranch,
    dayBranch
  );
  const flyingReport = analyzeLiuYaoStrength(
    chart.lines.map(line => ({ position: line.position, branch: line.branch as Branch, element: line.element as Element })),
    monthBranch,
    dayBranch
  );
  const hiddenByPosition = new Map(hiddenReport.lines.map(line => [line.position, line]));
  const flyingByPosition = new Map(flyingReport.lines.map(line => [line.position, line]));
  const side = (line: typeof hiddenReport.lines[number]): FuShenSideStrength => ({
    branch: line.branch,
    element: line.element,
    seasonalStrength: line.seasonalStrength,
    monthElementRelation: line.monthElementRelation,
    dayElementRelation: line.dayElementRelation,
    monthBranchRelations: line.monthBranchRelations,
    dayBranchRelations: line.dayBranchRelations
  });
  const entries = relationReport.entries.map(entry => {
    const hiddenStrength = hiddenByPosition.get(entry.position);
    const flyingStrength = flyingByPosition.get(entry.position);
    if (!hiddenStrength || !flyingStrength) throw new Error("伏神或飞神旺衰资料缺失：" + entry.position);
    return {
      position: entry.position,
      kin: entry.hidden.kin,
      hidden: side(hiddenStrength),
      flying: { ...side(flyingStrength), changing: entry.flying.changing },
      relation: entry.relation,
      relationMeaning: entry.relationMeaning
    };
  });
  return {
    status: relationReport.status,
    ruleVersion: "liuyao-fushen-strength-v1",
    strengthRuleVersion: hiddenReport.ruleVersion,
    entries,
    notes: [
      "伏神与飞神分别计算月令旺相休囚死、月日五行作用及月日地支关系，不把两者合并成单一强弱分数。",
      "季节五行沿用 " + hiddenReport.ruleVersion + " 的地支分季约定；辰戌丑未按土，交节临界时刻不在本模块推算。",
      "本报告不判断伏神是否可出、飞神是否压伏、伏神得用与否，也不直接断吉凶。"
    ]
  };
}
