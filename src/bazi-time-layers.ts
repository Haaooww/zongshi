import type { BaziAnalysisReport } from "./bazi-analysis";
import { analyzeBaziAnnualFlowAtLocalTime, type BaziAnnualFlowReport } from "./bazi-annual-flow";
import { analyzeBaziMonthlyFlow, type BaziMonthlyFlowReport } from "./bazi-monthly-flow";
import { analyzeBaziDailyFlow, type BaziDailyFlowReport } from "./bazi-daily-flow";
import { buildBaziTemporalStack, type BaziTemporalStackReport } from "./bazi-temporal-stack";
import type { BaziTemporalPillar } from "./bazi-temporal-stack";

export interface BaziTimeLayersInput {
 natal:BaziAnalysisReport;
 birthDate?:string;
 targetDate:string;
 targetTime:string;
 timezoneOffsetMinutes:number;
 dayBoundary:"midnight"|"zi-hour";
 useTrueSolarTime?:boolean;
 longitudeDegrees?:number;
}
export interface BaziTimeLayersReport {
 targetDate:string;
 targetTime:string;
 annual:BaziAnnualFlowReport;
 monthly:BaziMonthlyFlowReport;
 daily:BaziDailyFlowReport;
 temporalStack:BaziTemporalStackReport;
 warnings:string[];
 ruleVersion:"bazi-time-layers-one-action-v1";
}
/** One-action orchestration for annual/monthly/daily layers and their shared timeline. */
export function analyzeBaziTimeLayers(input:BaziTimeLayersInput):BaziTimeLayersReport {
 if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(input.targetDate)||!/^\\d{2}:\\d{2}$/.test(input.targetTime)) throw new Error("目标日期或时间格式无效");
 if(!Number.isInteger(input.timezoneOffsetMinutes)||Math.abs(input.timezoneOffsetMinutes)>840) throw new Error("目标时区偏移无效");
 if(input.useTrueSolarTime&&(!Number.isFinite(input.longitudeDegrees)||input.longitudeDegrees! < -180||input.longitudeDegrees! > 180)) throw new Error("启用真太阳时必须提供有效经度");
 const targetAtLocal=input.targetDate+"T"+input.targetTime;
 const annual=analyzeBaziAnnualFlowAtLocalTime(input.natal,targetAtLocal,input.timezoneOffsetMinutes,input.natal.luckCycles,input.birthDate);
 const monthly=analyzeBaziMonthlyFlow({natal:input.natal,date:input.targetDate,time:input.targetTime,timezoneOffsetMinutes:input.timezoneOffsetMinutes,dayBoundary:input.dayBoundary});
 const daily=analyzeBaziDailyFlow({natal:input.natal,date:input.targetDate,time:input.targetTime,dayBoundary:input.dayBoundary,useTrueSolarTime:input.useTrueSolarTime,longitudeDegrees:input.longitudeDegrees,timezoneOffsetMinutes:input.timezoneOffsetMinutes});
 const flows:BaziTemporalPillar[]=[];
 const derivedYearPillar=daily.yearPillar||monthly.yearPillar;
 const annualAligned=derivedYearPillar?annual.yearPillar===derivedYearPillar:annual.year===Number(input.targetDate.slice(0,4));
 if(annualAligned&&annual.activeLuckCycle) flows.push({name:"大运",stem:annual.activeLuckCycle.pillar[0] as BaziTemporalPillar["stem"],branch:annual.activeLuckCycle.pillar[1] as BaziTemporalPillar["branch"]});
 if(annualAligned) flows.push({name:"流年",stem:annual.yearPillar[0] as BaziTemporalPillar["stem"],branch:annual.yearPillar[1] as BaziTemporalPillar["branch"]});
 flows.push({name:"流月",stem:monthly.monthPillar[0] as BaziTemporalPillar["stem"],branch:monthly.monthPillar[1] as BaziTemporalPillar["branch"]});
 flows.push({name:"流日",stem:daily.dayPillar[0] as BaziTemporalPillar["stem"],branch:daily.dayPillar[1] as BaziTemporalPillar["branch"]});
 const temporalStack=buildBaziTemporalStack({natal:input.natal,flows});
 return {targetDate:input.targetDate,targetTime:input.targetTime,annual,monthly,daily,temporalStack,warnings:[...annual.warnings,...monthly.warnings,...daily.warnings,...temporalStack.warnings],ruleVersion:"bazi-time-layers-one-action-v1"};
}
