import { BRANCHES, BRANCH_ELEMENT, branchPairRelations, type Branch, type BranchRelation, type Element } from "./five-elements";
import type { LiuYaoChart } from "./liuyao";

export type VoidState = "旬空" | "不空";
export type EnvironmentFlag = "月破" | "日冲" | "月合" | "日合" | "月害" | "日害" | "月破支关系" | "日破支关系" | "旬空";
export interface LiuYaoEnvironmentLine {
  position: number;
  branch: Branch;
  element: Element;
  voidState: VoidState;
  monthRelations: BranchRelation[];
  dayRelations: BranchRelation[];
  flags: EnvironmentFlag[];
  tombBranches: Branch[];
  tombCandidate: boolean;
  notes: string[];
}
export interface LiuYaoEnvironmentReport {
  monthBranch: Branch;
  dayBranch: Branch;
  ruleVersion: "liuyao-environment-audit-v1";
  lines: LiuYaoEnvironmentLine[];
  limitations: string[];
}

/**
 * Audits explicit month/day branch relations, stored void flags and five-element
 * tomb-branch candidates. A clash is labelled as a relation, not automatically
 * promoted to a final 旺衰/吉凶 conclusion. Tomb is a candidate only.
 */
export function analyzeLiuYaoEnvironment(
  chart: Pick<LiuYaoChart, "lines">,
  monthInput: string,
  dayInput: string
): LiuYaoEnvironmentReport {
  if (!(BRANCHES as readonly string[]).includes(monthInput)) throw new Error("月建地支无效");
  if (!(BRANCHES as readonly string[]).includes(dayInput)) throw new Error("日辰地支无效");
  const monthBranch = monthInput as Branch, dayBranch = dayInput as Branch;
  const tombByElement: Readonly<Record<Element, Branch>> = { 木:"未", 火:"戌", 土:"辰", 金:"丑", 水:"辰" };
  const positions = new Set<number>();
  const lines = chart.lines.map(line => {
    if (!Number.isInteger(line.position) || line.position < 1 || line.position > 6) throw new Error("爻位必须是 1 至 6");
    if (positions.has(line.position)) throw new Error("爻位不可重复");
    positions.add(line.position);
    if (!(BRANCHES as readonly string[]).includes(line.branch)) throw new Error("爻支无效");
    const branch = line.branch as Branch, element = line.element as Element;
    if (BRANCH_ELEMENT[branch] !== element) throw new Error("爻支与五行不一致");
    const monthRelations = branchPairRelations(branch, monthBranch);
    const dayRelations = branchPairRelations(branch, dayBranch);
    const flags: EnvironmentFlag[] = [];
    const notes: string[] = [];
    if (monthRelations.includes("六冲")) { flags.push("月破"); notes.push("爻支与月建六冲；此处记录月破关系，旺衰仍须结合流派规则复核。"); }
    if (dayRelations.includes("六冲")) { flags.push("日冲"); notes.push("爻支与日辰六冲；不自动判为暗动或日破。"); }
    if (monthRelations.includes("六合")) flags.push("月合");
    if (dayRelations.includes("六合")) flags.push("日合");
    if (monthRelations.includes("六害")) flags.push("月害");
    if (dayRelations.includes("六害")) flags.push("日害");
    if (monthRelations.includes("六破")) flags.push("月破支关系");
    if (dayRelations.includes("六破")) flags.push("日破支关系");
    const isVoid = line.void === true;
    if (isVoid) flags.push("旬空");
    const tombBranch = tombByElement[element];
    const tombByMonth = monthBranch === tombBranch;
    const tombByDay = dayBranch === tombBranch;
    const tombCandidate = tombByMonth || tombByDay;
    if (tombCandidate) notes.push("月建或日辰临本爻五行墓库（"+[tombByMonth?"月墓":null,tombByDay?"日墓":null].filter(Boolean).join("、")+"）；仅列入墓候选，仍须结合动静、旺衰、冲开及流派规则。");
    if (!notes.length) notes.push("未发现本模块编码的月日冲合害破或墓库候选。");
    return { position: line.position, branch, element, voidState: isVoid ? "旬空" as const : "不空" as const,
      monthRelations, dayRelations, flags, tombBranches: [tombBranch], tombCandidate, notes };
  });
  if (positions.size !== 6) throw new Error("六爻资料必须包含完整六个爻位");
  return {
    monthBranch, dayBranch, ruleVersion: "liuyao-environment-audit-v1", lines,
    limitations: [
      "本层只做关系审计，不自动把日冲解释为暗动/日破，也不把月冲直接量化为衰败。",
      "旬空依赖排盘输入的日柱旬空标记；本模块不会猜测缺失的日干支。",
      "墓库只检查月建/日辰是否临本爻五行墓支并列候选，不等于入墓成立；土、水墓库在不同体系中存在口径差异。",
      "合绊、冲散、填实、冲空、出墓及应期尚未形成完整可验证规则链。"
    ]
  };
}
