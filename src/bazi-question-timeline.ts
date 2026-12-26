import type { BaziAnalysisReport } from "./bazi-analysis";
import { analyzeBaziAnnualFlowAtLocalTime, type BaziAnnualFlowReport } from "./bazi-annual-flow";
export interface BaziQuestionTimelinePoint { year:number; annual:BaziAnnualFlowReport; summary:string[]; }
export interface BaziQuestionTimelineReport { startYear:number; endYear:number; points:BaziQuestionTimelinePoint[]; warnings:string[]; ruleVersion:"bazi-question-timeline-v1"; }
/** Compares each requested year against the same natal chart and its luck-cycle clock. */
export function buildBaziQuestionTimeline(input:{natal:BaziAnalysisReport;birthDate:string;startYear:number;endYear:number;timezoneOffsetMinutes:number}):BaziQuestionTimelineReport {
 const {startYear,endYear}=input;
 if(!Number.isInteger(startYear)||!Number.isInteger(endYear)||startYear<1800||endYear>2200||endYear<startYear||endYear-startYear>9) throw new Error("时间轴须为 1800–2200 年内连续 1 至 10 年。");
 const points:BaziQuestionTimelinePoint[]=[];
 for(let year=startYear;year<=endYear;year++){
  const annual=analyzeBaziAnnualFlowAtLocalTime(input.natal,year+"-06-30T12:00",input.timezoneOffsetMinutes,input.natal.luckCycles,input.birthDate);
  points.push({year,annual,summary:[...annual.synthesis,...(annual.activeLuckCycle?["对应大运："+annual.activeLuckCycle.pillar+"（第"+annual.activeLuckCycle.index+"步）"]:[])]});
 }
 return {startYear,endYear,points,warnings:["每年以 6 月 30 日作为年度比较锚点，流年仍按立春自动切换；这不是全年逐月预测。","交节临界、低精度离线节气、历史时区及实际交运时间仍须权威历表复核。","岁运接触关系不等于吉凶或必然事件；须结合用户现实目标与可验证资料。"],ruleVersion:"bazi-question-timeline-v1"};
}
