import { BRANCHES, branchPairRelations, type Branch } from "./five-elements";
export type LiuYaoTimingSignal="用神值日候选"|"用神值月候选"|"动爻值用神候选"|"动爻化用神候选"|"用神逢合候选"|"用神逢冲候选"|"旬空填实候选"|"旬空冲空候选";
export interface LiuYaoTimingSignalEntry {
 signal:LiuYaoTimingSignal;branches:Branch[];linePositions:number[];evidence:string[];status:"候选待裁定";
}
export interface LiuYaoTimingAuditInput {
 usefulGodBranch:Branch;monthBranch:Branch;dayBranch:Branch;voidBranches:readonly Branch[];
 movingLines:readonly {position:number;branch:Branch;changedBranch?:Branch}[];
}
export interface LiuYaoTimingAuditReport {
 ruleVersion:"liuyao-response-timing-candidates-v1";
 signals:LiuYaoTimingSignalEntry[];limitations:string[];
}
/** Produces event-timing branch signals, not calendar dates or deterministic predictions. */
export function auditLiuYaoTimingCandidates(input:LiuYaoTimingAuditInput):LiuYaoTimingAuditReport {
 const valid=(b:string)=> (BRANCHES as readonly string[]).includes(b);
 for(const [label,value] of [["用神",input.usefulGodBranch],["月建",input.monthBranch],["日辰",input.dayBranch]] as const)if(!valid(value))throw new Error(label+"地支无效");
 for(const b of input.voidBranches)if(!valid(b))throw new Error("旬空地支无效");
 for(const line of input.movingLines)if(!Number.isInteger(line.position)||line.position<1||line.position>6||!valid(line.branch)||(line.changedBranch!==undefined&&!valid(line.changedBranch)))throw new Error("动爻资料无效");
 const useful=input.usefulGodBranch,signals:LiuYaoTimingSignalEntry[]=[];
 const add=(signal:LiuYaoTimingSignal,branches:Branch[],linePositions:number[],evidence:string[])=>signals.push({signal,branches,linePositions,evidence,status:"候选待裁定"});
 if(input.dayBranch===useful)add("用神值日候选",[useful],[],["日辰与用神地支相同，记录值日应期候选。"]);
 if(input.monthBranch===useful)add("用神值月候选",[useful],[],["月建与用神地支相同，记录值月应期候选。"]);
 const same=input.movingLines.filter(line=>line.branch===useful);
 if(same.length)add("动爻值用神候选",[useful],same.map(x=>x.position),["动爻原地支与用神地支相同。"]);
 const transformsToUseful=input.movingLines.filter(line=>line.changedBranch===useful);
 if(transformsToUseful.length)add("动爻化用神候选",[useful],transformsToUseful.map(x=>x.position),["动爻变出地支与用神地支相同，说明变化结果触及用神；仍须审查动变是否有力及空破。"]);
 const combiningBranches=[input.dayBranch,input.monthBranch].filter(branch=>branchPairRelations(useful,branch).includes("六合"));
 if(combiningBranches.length)add("用神逢合候选",[useful,...combiningBranches].filter((b,i,a)=>a.indexOf(b)===i),[],["用神与"+combiningBranches.map(branch=>(branch===input.dayBranch?"日辰":"月建")+"（"+branch+"）").join("、")+"出现六合关系，需辨合住、合起或合绊。"]);
 const clashingBranches=[input.dayBranch,input.monthBranch].filter(branch=>branchPairRelations(useful,branch).includes("六冲"));
 if(clashingBranches.length)add("用神逢冲候选",[useful,...clashingBranches].filter((b,i,a)=>a.indexOf(b)===i),[],["用神与"+clashingBranches.map(branch=>(branch===input.dayBranch?"日辰":"月建")+"（"+branch+"）").join("、")+"出现六冲关系，需辨冲动、冲开、冲散或冲空。"]);
 if(input.voidBranches.includes(useful)) {
  add("旬空填实候选",[useful],[],["用神地支处于本旬空亡，待后续年月日同支填实。"]);
  const voidIndex=BRANCHES.indexOf(useful),clashBranch=BRANCHES[(voidIndex+6)%12];
  add("旬空冲空候选",[useful,clashBranch],[],["用神空亡，其六冲地支为冲空候选；须结合日月旺衰与动静判断。"]);
 }
 return {ruleVersion:"liuyao-response-timing-candidates-v1",signals,limitations:[
  "此层只生成地支应期信号，不计算具体公历日期，也不承诺某日必然应验。",
  "必须先正确选定用神；用神多现、伏神、飞伏、旺衰及事项类型会改变应期判断。",
  "六合、六冲、旬空的作用须结合月破、日破、动变、入墓、进退神及流派规则。",
  "精确应期还需历法日期映射与候选排序层，不能将单一信号直接当作预测结果。"
 ]};
}
