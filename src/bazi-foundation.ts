import { STEM_ELEMENT, STEM_POLARITY, BRANCH_ELEMENT, type Stem, type Branch, type Element } from "./five-elements";

export type HiddenStemRole = "本气" | "中气" | "余气";
export interface HiddenStem { stem: Stem; role: HiddenStemRole; element: Element; }
export type TenGod =
  | "比肩" | "劫财" | "食神" | "伤官" | "偏财"
  | "正财" | "七杀" | "正官" | "偏印" | "正印";

/**
 * Commonly used traditional hidden-stem table.
 * Role labels describe the conventional principal/intermediate/residual ordering,
 * not quantitative strength percentages.
 */
export const HIDDEN_STEMS: Readonly<Record<Branch, readonly HiddenStem[]>> = {
  子:[{stem:"癸",role:"本气",element:"水"}],
  丑:[{stem:"己",role:"本气",element:"土"},{stem:"癸",role:"中气",element:"水"},{stem:"辛",role:"余气",element:"金"}],
  寅:[{stem:"甲",role:"本气",element:"木"},{stem:"丙",role:"中气",element:"火"},{stem:"戊",role:"余气",element:"土"}],
  卯:[{stem:"乙",role:"本气",element:"木"}],
  辰:[{stem:"戊",role:"本气",element:"土"},{stem:"乙",role:"中气",element:"木"},{stem:"癸",role:"余气",element:"水"}],
  巳:[{stem:"丙",role:"本气",element:"火"},{stem:"戊",role:"中气",element:"土"},{stem:"庚",role:"余气",element:"金"}],
  午:[{stem:"丁",role:"本气",element:"火"},{stem:"己",role:"中气",element:"土"}],
  未:[{stem:"己",role:"本气",element:"土"},{stem:"丁",role:"中气",element:"火"},{stem:"乙",role:"余气",element:"木"}],
  申:[{stem:"庚",role:"本气",element:"金"},{stem:"壬",role:"中气",element:"水"},{stem:"戊",role:"余气",element:"土"}],
  酉:[{stem:"辛",role:"本气",element:"金"}],
  戌:[{stem:"戊",role:"本气",element:"土"},{stem:"辛",role:"中气",element:"金"},{stem:"丁",role:"余气",element:"火"}],
  亥:[{stem:"壬",role:"本气",element:"水"},{stem:"甲",role:"中气",element:"木"}]
};

const GENERATES: Readonly<Record<Element,Element>> = {木:"火",火:"土",土:"金",金:"水",水:"木"};
const CONTROLS: Readonly<Record<Element,Element>> = {木:"土",土:"水",水:"火",火:"金",金:"木"};

/** Ten Gods are calculated from the Day Master (day stem) toward the compared stem. */
export function tenGod(dayMaster: Stem, other: Stem): TenGod {
  const dm = STEM_ELEMENT[dayMaster], target = STEM_ELEMENT[other];
  const samePolarity = STEM_POLARITY[dayMaster] === STEM_POLARITY[other];
  if (dm === target) return samePolarity ? "比肩" : "劫财";
  if (GENERATES[dm] === target) return samePolarity ? "食神" : "伤官";
  if (CONTROLS[dm] === target) return samePolarity ? "偏财" : "正财";
  if (CONTROLS[target] === dm) return samePolarity ? "七杀" : "正官";
  return samePolarity ? "偏印" : "正印";
}

export interface PillarStemAnalysis {
  stem: Stem;
  tenGod: TenGod;
}
export interface PillarBranchAnalysis {
  branch: Branch;
  element: Element;
  hiddenStems: (HiddenStem & { tenGod: TenGod })[];
}
export function analysePillar(dayMaster: Stem, stem: Stem, branch: Branch): {
  heavenlyStem: PillarStemAnalysis;
  earthlyBranch: PillarBranchAnalysis;
} {
  return {
    heavenlyStem: { stem, tenGod: tenGod(dayMaster, stem) },
    earthlyBranch: {
      branch,
      element: BRANCH_ELEMENT[branch],
      hiddenStems: HIDDEN_STEMS[branch].map(item => ({...item, tenGod: tenGod(dayMaster,item.stem)}))
    }
  };
}
export const BAZI_FOUNDATION_RULE_VERSION = "bazi-hidden-stems-ten-gods-v1";
