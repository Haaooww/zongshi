import { calculateBaziFourPillars, type BaziInput, type BaziChart } from "./bazi-four-pillars";
import { analysePillar } from "./bazi-foundation";
import { branchPairRelations, branchGroupRelations, type Branch, type BranchRelation } from "./five-elements";

export type BaziPillarKey = "year" | "month" | "day" | "hour";
export interface BaziPillarAnalysis {
  key: BaziPillarKey;
  label: string;
  stem: string;
  branch: Branch;
  ganzhi: string;
  stemTenGod: string;
  hiddenStems: Array<{ stem: string; role: string; element: string; tenGod: string }>;
}
export interface BaziBranchPairAnalysis {
  left: { key: BaziPillarKey; label: string; branch: Branch };
  right: { key: BaziPillarKey; label: string; branch: Branch };
  relations: BranchRelation[];
}
export interface BaziAnalysisReport {
  engineId: "zongshi-bazi-foundation";
  engineVersion: "0.1.0";
  ruleVersion: "bazi-four-pillar-relations-v1";
  chart: BaziChart;
  dayMaster: string;
  pillars: BaziPillarAnalysis[];
  branchPairs: BaziBranchPairAnalysis[];
  branchGroups: ReturnType<typeof branchGroupRelations>;
  warnings: string[];
  judgementBoundary: string[];
}

/**
 * Adds ten-god/hidden-stem and four-branch relationship layers to a verified
 * four-pillar chart. It does not calculate strength, useful gods, luck cycles,
 * or make a destiny judgement.
 */
export function analyzeBazi(input: BaziInput): BaziAnalysisReport {
  const chart = calculateBaziFourPillars(input);
  const keys: BaziPillarKey[] = ["year", "month", "day", "hour"];
  const labels: Record<BaziPillarKey, string> = { year: "年柱", month: "月柱", day: "日柱", hour: "时柱" };
  const pillars = keys.map(key => {
    const pillar = chart[key];
    const analysis = analysePillar(chart.day.stem, pillar.stem, pillar.branch);
    return {
      key,
      label: labels[key],
      stem: pillar.stem,
      branch: pillar.branch,
      ganzhi: pillar.ganzhi,
      stemTenGod: analysis.heavenlyStem.tenGod,
      hiddenStems: analysis.earthlyBranch.hiddenStems
    };
  });
  const branchNodes = keys.map(key => ({
    key,
    label: labels[key],
    branch: chart[key].branch
  }));
  const branchPairs: BaziBranchPairAnalysis[] = [];
  for (let i = 0; i < branchNodes.length; i++) {
    for (let j = i + 1; j < branchNodes.length; j++) {
      const relations = branchPairRelations(branchNodes[i].branch, branchNodes[j].branch);
      if (relations.length) branchPairs.push({ left: branchNodes[i], right: branchNodes[j], relations });
    }
  }
  const branchGroups = branchGroupRelations(branchNodes.map(node => node.branch));
  return {
    engineId: "zongshi-bazi-foundation",
    engineVersion: "0.1.0",
    ruleVersion: "bazi-four-pillar-relations-v1",
    chart,
    dayMaster: chart.day.stem,
    pillars,
    branchPairs,
    branchGroups,
    warnings: [
      "节气交节时刻由调用方提供；若来源或时区错误，四柱月柱与年柱可能随之错误。",
      "当前只计算四柱、藏干、十神及地支关系；尚未计算大运、流年、格局、旺衰、调候或用神。"
    ],
    judgementBoundary: [
      "地支关系标签不等于合化成功、冲散或吉凶；必须检查月令、透干、根气、位置和流派条件。",
      "本报告不提供命运结论、事件概率或专业决策建议。"
    ]
  };
}
