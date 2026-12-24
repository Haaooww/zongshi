import type { LiuYaoChart } from "./liuyao";
import type { Branch } from "./five-elements";

export type LiuYaoPalaceStage = "本宫" | "一世" | "二世" | "三世" | "四世" | "五世" | "游魂" | "归魂";
export interface LiuYaoBranchPairEvidence {
  relation: "六合" | "六冲";
  firstPosition: number;
  secondPosition: number;
  firstBranch: Branch;
  secondBranch: Branch;
}
export interface LiuYaoHexagramStructureReport {
  version: "liuyao-hexagram-structure-v1";
  palace: string;
  palaceElement: string;
  palaceSequence: number;
  palaceStage: LiuYaoPalaceStage;
  shiPosition: number;
  yingPosition: number;
  wanderingSoul: boolean;
  returningSoul: boolean;
  lineBranchPairs: LiuYaoBranchPairEvidence[];
  completeSixCombinationPattern: boolean;
  completeSixClashPattern: boolean;
  notes: string[];
}

const STAGES: LiuYaoPalaceStage[] = ["本宫","一世","二世","三世","四世","五世","游魂","归魂"];
const SIX_COMBINATIONS: Array<[string,string]> = [
  ["子","丑"],["寅","亥"],["卯","戌"],["辰","酉"],["巳","申"],["午","未"]
];
const SIX_CLASHES: Array<[string,string]> = [
  ["子","午"],["丑","未"],["寅","申"],["卯","酉"],["辰","戌"],["巳","亥"]
];

/**
 * Reports Jing-Fang palace stage from the already resolved chart metadata.
 * Branch-pair checks are evidence only: they do not assert that a whole-hexagram
 * 六合/六冲 judgement is established by every lineage's convention.
 */
export function analyzeLiuYaoHexagramStructure(chart: LiuYaoChart): LiuYaoHexagramStructureReport {
  const branches = chart.lines.map(line => line.branch);
  const pairs: LiuYaoBranchPairEvidence[] = [];
  const scan = (table: Array<[string,string]>, relation: "六合" | "六冲") => {
    for (let i = 0; i < chart.lines.length; i++) {
      for (let j = i + 1; j < chart.lines.length; j++) {
        const a = branches[i], b = branches[j];
        if (table.some(([x,y]) => (a === x && b === y) || (a === y && b === x))) {
          pairs.push({
            relation,
            firstPosition: chart.lines[i].position,
            secondPosition: chart.lines[j].position,
            firstBranch: a as Branch,
            secondBranch: b as Branch
          });
        }
      }
    }
  };
  scan(SIX_COMBINATIONS, "六合");
  scan(SIX_CLASHES, "六冲");
  const palaceStage = STAGES[chart.palaceSequence - 1];
  return {
    version: "liuyao-hexagram-structure-v1",
    palace: chart.palace,
    palaceElement: chart.palaceElement,
    palaceSequence: chart.palaceSequence,
    palaceStage,
    shiPosition: chart.shiPosition,
    yingPosition: chart.yingPosition,
    wanderingSoul: chart.palaceSequence === 7,
    returningSoul: chart.palaceSequence === 8,
    lineBranchPairs: pairs,
    completeSixCombinationPattern: SIX_COMBINATIONS.every(([a,b]) =>
      branches.some(x => x === a) && branches.some(x => x === b)),
    completeSixClashPattern: SIX_CLASHES.every(([a,b]) =>
      branches.some(x => x === a) && branches.some(x => x === b)),
    notes: [
      "游魂、归魂按京房八宫宫序识别；宫序必须由可靠的六十四卦归宫资料提供。",
      "逐对六合、六冲仅表示本卦六爻纳支中出现对应地支组合，不等同于整卦六合/六冲定性。",
      "完整组合标记只表示六组配对地支均在盘中出现；不自动裁定合起、合绊、冲散或应事。",
      "本模块不推断卦身；卦身算法存在流派口径差异，应在明确采用的规则配置下另行计算。"
    ]
  };
}
