import { BRANCHES, BRANCH_ELEMENT, branchPairRelations, type Branch, type BranchRelation } from "./five-elements";
import type { LiuYaoChart } from "./liuyao";

export type LiuYaoInteractionKind = "合绊候选" | "冲散候选" | "刑害破候选";
export type LiuYaoInteractionRelation = "六合" | "六冲" | "六害" | "六破" | "自刑" | "三刑";
export interface LiuYaoInteractionEvidence {
  source: "爻与爻" | "爻与月建" | "爻与日辰" | "本爻与变爻";
  kind: LiuYaoInteractionKind;
  positions: number[];
  branches: Branch[];
  relation: LiuYaoInteractionRelation;
  movingPositions: number[];
  voidPositions: number[];
  status: "待条件裁定";
  evidence: string[];
}
export interface LiuYaoInteractionAudit {
  ruleVersion: "liuyao-interaction-candidates-v1";
  monthBranch: Branch;
  dayBranch: Branch;
  candidates: LiuYaoInteractionEvidence[];
  limitations: string[];
}
function asBranch(value:string,label:string):Branch {
 if(!(BRANCHES as readonly string[]).includes(value)) throw new Error(label+"地支无效");
 return value as Branch;
}
/**
 * Builds an auditable interaction candidate ledger. It deliberately does not
 * claim that every 六合 is 合绊 or every 六冲 is 冲散: strength, movement,
 * void, position and school-specific rules must be resolved by a later layer.
 */
export function auditLiuYaoInteractions(
 chart:Pick<LiuYaoChart,"lines">, monthInput:string, dayInput:string
):LiuYaoInteractionAudit {
 const month=asBranch(monthInput,"月建"), day=asBranch(dayInput,"日辰");
 const lines=[...chart.lines].sort((a,b)=>a.position-b.position);
 if(lines.length!==6) throw new Error("六爻资料必须包含完整六个爻位");
 const seen=new Set<number>();
 for(const line of lines) {
  if(!Number.isInteger(line.position)||line.position<1||line.position>6||seen.has(line.position)) throw new Error("爻位必须为不重复的 1 至 6");
  seen.add(line.position);
  const branch=asBranch(line.branch,"本爻");
  if(BRANCH_ELEMENT[branch]!==line.element) throw new Error("本爻地支与五行不一致");
  if(line.changing) {
   if(!line.changedBranch||!line.changedElement) throw new Error("动爻缺少变爻纳甲资料");
   const changed=asBranch(line.changedBranch,"变爻");
   if(BRANCH_ELEMENT[changed]!==line.changedElement) throw new Error("变爻地支与五行不一致");
  }
 }
 const candidates:LiuYaoInteractionEvidence[]=[];
 const add=(source:LiuYaoInteractionEvidence["source"],kind:LiuYaoInteractionKind,positions:number[],branches:Branch[],relation:LiuYaoInteractionRelation,movingPositions:number[],voidPositions:number[],extra:string[])=>{
  candidates.push({source,kind,positions,branches,relation,movingPositions,voidPositions,status:"待条件裁定",evidence:[
   relation==="六合"?"发现六合关系，记录为合绊候选，不直接判定合住。":relation==="六冲"?"发现六冲关系，记录为冲散候选，不直接判定冲散。":"发现"+relation+"关系，记录为刑害破候选，不直接判定应事。",
   ...movingPositions.map(p=>p+"爻为动爻"),
   ...voidPositions.map(p=>p+"爻带旬空标记"),
   ...extra
  ]});
 };
 for(let i=0;i<lines.length;i++) for(let j=i+1;j<lines.length;j++) {
  const a=lines[i],b=lines[j],ba=a.branch as Branch,bb=b.branch as Branch;
  const relations=branchPairRelations(ba,bb);
  const moving=[a,b].filter(x=>x.changing).map(x=>x.position);
  const voids=[a,b].filter(x=>x.void===true).map(x=>x.position);
  for(const relation of relations.filter(r=>["六合","六冲","六害","六破","自刑","三刑"].includes(r)) as LiuYaoInteractionRelation[]) add("爻与爻",relation==="六合"?"合绊候选":relation==="六冲"?"冲散候选":"刑害破候选",[a.position,b.position],[ba,bb],relation,moving,voids,["爻位关系须结合主用神、动静及月日作用判断；关系标签不直接等于吉凶。"]);
 }
 for(const line of lines) {
  const b=line.branch as Branch;
  const moving=line.changing?[line.position]:[];
  const voids=line.void===true?[line.position]:[];
  for(const [source,context] of [["爻与月建",month],["爻与日辰",day]] as const) {
   const relation=branchPairRelations(b,context).find(r=>["六合","六冲","六害","六破","自刑","三刑"].includes(r)) as LiuYaoInteractionRelation|undefined;
   if(relation) add(source,relation==="六合"?"合绊候选":relation==="六冲"?"冲散候选":"刑害破候选",[line.position],[b,context],relation,moving,voids,["月日作用优先级、旺衰与是否冲空/合空须由专门规则裁定。"]);
  }
  if(line.changing&&line.changedBranch) {
   const changed=line.changedBranch as Branch;
   const relation=branchPairRelations(b,changed).find(r=>["六合","六冲","六害","六破","自刑","三刑"].includes(r)) as LiuYaoInteractionRelation|undefined;
   if(relation) add("本爻与变爻",relation==="六合"?"合绊候选":relation==="六冲"?"冲散候选":"刑害破候选",[line.position],[b,changed],relation,moving,voids,["本变爻关系与回头生克、进退神、伏吟反吟应联合判断。"]);
  }
 }
 return {
  ruleVersion:"liuyao-interaction-candidates-v1",monthBranch:month,dayBranch:day,candidates,
  limitations:[
   "候选登记不等于合绊或冲散成立；不得直接转成吉凶结论。",
   "尚未裁定旺衰、动静优先级、合中逢冲、冲中逢合、刑害破的作用对象、合化条件、月日力量及多重关系。",
   "旬空、月破、日破、墓库、用神与原忌仇神关系必须进入后续综合层。",
   "不同六爻流派对合绊、冲散及冲开口径可能不同；本层保留证据供后续流派规则处理。"
  ]
 };
}
