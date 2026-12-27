/**
 * Foundational Five Elements and Earthly Branch relationship tables.
 * Rule set: traditional common-use pair/group correspondences (v1).
 * This module reports symbolic relations only; it does not infer strength,
 * seasonal prosperity, transformation, or a complete BaZi/Liuyao judgement.
 */
export type Element = "木" | "火" | "土" | "金" | "水";
export type ElementRelation = "同我" | "我生" | "生我" | "我克" | "克我";
export type Stem = "甲" | "乙" | "丙" | "丁" | "戊" | "己" | "庚" | "辛" | "壬" | "癸";
export type Branch = "子" | "丑" | "寅" | "卯" | "辰" | "巳" | "午" | "未" | "申" | "酉" | "戌" | "亥";

export const STEMS: readonly Stem[] = ["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"];
export const BRANCHES: readonly Branch[] = ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
export const STEM_ELEMENT: Readonly<Record<Stem, Element>> = {甲:"木",乙:"木",丙:"火",丁:"火",戊:"土",己:"土",庚:"金",辛:"金",壬:"水",癸:"水"};
export const BRANCH_ELEMENT: Readonly<Record<Branch, Element>> = {子:"水",丑:"土",寅:"木",卯:"木",辰:"土",巳:"火",午:"火",未:"土",申:"金",酉:"金",戌:"土",亥:"水"};
export const STEM_POLARITY: Readonly<Record<Stem, "阳" | "阴">> = {甲:"阳",乙:"阴",丙:"阳",丁:"阴",戊:"阳",己:"阴",庚:"阳",辛:"阴",壬:"阳",癸:"阴"};
export const BRANCH_POLARITY: Readonly<Record<Branch, "阳" | "阴">> = {子:"阳",丑:"阴",寅:"阳",卯:"阴",辰:"阳",巳:"阴",午:"阳",未:"阴",申:"阳",酉:"阴",戌:"阳",亥:"阴"};

const GENERATES: Readonly<Record<Element, Element>> = {木:"火",火:"土",土:"金",金:"水",水:"木"};
const CONTROLS: Readonly<Record<Element, Element>> = {木:"土",土:"水",水:"火",火:"金",金:"木"};
export function generates(source: Element, target: Element): boolean { return GENERATES[source] === target; }
export function controls(source: Element, target: Element): boolean { return CONTROLS[source] === target; }
export function elementRelation(source: Element, target: Element): ElementRelation {
  if (source === target) return "同我";
  if (generates(source,target)) return "我生";
  if (generates(target,source)) return "生我";
  if (controls(source,target)) return "我克";
  return "克我";
}

export type BranchRelation = "六合" | "六冲" | "六害" | "六破" | "自刑" | "相刑" | "三合" | "三会" | "三刑";
type Pair = readonly [Branch, Branch];
const PAIRS: Readonly<Record<"六合"|"六冲"|"六害"|"六破", readonly Pair[]>> = {
  六合:[["子","丑"],["寅","亥"],["卯","戌"],["辰","酉"],["巳","申"],["午","未"]],
  "六冲":[["子","午"],["丑","未"],["寅","申"],["卯","酉"],["辰","戌"],["巳","亥"]],
  六害:[["子","未"],["丑","午"],["寅","巳"],["卯","辰"],["申","亥"],["酉","戌"]],
  六破:[["子","酉"],["丑","辰"],["寅","亥"],["卯","午"],["巳","申"],["未","戌"]]
};
const GROUPS: Readonly<Record<"三合"|"三会", readonly (readonly Branch[])[]>> = {
  三合:[["申","子","辰"],["亥","卯","未"],["寅","午","戌"],["巳","酉","丑"]],
  三会:[["寅","卯","辰"],["巳","午","未"],["申","酉","戌"],["亥","子","丑"]]
};
const PUNISHMENTS: readonly (readonly Branch[])[] = [["寅","巳","申"],["丑","戌","未"]];
const SELF_PUNISH: readonly Branch[] = ["辰","午","酉","亥"];

function samePair(a: Branch,b: Branch,pair: Pair): boolean {
  return (pair[0]===a && pair[1]===b) || (pair[0]===b && pair[1]===a);
}
/** Pair-only relations; 子卯 is a two-branch punishment, not a complete 三刑 group. */
export function branchPairRelations(a: Branch,b: Branch): BranchRelation[] {
  const result: BranchRelation[] = [];
  for (const relation of ["六合","六冲","六害","六破"] as const) {
    if (PAIRS[relation].some(pair=>samePair(a,b,pair))) result.push(relation);
  }
  if (a===b && SELF_PUNISH.includes(a)) result.push("自刑");
  if (samePair(a,b,["子","卯"])) result.push("相刑");
  return result;
}
/** Group relations require all members to be present; order and duplicates do not matter. */
export function branchGroupRelations(branches: readonly Branch[]): { relation:"三合"|"三会"|"三刑"; group:readonly Branch[] }[] {
  const unique = new Set(branches);
  const result: { relation:"三合"|"三会"|"三刑"; group:readonly Branch[] }[] = [];
  for (const relation of ["三合","三会"] as const) {
    for (const group of GROUPS[relation]) if (group.every(branch=>unique.has(branch))) result.push({relation,group});
  }
  for (const group of PUNISHMENTS) if (group.every(branch=>unique.has(branch))) result.push({relation:"三刑",group});
  return result;
}
export const FIVE_ELEMENT_RULE_VERSION = "five-elements-branch-relations-v1";
