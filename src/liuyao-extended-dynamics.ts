import { BRANCHES, BRANCH_ELEMENT, branchPairRelations, type Branch, type Element } from "./five-elements";
import { seasonalStrength, type SeasonalStrength } from "./liuyao-strength";
import type { LiuYaoChart } from "./liuyao";

export type StaticDayClashState = "暗动候选" | "日破候选" | "旬空受冲待辨" | "无日冲";
export type TransformationState = "伏吟候选" | "反吟候选" | "普通动变";
export interface ExtendedLineDynamics {
  position:number;
  originalBranch:Branch;
  changedBranch?:Branch;
  seasonalStrength:SeasonalStrength;
  staticDayClash:StaticDayClashState;
  transformation?:TransformationState;
  notes:string[];
}
export interface ExtendedDynamicsReport {
  monthBranch:Branch;
  dayBranch:Branch;
  wholeChartPattern:"全卦伏吟候选"|"全卦反吟候选"|"非全卦伏吟反吟"|"无法判定";
  lines:ExtendedLineDynamics[];
  ruleVersion:"liuyao-hidden-movement-and-return-v1";
  warnings:string[];
}
function branch(value:string,label:string):Branch {
 if(!(BRANCHES as readonly string[]).includes(value)) throw new Error(label+"地支无效");
 return value as Branch;
}
/**
 * A conservative audit of two commonly used rules:
 * - a quiet line clashed by day may be an 暗动 candidate when 旺相, or 日破 candidate when 休囚死;
 * - a moving line changing to the same branch is a 伏吟 candidate; changing to its clash is a 反吟 candidate.
 * This module intentionally labels candidates, not final judgement.
 */
export function analyzeExtendedLiuYaoDynamics(
 chart:Pick<LiuYaoChart,"lines">, monthInput:string, dayInput:string
):ExtendedDynamicsReport {
 const month=branch(monthInput,"月建"), day=branch(dayInput,"日辰");
 const positions=new Set<number>();
 const lines=chart.lines.map(line=>{
  if(!Number.isInteger(line.position)||line.position<1||line.position>6) throw new Error("爻位必须为 1 至 6");
  if(positions.has(line.position)) throw new Error("爻位不可重复");
  positions.add(line.position);
  const original=branch(line.branch,"本爻");
  const element=line.element as Element;
  if(BRANCH_ELEMENT[original]!==element) throw new Error("本爻地支与五行不一致");
  const strength=seasonalStrength(element,BRANCH_ELEMENT[month]);
  const dayClash=branchPairRelations(original,day).includes("六冲");
  const isVoid=line.void===true;
  let staticDayClash:StaticDayClashState="无日冲";
  const notes:string[]=[];
  if(!line.changing && dayClash) {
   if(isVoid) {
    staticDayClash="旬空受冲待辨";
    notes.push("静爻旬空又逢日冲：暗动、冲空及填实口径复杂，本层不自动判暗动或日破。");
   } else if(strength==="旺"||strength==="相") {
    staticDayClash="暗动候选";
    notes.push("静爻得月令旺相且受日冲，列为暗动候选；仍须复核具体流派及其他制化。");
   } else {
    staticDayClash="日破候选";
    notes.push("静爻休囚死而受日冲，列为日破候选；不可仅凭此标签断绝对无用。");
   }
  }
  let changedBranch:Branch|undefined;
  let transformation:TransformationState|undefined;
  if(line.changing) {
   if(!line.changedBranch) throw new Error("动爻缺少变爻地支");
   changedBranch=branch(line.changedBranch,"变爻");
   if(BRANCH_ELEMENT[changedBranch]!==line.changedElement) throw new Error("变爻地支与五行不一致");
   const relations=branchPairRelations(original,changedBranch);
   transformation=original===changedBranch?"伏吟候选":relations.includes("六冲")?"反吟候选":"普通动变";
   if(transformation==="伏吟候选") notes.push("动爻原支与变支相同，列为伏吟候选；整卦伏吟还须逐爻检查全盘。");
   if(transformation==="反吟候选") notes.push("动爻原支与变支六冲，列为反吟候选；整卦反吟还须逐爻检查全盘。");
  }
  if(!notes.length) notes.push("未触发本层暗动、日破、伏吟或反吟候选条件。");
  return {position:line.position,originalBranch:original,...(changedBranch?{changedBranch}:{}),seasonalStrength:strength,staticDayClash,...(transformation?{transformation}:{}),notes};
 });
 if(positions.size!==6) throw new Error("六爻资料必须包含完整六个爻位");
 const ordered=[...chart.lines].sort((a,b)=>a.position-b.position);
 const allChanging=ordered.every(line=>line.changing&&!!line.changedBranch);
 let wholeChartPattern:ExtendedDynamicsReport["wholeChartPattern"]="无法判定";
 if(allChanging) {
  const allSame=ordered.every(line=>line.branch===line.changedBranch);
  const allClash=ordered.every(line=>branchPairRelations(line.branch as Branch,line.changedBranch as Branch).includes("六冲"));
  wholeChartPattern=allSame?"全卦伏吟候选":allClash?"全卦反吟候选":"非全卦伏吟反吟";
 }
 return {
  monthBranch:month,dayBranch:day,wholeChartPattern,lines,ruleVersion:"liuyao-hidden-movement-and-return-v1",
  warnings:[
   "暗动/日破仅按本模块的旺相与日冲条件给出候选；旬空受冲、合住、月破及多重制化仍须另行处理。",
   "全卦伏吟/反吟候选仅按六爻逐位原支与变支相同/六冲识别；其他纳甲结构与流派定义仍须复核。",
   "月令季节旺相采用已配置的地支季节映射；辰戌丑未及交节边界可能因流派而异。"
  ]
 };
}
