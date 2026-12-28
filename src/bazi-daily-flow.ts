import { calculateTrueSolarTime } from "./bazi-true-solar-time";
import { calculateAdjacentJieForBirth } from "./bazi-solar-terms";
import { calculateBaziFourPillars } from "./bazi-four-pillars";
import type { BaziAnalysisReport } from "./bazi-analysis";
import { calculateDayGanzhiAtLocalTime } from "./ganzhi-local-time";
import { tenGod, HIDDEN_STEMS } from "./bazi-foundation";
import { branchPairRelations } from "./five-elements";
import { stemPairRelation } from "./bazi-stem-relations";
import { auditBaziFlowTriggers, type BaziFlowTriggerAudit } from "./bazi-flow-trigger-audit";
import type { Branch } from "./five-elements";

export interface BaziDailyFlowReport {
  date:string;
  time:string;
  effectiveDate:string;
  effectiveTime:string;
  dayPillar:string;
  yearPillar?:string;
  monthPillar?:string;
  dayStemTenGod:string;
  dayBranchTenGods:string[];
  dayBoundary:string;
  voidBranches:[string,string];
  natalVoidContacts:string[];
  natalContacts:Array<{pillar:string;branch:Branch;relations:string[]}>;
  stemCombinations:Array<{pillar:string;stem:string;transformationCandidate:string}>;
  triggerAudit:BaziFlowTriggerAudit;
  synthesis:string[];
  warnings:string[];
  ruleVersion:"bazi-daily-flow-local-day-v1";
}
/** Day-flow overlay using explicit midnight/zi-hour convention. */
export function analyzeBaziDailyFlow(input:{
  natal:BaziAnalysisReport;
  date:string;
  time:string;
  dayBoundary?:"midnight"|"zi-hour";
  useTrueSolarTime?:boolean;
  longitudeDegrees?:number;
  timezoneOffsetMinutes?:number;
}):BaziDailyFlowReport {
  if(input.useTrueSolarTime&&(input.longitudeDegrees===undefined||input.timezoneOffsetMinutes===undefined)) throw new Error("启用真太阳时必须提供出生地经度及时区偏移");
  const solar=input.useTrueSolarTime?calculateTrueSolarTime({date:input.date,time:input.time,longitudeDegrees:input.longitudeDegrees!,timezoneOffsetMinutes:input.timezoneOffsetMinutes!}):undefined;
  const effectiveDate=solar?.solarDate??input.date, effectiveTime=solar?.solarTime??input.time;
  const day=calculateDayGanzhiAtLocalTime(effectiveDate,effectiveTime,input.dayBoundary??"midnight").dayGanzhi;
  const solarCalendar=input.timezoneOffsetMinutes===undefined?undefined:calculateAdjacentJieForBirth({date:input.date,time:input.time,timezoneOffsetMinutes:input.timezoneOffsetMinutes});
  const calendarChart=solarCalendar?calculateBaziFourPillars({
    date:effectiveDate,time:effectiveTime,solarTermComparisonAt:input.date+"T"+input.time,
    lichunAt:solarCalendar.lichun.at,
    jieBoundaries:[{at:solarCalendar.previous.at,monthBranch:solarCalendar.previous.monthBranch}],
    dayBoundary:input.dayBoundary??"midnight"
  }):undefined;
  const stem=day.stem,branch=day.branch;
  const voidBranches=day.voidBranches as [string,string];
  const keys=["year","month","day","hour"] as const;
  const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
  const natalVoidContacts=keys.filter(key=>voidBranches.includes(input.natal.chart[key].branch)).map(key=>labels[key]);
  const dayStemTenGod=tenGod(input.natal.chart.day.stem,stem);
  const dayBranchTenGods=HIDDEN_STEMS[branch].map(x=>x.stem+"（"+tenGod(input.natal.chart.day.stem,x.stem)+"）");
  const natalContacts=keys.flatMap(key=>{
    const natalBranch=input.natal.chart[key].branch as Branch;
    const relations=branchPairRelations(natalBranch,branch);
    return relations.length?[{pillar:labels[key],branch:natalBranch,relations}]:[];
  });
  const stemCombinations=keys.flatMap(key=>{
    const natalStem=input.natal.chart[key].stem;
    const relation=stemPairRelation(natalStem,stem);
    return relation?[{pillar:labels[key],stem:natalStem,transformationCandidate:relation.traditionalTransformationElement}]:[];
  });
  const triggerAudit=auditBaziFlowTriggers(input.natal,undefined,{stem,branch,name:"流日"});
  return {
    date:input.date,time:input.time,effectiveDate,effectiveTime,dayPillar:day.ganzhi,...(calendarChart?{yearPillar:calendarChart.year.ganzhi,monthPillar:calendarChart.month.ganzhi}:{}),dayStemTenGod,dayBranchTenGods,dayBoundary:input.dayBoundary??"midnight",voidBranches,natalVoidContacts,
    natalContacts,stemCombinations,triggerAudit,
    synthesis:[
      "日柱"+day.ganzhi+"；流日天干对命主为"+dayStemTenGod+"，地支藏干十神："+dayBranchTenGods.join("、")+"。",
      natalContacts.length?"流日与原局地支关系："+natalContacts.map(x=>x.pillar+x.branch+"有"+x.relations.join("、")).join("；")+"。":"流日未触发已编码的原局地支直接关系。",
      stemCombinations.length?"流日出现天干五合候选："+stemCombinations.map(x=>x.pillar+x.stem+"与"+stem+"合，传统化"+x.transformationCandidate).join("；")+"。":"流日未见天干五合候选。",
      "流日旬空为"+voidBranches.join("、")+"；命局落入流日旬空的柱位："+(natalVoidContacts.join("、")||"无")+"。旬空不等于必然落空。",
      ...triggerAudit.interpretation
    ],
    warnings:[
      solar?"流日已按输入经度与时区进行真太阳时近似修正。":"流日按当地民用时间及所选日界规则计算。",
      solarCalendar?"流年与流月柱按离线节气近似推算；立春或交节附近必须复核精确时刻。":"未提供时区偏移，当前流日报告不附流年与流月柱。",
      "流日与原局关系是当天观察线索，不是事件保证或单独吉凶结论。"
    ],
    ruleVersion:"bazi-daily-flow-local-day-v1"
  };
}
