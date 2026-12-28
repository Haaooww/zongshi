import { BRANCHES, BRANCH_ELEMENT, branchPairRelations, elementRelation, type Branch, type Element } from "./five-elements";
import type { LiuYaoChart } from "./liuyao";

export interface LiuYaoMovingPairEntry {
  leftPosition:number;
  rightPosition:number;
  leftBranch:Branch;
  rightBranch:Branch;
  leftToRightElementRelation:ReturnType<typeof elementRelation>;
  branchRelations:string[];
  bothMoving:boolean;
  evidence:string[];
}
export interface LiuYaoMovingNetworkReport {
  ruleVersion:"liuyao-moving-line-network-v1";
  movingPositions:number[];
  pairs:LiuYaoMovingPairEntry[];
  changedBranchPairs:Array<{position:number;original:Branch;changed:Branch;relation:string[];elementEffect:string}>;
  limitations:string[];
}
/** Cross-checks interactions among moving lines and their changed branches. */
export function analyzeLiuYaoMovingLineNetwork(chart:Pick<LiuYaoChart,"lines">):LiuYaoMovingNetworkReport {
 const lines=[...chart.lines].sort((a,b)=>a.position-b.position);
 const moving=lines.filter(line=>line.changing);
 for(const line of lines){
  if(!Number.isInteger(line.position)||line.position<1||line.position>6||!(BRANCHES as readonly string[]).includes(line.branch)) throw new Error("动爻网络包含无效爻位或地支");
  if(BRANCH_ELEMENT[line.branch as Branch]!==line.element) throw new Error("本爻地支与五行不一致");
  if(line.changing&&(!line.changedBranch||!(BRANCHES as readonly string[]).includes(line.changedBranch)||BRANCH_ELEMENT[line.changedBranch as Branch]!==line.changedElement)) throw new Error("动爻变支资料不完整或五行不一致");
 }
 const pairs:LiuYaoMovingPairEntry[]=[];
 for(let i=0;i<moving.length;i++) for(let j=i+1;j<moving.length;j++){
  const a=moving[i],b=moving[j],ab=a.branch as Branch,bb=b.branch as Branch;
  const relations=branchPairRelations(ab,bb);
  const evidence:string[]=[];
  evidence.push("两爻均发动，须优先联合分析其变爻及对用神的作用。");
  if(relations.length)evidence.push("本爻地支关系："+relations.join("、"));
  pairs.push({
   leftPosition:a.position,rightPosition:b.position,leftBranch:ab,rightBranch:bb,
   leftToRightElementRelation:elementRelation(a.element as Element,b.element as Element),
   branchRelations:relations,bothMoving:true,evidence
  });
 }
 const changedBranchPairs=moving.map(line=>{
  const original=line.branch as Branch,changed=line.changedBranch as Branch;
  const effect=elementRelation(BRANCH_ELEMENT[changed],BRANCH_ELEMENT[original]);
  return {position:line.position,original,changed,relation:branchPairRelations(original,changed),elementEffect:effect};
 });
 return {
  ruleVersion:"liuyao-moving-line-network-v1",
  movingPositions:moving.map(line=>line.position),pairs,changedBranchPairs,
  limitations:[
   "本层只比较动爻之间的本支关系及单爻本变关系；不把相互冲合直接解释成吉凶。",
   "多动爻须结合用神、世应、月日旺衰、合绊冲散、伏吟反吟与变卦结构。",
   "变爻之间是否形成独立合局或冲合，需明确流派口径；本层不把本卦与变卦成员混成同一盘面。"
  ]
 };
}
export const LIUYAO_MOVING_LINE_NETWORK_VERSION="liuyao-moving-line-network-v1";
