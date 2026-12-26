import type { LiuYaoChart } from "./liuyao";
import type { UsefulGodReport } from "./liuyao-useful-god";
import type { LiuYaoStrengthReport } from "./liuyao-strength";
import type { LiuYaoEnvironmentReport } from "./liuyao-environment";
import type { LiuYaoDynamicsReport } from "./liuyao-dynamics";
import type { LiuYaoVoidTombReport } from "./liuyao-void-tomb-audit";
import type { FuShenStrengthReport } from "./liuyao-fushen-strength";

export interface LiuYaoRoleEvidenceEntry {
  source: "明爻" | "伏神";
  position: number;
  branch: string;
  kin: string;
  role: string;
  seasonalStrength: string;
  voidState: string;
  monthDayEvidence: string[];
  movementEvidence: string[];
  hiddenFlyingEvidence: string[];
  unresolved: string[];
}
export interface LiuYaoRoleEvidenceReport {
  ruleVersion: "liuyao-useful-god-role-evidence-v2";
  status: string;
  entries: LiuYaoRoleEvidenceEntry[];
  roleSummary: Record<string, number>;
  warnings: string[];
}
/** Cross-references useful/original/taboo/enemy role assignments with line evidence. */
export function buildLiuYaoRoleEvidence(input:{
 chart:Pick<LiuYaoChart,"lines"|"hiddenLines"|"voidBranches">;
 usefulGod:UsefulGodReport;
 strength:LiuYaoStrengthReport;
 environment:LiuYaoEnvironmentReport;
 dynamics:LiuYaoDynamicsReport;
 voidTomb:LiuYaoVoidTombReport;
 fuShen:FuShenStrengthReport;
}):LiuYaoRoleEvidenceReport {
 const strength=new Map(input.strength.lines.map(x=>[x.position,x]));
 const environment=new Map(input.environment.lines.map(x=>[x.position,x]));
 const movement=new Map(input.dynamics.lines.map(x=>[x.position,x]));
 const voidTomb=new Map(input.voidTomb.entries.map(x=>[x.position,x]));
 const hidden=new Map(input.fuShen.entries.map(x=>[x.position,x]));
 const validVoidBranches=input.chart.voidBranches.filter(branch=>["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"].includes(branch));
 const entries=input.usefulGod.entries.map(item=>{
  const isHidden=item.source==="伏神";
  // Hidden-line month/day strength must come from the hidden side of the
  // dedicated FuShenStrength report, never from the visible flying line at
  // the same position.
  const s=isHidden?undefined:strength.get(item.position);
  const e=isHidden?undefined:environment.get(item.position);
  const m=isHidden?undefined:movement.get(item.position);
  const v=isHidden?undefined:voidTomb.get(item.position);
  const h=hidden.get(item.position);
  const monthDayEvidence:string[]=[];
  if(isHidden&&h) monthDayEvidence.push("季令"+h.hidden.seasonalStrength,"月令"+h.hidden.monthElementRelation,"日辰"+h.hidden.dayElementRelation);
  else if(s) monthDayEvidence.push("季令"+s.seasonalStrength,"月令"+s.monthElementRelation,"日辰"+s.dayElementRelation);
  if(e) monthDayEvidence.push(...e.flags);
  const movementEvidence:string[]=[];
  if(m) movementEvidence.push(m.effect,...m.branchRelations);
  if(v) movementEvidence.push(...v.signals);
  const hiddenFlyingEvidence:string[]=[];
  if(isHidden&&h) hiddenFlyingEvidence.push(
   "伏神季令"+h.hidden.seasonalStrength,
   "飞神季令"+h.flying.seasonalStrength,
   "飞伏关系"+h.relation,
   ...(h.hidden.monthBranchRelations.includes("六冲")?["伏神受月建六冲（月破候选）"]:[]),
   ...(h.hidden.dayBranchRelations.includes("六冲")?["伏神受日辰六冲（日冲候选）"]:[]),
   ...(h.hidden.monthBranchRelations.length?["伏神月建地支关系："+h.hidden.monthBranchRelations.join("、")]:[]),
   ...(h.hidden.dayBranchRelations.length?["伏神日辰地支关系："+h.hidden.dayBranchRelations.join("、")]:[]),
   ...(h.flying.changing?["飞神发动，须另审其对伏神的影响"]:[])
  );
  const unresolved:string[]=[];
  if(!isHidden&&!s) unresolved.push("缺少旺衰数据");
  if(!isHidden&&!v) unresolved.push("缺少旬空墓库审计");
  if(isHidden&&!h) unresolved.push("缺少飞伏关系与伏神旺衰资料");
  if(isHidden&&!validVoidBranches.length) unresolved.push("未提供有效日柱旬空资料");
  if(!isHidden&&item.changing&&!m) unresolved.push("动爻缺少回头生克资料");
  return {
   source:item.source,position:item.position,branch:item.branch,kin:item.kin,role:item.role,
   seasonalStrength:isHidden?(h?.hidden.seasonalStrength??"未知"):(s?.seasonalStrength??"未知"),
   voidState:isHidden?(validVoidBranches.length?(validVoidBranches.includes(item.branch)?"静空":"不空"):"未知"):(v?.voidKind??"未知"),
   monthDayEvidence,movementEvidence,hiddenFlyingEvidence,unresolved
  };
 });
 const roleSummary:Record<string,number>={};
 for(const entry of entries) roleSummary[entry.role]=(roleSummary[entry.role]??0)+1;
 return {
  ruleVersion:"liuyao-useful-god-role-evidence-v2",status:input.usefulGod.status,entries,roleSummary,
  warnings:[
   "原神、忌神、仇神按五行相对用神的生克关系标记；不是每一条同五行爻都在所有事项中具有同等作用。",
   "六亲角色与五行角色是两套不同维度：例如妻财爻可以同时是原神、忌神或仇神。",
   "动静、旺衰、旬空、月破、入墓及伏飞关系必须逐项审查，不以角色名称直接判吉凶。",
   "多现用神未明确选择时，本层仅列出候选角色，不擅自确定主用神。"
  ]
 };
}
export const LIUYAO_ROLE_EVIDENCE_VERSION="liuyao-useful-god-role-evidence-v2";
