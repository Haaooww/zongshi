import { BRANCHES, BRANCH_ELEMENT, branchPairRelations, type Branch, type Element } from "./five-elements";
import type { LiuYaoChart } from "./liuyao";

export interface LiuYaoVoidTombEntry {
  position: number;
  branch: Branch;
  void: boolean;
  voidKind: "动空" | "静空" | "不空";
  monthBreak: boolean;
  dayClash: boolean;
  tombBranch: Branch;
  tombedByMonth: boolean;
  tombedByDay: boolean;
  signals: string[];
  cautions: string[];
}
export interface LiuYaoVoidTombReport {
  ruleVersion: "liuyao-void-tomb-audit-v1";
  voidBranches: [Branch,Branch];
  entries: LiuYaoVoidTombEntry[];
  limitations: string[];
}
const TOMB: Readonly<Record<Element,Branch>> = { 木:"未",火:"戌",土:"辰",金:"丑",水:"辰" };
function asBranch(value:string): value is Branch { return (BRANCHES as readonly string[]).includes(value); }

/** Audits 旬空, 月破, 日冲 and tomb-storehouse candidates without deciding final usability. */
export function auditLiuYaoVoidAndTomb(
  chart: Pick<LiuYaoChart,"lines"|"voidBranches">, monthInput:string, dayInput:string
): LiuYaoVoidTombReport {
  if(!asBranch(monthInput)||!asBranch(dayInput)) throw new Error("月建或日辰地支无效");
  const voidBranches = chart.voidBranches;
  if(!Array.isArray(voidBranches)||voidBranches.length!==2||!voidBranches.every(asBranch)) throw new Error("旬空必须提供两个有效地支");
  const entries = chart.lines.map(line=>{
    if(!asBranch(line.branch)||BRANCH_ELEMENT[line.branch]!==line.element) throw new Error("爻支与五行不一致");
    const branch=line.branch, tombBranch=TOMB[line.element as Element];
    const isVoid=voidBranches.includes(branch);
    const monthBreak=branchPairRelations(branch,monthInput).includes("六冲");
    const dayClash=branchPairRelations(branch,dayInput).includes("六冲");
    const tombedByMonth=monthInput===tombBranch, tombedByDay=dayInput===tombBranch;
    const signals:string[]=[];
    if(isVoid) signals.push(line.changing?"动空候选":"静空候选");
    if(isVoid&&line.changing) signals.push("动爻旬空：须辨动不为空、冲空、填实等不同口径");
    if(monthBreak) signals.push("月破关系");
    if(dayClash) signals.push("日冲关系");
    if(tombedByMonth) signals.push("月建临本爻五行墓库候选");
    if(tombedByDay) signals.push("日辰临本爻五行墓库候选");
    return {
      position:line.position,branch,void:isVoid,voidKind:isVoid?(line.changing?"动空":"静空"):"不空",
      monthBreak,dayClash,tombBranch,tombedByMonth,tombedByDay,signals,
      cautions:[
        "旬空须结合旺衰、动静、日月冲合、动变及所问事项，不可一律视为无力。",
        "月破、日冲与墓库仅登记候选；入墓、冲墓、破墓及出墓须独立裁定。",
        "本层不将动空自动改判为不空，也不推断应期日期。"
      ]
    };
  });
  return {
    ruleVersion:"liuyao-void-tomb-audit-v1",voidBranches:[voidBranches[0] as Branch,voidBranches[1] as Branch],entries,
    limitations:[
      "旬空来自已排定日柱的空亡输入；若排盘时日柱错误，本层结果随之错误。",
      "土爻墓库及辰戌丑未墓库口径存在流派差异；此处沿用木未、火戌、土辰、金丑、水辰的常见表。",
      "未纳入六甲旬首、纳音、月令深浅、动爻化墓与伏神入墓的完整条件裁定。"
    ]
  };
}
