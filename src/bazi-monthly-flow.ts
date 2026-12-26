import type { BaziAnalysisReport } from "./bazi-analysis";
import { calculateAdjacentJieForBirth } from "./bazi-solar-terms";
import { calculateBaziFourPillars } from "./bazi-four-pillars";
import { tenGod, HIDDEN_STEMS } from "./bazi-foundation";
import { branchPairRelations } from "./five-elements";
import { stemPairRelation } from "./bazi-stem-relations";
import { auditBaziFlowTriggers, type BaziFlowTriggerAudit } from "./bazi-flow-trigger-audit";
import type { Branch } from "./five-elements";

export interface BaziMonthlyFlowReport {
  date:string;
  monthPillar:string;
  yearPillar:string;
  monthStemTenGod:string;
  monthBranchTenGods:string[];
  previousJie:{name:string;at:string};
  nextJie:{name:string;at:string};
  natalContacts:Array<{pillar:string;branch:Branch;relations:string[]}>;
  stemCombinations:Array<{pillar:string;stem:string;transformationCandidate:string}>;
  triggerAudit:BaziFlowTriggerAudit;
  synthesis:string[];
  warnings:string[];
  ruleVersion:"bazi-monthly-flow-solar-jie-v1";
}
/** Derives a target month's solar-term pillar and compares it with the natal chart. */
export function analyzeBaziMonthlyFlow(input:{
  natal:BaziAnalysisReport;
  date:string;
  time:string;
  timezoneOffsetMinutes:number;
  dayBoundary?:"midnight"|"zi-hour";
}):BaziMonthlyFlowReport {
  const solar=calculateAdjacentJieForBirth({date:input.date,time:input.time,timezoneOffsetMinutes:input.timezoneOffsetMinutes});
  const flowChart=calculateBaziFourPillars({
    date:input.date,time:input.time,lichunAt:solar.lichun.at,
    jieBoundaries:[{at:solar.previous.at,monthBranch:solar.previous.monthBranch}],
    dayBoundary:input.dayBoundary??"midnight"
  });
  const month=flowChart.month;
  const monthStemTenGod=tenGod(input.natal.chart.day.stem,month.stem);
  const monthBranchTenGods=HIDDEN_STEMS[month.branch].map(x=>x.stem+"（"+tenGod(input.natal.chart.day.stem,x.stem)+"）");
  const keys=["year","month","day","hour"] as const;
  const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
  const natalContacts=keys.flatMap(key=>{
    const branch=input.natal.chart[key].branch as Branch;
    const relations=branchPairRelations(branch,month.branch);
    return relations.length?[{pillar:labels[key],branch,relations}]:[];
  });
  const stemCombinations=keys.flatMap(key=>{
    const stem=input.natal.chart[key].stem;
    const relation=stemPairRelation(stem,month.stem);
    return relation?[{pillar:labels[key],stem,transformationCandidate:relation.traditionalTransformationElement}]:[];
  });
  const triggerAudit=auditBaziFlowTriggers(input.natal,undefined,{stem:month.stem,branch:month.branch,name:"流月"});
  return {
    date:input.date,monthPillar:month.ganzhi,yearPillar:flowChart.year.ganzhi,monthStemTenGod,monthBranchTenGods,
    previousJie:{name:solar.previous.name,at:solar.previous.at},nextJie:{name:solar.next.name,at:solar.next.at},
    natalContacts,stemCombinations,triggerAudit,
    synthesis:[
      "流月"+month.ganzhi+"，天干对日主为"+monthStemTenGod+"；地支藏干十神："+monthBranchTenGods.join("、")+"。",
      natalContacts.length?"流月与原局出现地支关系："+natalContacts.map(x=>x.pillar+x.branch+"有"+x.relations.join("、")).join("；")+"。":"流月未触发当前已编码的原局地支直接关系。",
      stemCombinations.length?"流月天干出现五合候选："+stemCombinations.map(x=>x.pillar+x.stem+"与"+month.stem+"合，传统化"+x.transformationCandidate).join("；")+"。":"流月未见天干五合候选。",
      ...triggerAudit.interpretation
    ],
    warnings:[
      "流月以节气交节为界，不按公历每月一日切换；交节附近应复核精确时刻。",
      "太阳视黄经采用离线低精度近似，临界时刻须以权威天文历表复核。",
      "流月关系只列十神与干支接触，不自动断定该月吉凶或具体事件。"
    ],
    ruleVersion:"bazi-monthly-flow-solar-jie-v1"
  };
}
