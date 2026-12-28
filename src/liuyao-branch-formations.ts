import { BRANCHES, type Branch } from "./five-elements";
import type { LiuYaoChart } from "./liuyao";

export type LiuYaoFormationKind = "三合局" | "半合候选" | "三会局" | "三刑";
export interface LiuYaoFormationMember { source: "本卦" | "变卦" | "月建" | "日辰"; position?: number; branch: Branch; moving?: boolean; void?: boolean; }
export interface LiuYaoFormationEntry {
  kind: LiuYaoFormationKind;
  frame: "本卦层" | "变卦层";
  branches: Branch[];
  members: LiuYaoFormationMember[];
  element?: "木" | "火" | "土" | "金" | "水";
  status: "完整组合" | "候选待审";
  evidence: string[];
  cautions: string[];
}
export interface LiuYaoFormationReport {
  ruleVersion: "liuyao-branch-formations-v1";
  formations: LiuYaoFormationEntry[];
  limitations: string[];
}
const TRIADS: ReadonlyArray<{ branches: Branch[]; element: "木"|"火"|"土"|"金"|"水" }> = [
  { branches:["申","子","辰"], element:"水" }, { branches:["亥","卯","未"], element:"木" },
  { branches:["寅","午","戌"], element:"火" }, { branches:["巳","酉","丑"], element:"金" }
];
const MEETINGS: ReadonlyArray<{ branches: Branch[]; element: "木"|"火"|"土"|"金"|"水" }> = [
  { branches:["寅","卯","辰"], element:"木" }, { branches:["巳","午","未"], element:"火" },
  { branches:["申","酉","戌"], element:"金" }, { branches:["亥","子","丑"], element:"水" }
];
const PUNISHMENTS: Branch[][] = [["寅","巳","申"],["丑","戌","未"],["子","卯"]];
const HALF_PAIRS: Branch[][] = [["申","子"],["子","辰"],["亥","卯"],["卯","未"],["寅","午"],["午","戌"],["巳","酉"],["酉","丑"]];
function validBranch(value: string): value is Branch { return (BRANCHES as readonly string[]).includes(value); }

/** Detects branch formations as evidence only; it does not declare 化局 or transform line elements. */
export function auditLiuYaoBranchFormations(
  chart: Pick<LiuYaoChart,"lines">, monthInput: string, dayInput: string,
  includeChanged = true
): LiuYaoFormationReport {
  if (!validBranch(monthInput) || !validBranch(dayInput)) throw new Error("月建或日辰地支无效");
  const monthDayMembers: LiuYaoFormationMember[] = [
    { source:"月建", branch:monthInput }, { source:"日辰", branch:dayInput }
  ];
  const originalMembers: LiuYaoFormationMember[] = chart.lines.map(line => ({
    source:"本卦", position:line.position, branch:line.branch as Branch,
    moving:line.changing, void:line.void===true
  }));
  // The changed hexagram is a separate six-line frame. Unchanged positions
  // retain their original branch; moving positions use their changed branch.
  const changedMembers: LiuYaoFormationMember[] = chart.lines.map(line => ({
    source:"变卦", position:line.position,
    branch:(line.changedBranch && validBranch(line.changedBranch) ? line.changedBranch : line.branch) as Branch,
    moving:line.changing, void:false
  }));
  const frames: Array<{frame:"本卦层"|"变卦层";members:LiuYaoFormationMember[]}> = [
    {frame:"本卦层",members:[...originalMembers,...monthDayMembers]},
    ...(includeChanged && chart.lines.some(line=>line.changing)
      ? [{frame:"变卦层" as const,members:[...changedMembers,...monthDayMembers]}]
      : [])
  ];
  const output: LiuYaoFormationEntry[] = [];
  const addGroup = (frame:"本卦层"|"变卦层", members:LiuYaoFormationMember[], kind:LiuYaoFormationKind, group:Branch[], element?:"木"|"火"|"土"|"金"|"水") => {
    const matched = members.filter(member=>group.includes(member.branch));
    const distinct = new Set(matched.map(member=>member.branch));
    if (distinct.size >= (kind==="半合候选" ? 2 : 3)) {
      output.push({
        kind, frame, branches:group, members:matched, ...(element?{element}:{}),
        status: kind==="半合候选" ? "候选待审" : "完整组合",
        evidence: ["参与地支："+matched.map(m=>m.branch+(m.position?"（"+m.position+"爻）":"（"+m.source+"）")).join("、")],
        cautions: ["组合出现不等于合化成立；须审查月令、动静、空破、化神得令及流派条件。","本卦层与变卦层分开计算；月建、日辰只作为各层外部条件，不允许用本卦爻支与变卦爻支拼成一组。"]
      });
    }
  };
  for (const frame of frames) {
    for (const item of TRIADS) addGroup(frame.frame,frame.members,"三合局",item.branches,item.element);
    for (const item of MEETINGS) addGroup(frame.frame,frame.members,"三会局",item.branches,item.element);
    for (const item of PUNISHMENTS) addGroup(frame.frame,frame.members,"三刑",item);
    for (const pair of HALF_PAIRS) addGroup(frame.frame,frame.members,"半合候选",pair);
  }
  return {
    ruleVersion:"liuyao-branch-formations-v1", formations:output,
    limitations:[
      "只登记三合、半合、三会、三刑地支组合；不自动判合化、成局、刑应或吉凶。",
      "月日参与的组合、动爻参与的组合与静爻组合权重不同，尚需流派 profile 条件裁定。",
      "同一地支在不同爻位可重复出现；本模块保留成员来源及爻位，不折叠成一个地支。",
      "半合取常见生旺墓两支配对；不同古籍与现代门派对半合范围、成局条件有差异。"
    ]
  };
}
export const LIUYAO_BRANCH_FORMATIONS_VERSION = "liuyao-branch-formations-v1";
