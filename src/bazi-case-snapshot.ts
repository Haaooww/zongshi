import type { BaziAnalysisReport } from "./bazi-analysis";
import type { BaziMasterReading } from "./bazi-master-engine";
import type { TrueSolarTimeReport } from "./bazi-true-solar-time";

export interface BaziCaseSnapshot {
  schemaVersion:1;
  id:string;
  createdAt:string;
  birth:{date:string;time:string;timezoneOffsetMinutes:number;longitudeDegrees?:number;placeLabel?:string;timeBasis:"civil"|"true-solar";dayBoundary:"midnight"|"zi-hour";sex:"男"|"女"};
  solarTerms:{lichunAt:string;previousJie:{name:string;at:string;monthBranch:string};nextJie:{name:string;at:string;monthBranch:string};source:"offline-ephemeris"|"manual-verified"|"manual-input"};
  trueSolarTime?:Pick<TrueSolarTimeReport,"solarDate"|"solarTime"|"totalCorrectionMinutes"|"ruleVersion">;
  chart:{year:string;month:string;day:string;hour:string;dayMaster:string;effectiveDayDate:string};
  rules:{fourPillars:string;analysis:string;master:string;startAge:string;luckCycles?:string;decade:string;annual:string;monthly:string;daily:string;naYin:string;shenSha:string;domainAudit:string;monthCommander?:string};
  startAgeYears:number;
  startAtLocal?:string;
  monthCommander?:{stem:string;role:string;tenGod:string;source:string;profileId?:string;elapsedHours?:number};
  masterSummary:{headline:string;strength:string;usefulDirection:string;favourableCandidates:string[];limitations:string[]};
  canonicalInputJson:string;
}
function validIso(value:string):boolean { return !Number.isNaN(Date.parse(value)); }
/** Immutable pre-registration snapshot for local-only case tracking and future blind backtests. */
export function createBaziCaseSnapshot(input:{
  id:string;createdAt:string;birthDate:string;birthTime:string;timezoneOffsetMinutes:number;longitudeDegrees?:number;
  placeLabel?:string;timeBasis:"civil"|"true-solar";dayBoundary:"midnight"|"zi-hour";sex:"男"|"女";
  solarTerms:{lichunAt:string;previousJie:{name:string;at:string;monthBranch:string};nextJie:{name:string;at:string;monthBranch:string};source:"offline-ephemeris"|"manual-verified"|"manual-input"};trueSolarTime?:TrueSolarTimeReport;analysis:BaziAnalysisReport;master:BaziMasterReading;startAgeYears:number;startAtLocal?:string;
}):BaziCaseSnapshot {
  if(!input.id.trim()||!validIso(input.createdAt)) throw new Error("八字案例编号或创建时间无效");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(input.birthDate)||!/^\d{2}:\d{2}$/.test(input.birthTime)) throw new Error("出生日期或时间格式无效");
  if(!Number.isInteger(input.timezoneOffsetMinutes)||Math.abs(input.timezoneOffsetMinutes)>840) throw new Error("时区偏移无效");
  if(input.longitudeDegrees!==undefined&&(!Number.isFinite(input.longitudeDegrees)||input.longitudeDegrees < -180||input.longitudeDegrees>180)) throw new Error("出生经度无效");
  if(!Number.isFinite(input.startAgeYears)||input.startAgeYears<0||input.startAgeYears>120) throw new Error("起运年龄无效");
  if(input.startAtLocal!==undefined&&!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input.startAtLocal)) throw new Error("交运当地时间格式无效");
  const birth={date:input.birthDate,time:input.birthTime,timezoneOffsetMinutes:input.timezoneOffsetMinutes,...(input.longitudeDegrees!==undefined?{longitudeDegrees:input.longitudeDegrees}:{}),...(input.placeLabel?{placeLabel:input.placeLabel}:{}),timeBasis:input.timeBasis,dayBoundary:input.dayBoundary,sex:input.sex};
  const monthCommander=input.master.monthCommander?{stem:input.master.monthCommander.commanderStem,role:input.master.monthCommander.commanderRole,tenGod:input.master.monthCommander.commanderTenGod,source:input.master.monthCommander.sourceLabel,...("profileId" in input.master.monthCommander?{profileId:input.master.monthCommander.profileId,elapsedHours:input.master.monthCommander.elapsedHours}:{})}:undefined;
  const ruleVersions={fourPillars:input.analysis.chart.ruleVersion,analysis:input.analysis.ruleVersion,master:input.master.version,startAge:"bazi-start-age-three-days-one-year-v2",...(input.analysis.luckCycles?{luckCycles:input.analysis.luckCycles.ruleVersion}:{}),decade:"bazi-decade-reading-v2",annual:"bazi-annual-flow-interaction-v2",monthly:"bazi-monthly-flow-solar-jie-v1",daily:"bazi-daily-flow-local-day-v1",naYin:input.master.naYin.ruleVersion,shenSha:input.master.shenSha.ruleVersion,domainAudit:input.master.domainAudit.ruleVersion,...(input.master.monthCommander?{monthCommander:input.master.monthCommander.ruleVersion}:{})};
  const canonicalInputJson=JSON.stringify({birth,solarTerms:input.solarTerms,chart:input.analysis.chart,ruleVersions,startAgeYears:input.startAgeYears,startAtLocal:input.startAtLocal,monthCommander});
  return {
    schemaVersion:1,id:input.id,createdAt:input.createdAt,birth,
    solarTerms:input.solarTerms,
    ...(input.trueSolarTime?{trueSolarTime:{solarDate:input.trueSolarTime.solarDate,solarTime:input.trueSolarTime.solarTime,totalCorrectionMinutes:input.trueSolarTime.totalCorrectionMinutes,ruleVersion:input.trueSolarTime.ruleVersion}}:{}),
    chart:{year:input.analysis.chart.year.ganzhi,month:input.analysis.chart.month.ganzhi,day:input.analysis.chart.day.ganzhi,hour:input.analysis.chart.hour.ganzhi,dayMaster:input.analysis.dayMaster,effectiveDayDate:input.analysis.chart.effectiveDayDate},
    rules:ruleVersions,
    startAgeYears:input.startAgeYears,...(input.startAtLocal?{startAtLocal:input.startAtLocal}:{}),...(monthCommander?{monthCommander}:{}),
    masterSummary:{headline:input.master.headline,strength:input.master.strength.conclusion,usefulDirection:input.master.usefulElements.primaryDirection,favourableCandidates:[...input.master.usefulElements.favourableCandidates],limitations:[...input.master.limitations]},
    canonicalInputJson
  };
}
