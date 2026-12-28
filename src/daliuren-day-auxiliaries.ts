import { BRANCHES, type Branch } from "./five-elements";
export interface DaLiuRenDayAuxiliaryInput { dayCycleIndex:number; dayBranch:Branch; }
export interface DaLiuRenDayAuxiliaryReport {
 dayCycleIndex:number;dayBranch:Branch;voidBranches:[Branch,Branch];travelHorse:Branch;
 ruleVersion:"daliuren-xunkong-travel-horse-v1";trace:string[];warnings:string[];
}
const HORSE_BY_TRINE:Readonly<Record<string,Branch>>={
 "申子辰":"寅","寅午戌":"申","巳酉丑":"亥","亥卯未":"巳"
};
const TRINE_BY_BRANCH:Readonly<Record<Branch,string>>={
 申:"申子辰",子:"申子辰",辰:"申子辰",
 寅:"寅午戌",午:"寅午戌",戌:"寅午戌",
 巳:"巳酉丑",酉:"巳酉丑",丑:"巳酉丑",
 亥:"亥卯未",卯:"亥卯未",未:"亥卯未"
};
export function resolveDaLiuRenDayAuxiliaries(input:DaLiuRenDayAuxiliaryInput):DaLiuRenDayAuxiliaryReport {
 if(!Number.isInteger(input.dayCycleIndex)||input.dayCycleIndex<0||input.dayCycleIndex>59)throw new Error("日干支循环序号必须为0至59");
 if(!(BRANCHES as readonly string[]).includes(input.dayBranch))throw new Error("日支无效");
 const xunStart=Math.floor(input.dayCycleIndex/10)*10;
 const startBranch=input.dayCycleIndex%12;
 const voidStart=(startBranch+10)%12;
 const voidBranches:[Branch,Branch]=[BRANCHES[voidStart],BRANCHES[(voidStart+1)%12]];
 const trine=TRINE_BY_BRANCH[input.dayBranch];
 const travelHorse=HORSE_BY_TRINE[trine];
 return {
  dayCycleIndex:input.dayCycleIndex,dayBranch:input.dayBranch,voidBranches,travelHorse,
  ruleVersion:"daliuren-xunkong-travel-horse-v1",
  trace:[`日序${input.dayCycleIndex}属于第${Math.floor(input.dayCycleIndex/10)+1}旬（旬首序号${xunStart}）。`,`旬空为${voidBranches[0]}、${voidBranches[1]}。`,`日支${input.dayBranch}所属三合局${trine}，驿马为${travelHorse}。`],
  warnings:["旬空与驿马仅为课传辅助信息，须结合四课三传、类神及占测事项解释。","输入日干支循环序号与日支必须来自同一历法计算结果。"]
 };
}
