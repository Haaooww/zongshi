import { calculateBaziFourPillars, type BaziInput, type BaziChart } from "./bazi-four-pillars";
import { analysePillar } from "./bazi-foundation";
import { branchPairRelations, branchGroupRelations, type Branch, type BranchRelation, type Stem } from "./five-elements";
import { twelveGrowthStage, type TwelveGrowthStage } from "./bazi-twelve-growth";
import { stemPairRelation, type StemPairRelation } from "./bazi-stem-relations";
import { calculateBaZiLuckCycles, type BaZiLuckCycleReport, type BaZiLuckCycleInput } from "./bazi-luck-cycles";
import { auditBaziStrengthEvidence, type BaziStrengthAuditReport } from "./bazi-strength-audit";

export type BaziPillarKey = "year" | "month" | "day" | "hour";
export interface BaziPillarAnalysis {
  key: BaziPillarKey;
  label: string;
  stem: string;
  branch: Branch;
  ganzhi: string;
  stemTenGod: string;
  hiddenStems: Array<{ stem: string; role: string; element: string; tenGod: string }>;
  twelveGrowthStage: TwelveGrowthStage;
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
  stemPairs: StemPairRelation[];
  strengthEvidence: BaziStrengthAuditReport;
  luckCycles?: BaZiLuckCycleReport;
  warnings: string[];
  judgementBoundary: string[];
}

/**
 * Adds ten-god/hidden-stem and four-branch relationship layers to a verified
 * four-pillar chart. It does not calculate strength, useful gods, luck cycles,
 * or make a destiny judgement.
 */
export function analyzeBazi(input: BaziInput, luckCycleOptions?: Omit<BaZiLuckCycleInput, "monthPillar" | "yearStem">): BaziAnalysisReport {
  const chart = calculateBaziFourPillars(input);
  const strengthEvidence = auditBaziStrengthEvidence(chart);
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
      hiddenStems: analysis.earthlyBranch.hiddenStems,
      twelveGrowthStage: twelveGrowthStage(chart.day.stem, pillar.branch)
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
  const stemPairs: StemPairRelation[] = [];
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      const relation = stemPairRelation(chart[keys[i]].stem as Stem, chart[keys[j]].stem as Stem);
      if (relation) stemPairs.push(relation);
    }
  }
  const luckCycles = luckCycleOptions ? calculateBaZiLuckCycles({
    ...luckCycleOptions,
    monthPillar: { stem: chart.month.stem, branch: chart.month.branch },
    yearStem: chart.year.stem
  }) : undefined;
  return {
    engineId: "zongshi-bazi-foundation",
    engineVersion: "0.1.0",
    ruleVersion: "bazi-four-pillar-relations-v1",
    chart,
    dayMaster: chart.day.stem,
    pillars,
    branchPairs,
    branchGroups,
    stemPairs,
    strengthEvidence,
    ...(luckCycles ? { luckCycles } : {}),
    warnings: [
      "节气时刻可由离线太阳视黄经近似算法生成，也可由调用方提供；近似时刻、时区或出生时间错误会影响年柱与月柱。",
      "本基础层计算四柱、藏干、十神、地支关系、十二长生、天干五合关系标记及日主扶抑证据；完整格局、调候、喜用与岁运综合请调用宗师综合引擎，且仍须经权威历表与黄金盘例验证。"
    ],
    judgementBoundary: [
      "地支关系与天干五合标签不等于合化成功、冲散或吉凶；必须检查月令、透干、根气、位置和流派条件。",
      "本报告不提供命运结论、事件概率或专业决策建议。"
    ]
  };
}
