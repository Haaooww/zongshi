import { calculateAdjacentJieForBirth } from "./bazi-solar-terms";
import type { BaziAnalysisReport } from "./bazi-analysis";
import { STEMS, BRANCHES, type Stem, type Branch } from "./five-elements";
import { tenGod, HIDDEN_STEMS } from "./bazi-foundation";
import { branchPairRelations } from "./five-elements";
import { stemPairRelation } from "./bazi-stem-relations";
import { auditBaziFlowTriggers, type BaziFlowTriggerAudit } from "./bazi-flow-trigger-audit";
import type { BaZiLuckCycleReport } from "./bazi-luck-cycles";

export interface BaziAnnualFlowReport {
  year: number;
  effectiveYear:number;
  yearPillar: string;
  stem: Stem;
  branch: Branch;
  tenGod: string;
  branchInteractions: Array<{natalPillar:string;branch:Branch;relations:string[]}>;
  stemInteractions: Array<{natalPillar:string;stem:Stem;relation:string;traditionalElement:string}>;
  hiddenTenGods: string[];
  decadeContext: string;
  activeLuckCycle?: {index:number;pillar:string;startAgeYears:number;endAgeYears:number;startAt?:string;endAt?:string;tenGod:string;yearLuckRelation:string[]};
  triggerAudit: BaziFlowTriggerAudit;
  synthesis: string[];
  warnings: string[];
  ruleVersion: "bazi-annual-flow-interaction-v2";
}
export function analyzeBaziAnnualFlow(report:BaziAnalysisReport, year:number, luckCycles?:BaZiLuckCycleReport, birthDate?:string, afterLichun=true, targetAt?:string, targetAtLocal?:string):BaziAnnualFlowReport {
  if(!Number.isInteger(year)||year<1||year>9999) throw new Error("流年年份无效");
  const chart=report.chart;
  // The year pillar changes at Lichun. Caller explicitly selects whether the target date is before Lichun.
  const effectiveYear=afterLichun?year:year-1;
  const stemIndex=((effectiveYear-4)%60+60)%60%10;
  const branchIndex=((effectiveYear-4)%60+60)%60%12;
  const stem=STEMS[stemIndex] as Stem, branch=BRANCHES[branchIndex] as Branch;
  const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
  const keys=["year","month","day","hour"] as const;
  const branchInteractions=[] as BaziAnnualFlowReport["branchInteractions"];
  const stemInteractions=[] as BaziAnnualFlowReport["stemInteractions"];
  for(const key of keys) {
    const p=chart[key];
    const relations=branchPairRelations(p.branch,branch);
    if(relations.length) branchInteractions.push({natalPillar:labels[key],branch:p.branch,relations});
    const combine=stemPairRelation(p.stem,stem);
    if(combine) stemInteractions.push({natalPillar:labels[key],stem:p.stem,relation:combine.relation,traditionalElement:combine.traditionalTransformationElement});
  }
  const hiddenTenGods=HIDDEN_STEMS[branch].map(x=>x.stem+"（"+tenGod(chart.day.stem,x.stem)+"）");
  let activeLuckCycle:BaziAnnualFlowReport["activeLuckCycle"];
  if(luckCycles&&targetAtLocal&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(targetAtLocal)&&luckCycles.cycles.some(x=>x.startAtLocal&&x.endAtLocal)) {
    const cycle=luckCycles.cycles.find(x=>x.startAtLocal&&x.endAtLocal&&targetAtLocal>=x.startAtLocal&&targetAtLocal<x.endAtLocal);
    if(cycle) {
      const luckBranch=cycle.branch as Branch, luckStem=cycle.stem as Stem;
      const links=branchPairRelations(luckBranch,branch), stemLink=stemPairRelation(luckStem,stem);
      const yearLuckRelation:string[]=[];
      if(links.length) yearLuckRelation.push("流年地支与大运地支："+links.join("、"));
      if(stemLink) yearLuckRelation.push("流年天干与大运天干形成五合候选（传统化"+stemLink.traditionalTransformationElement+"，未判合化）");
      if(luckBranch===branch&&luckStem===stem) yearLuckRelation.push("岁运并临候选：流年干支与大运干支相同");
      activeLuckCycle={index:cycle.index,pillar:luckStem+luckBranch,startAgeYears:cycle.startAgeYears,endAgeYears:cycle.endAgeYears,...(cycle.startAtLocal?{startAt:cycle.startAtLocal}:{}),...(cycle.endAtLocal?{endAt:cycle.endAtLocal}:{}),tenGod:tenGod(chart.day.stem,luckStem),yearLuckRelation:yearLuckRelation.length?yearLuckRelation:["当前未触发已编码的大运流年直接关系"]};
    }
  }
  if(luckCycles&&!activeLuckCycle&&targetAt&&Number.isFinite(Date.parse(targetAt))&&/(Z|[+-]\d{2}:\d{2})$/.test(targetAt)&&luckCycles.cycles.some(x=>x.startAt&&x.endAt)) {
    const targetMs=Date.parse(targetAt);
    const cycle=luckCycles.cycles.find(x=>x.startAt&&x.endAt&&targetMs>=Date.parse(x.startAt)&&targetMs<Date.parse(x.endAt));
    if(cycle) {
      const luckBranch=cycle.branch as Branch, luckStem=cycle.stem as Stem;
      const links=branchPairRelations(luckBranch,branch), stemLink=stemPairRelation(luckStem,stem);
      const yearLuckRelation:string[]=[];
      if(links.length) yearLuckRelation.push("流年地支与大运地支："+links.join("、"));
      if(stemLink) yearLuckRelation.push("流年天干与大运天干形成五合候选（传统化"+stemLink.traditionalTransformationElement+"，未判合化）");
      if(luckBranch===branch&&luckStem===stem) yearLuckRelation.push("岁运并临候选：流年干支与大运干支相同");
      activeLuckCycle={index:cycle.index,pillar:luckStem+luckBranch,startAgeYears:cycle.startAgeYears,endAgeYears:cycle.endAgeYears,...(cycle.startAt?{startAt:cycle.startAt}:{}),...(cycle.endAt?{endAt:cycle.endAt}:{}),tenGod:tenGod(chart.day.stem,luckStem),yearLuckRelation:yearLuckRelation.length?yearLuckRelation:["当前未触发已编码的大运流年直接关系"]};
    }
  }
  if(luckCycles&&!activeLuckCycle&&!(targetAtLocal&&luckCycles.cycles.some(x=>x.startAtLocal&&x.endAtLocal))&&!(targetAt&&luckCycles.cycles.some(x=>x.startAt&&x.endAt))&&birthDate&&/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    const birthYear=Number(birthDate.slice(0,4));
    const approximateAge=effectiveYear-birthYear;
    const cycle=luckCycles.cycles.find(x=>approximateAge>=x.startAgeYears&&approximateAge<x.endAgeYears);
    if(cycle) {
      const luckBranch=cycle.branch as Branch;
      const luckStem=cycle.stem as Stem;
      const links=branchPairRelations(luckBranch,branch);
      const stemLink=stemPairRelation(luckStem,stem);
      const yearLuckRelation:string[]=[];
      if(links.length) yearLuckRelation.push("流年地支与大运地支："+links.join("、"));
      if(stemLink) yearLuckRelation.push("流年天干与大运天干形成五合候选（传统化"+stemLink.traditionalTransformationElement+"，未判合化）");
      if(luckBranch===branch&&luckStem===stem) yearLuckRelation.push("岁运并临候选：流年干支与大运干支相同");
      activeLuckCycle={index:cycle.index,pillar:luckStem+luckBranch,startAgeYears:cycle.startAgeYears,endAgeYears:cycle.endAgeYears,...(cycle.startAt?{startAt:cycle.startAt}:{}),...(cycle.endAt?{endAt:cycle.endAt}:{}),tenGod:tenGod(chart.day.stem,luckStem),yearLuckRelation:yearLuckRelation.length?yearLuckRelation:["当前未触发已编码的大运流年直接关系"]};
    }
  }
  const triggerAudit=auditBaziFlowTriggers(report,activeLuckCycle?{stem:activeLuckCycle.pillar[0] as Stem,branch:activeLuckCycle.pillar[1] as Branch,name:"大运"}:undefined,{stem,branch,name:"流年"});
  const decadeContext=activeLuckCycle?(activeLuckCycle.startAt?"按交运时刻定位为第":"按出生年份粗略定位为第")+activeLuckCycle.index+"步大运"+activeLuckCycle.pillar+"。":luckCycles?"已提供大运，但目标日期未能定位当前大运。":"尚未提供大运资料，不判断岁运并临。";
  return {
    year,effectiveYear,yearPillar:stem+branch,stem,branch,tenGod:tenGod(chart.day.stem,stem),
    branchInteractions,stemInteractions,hiddenTenGods,decadeContext,...(activeLuckCycle?{activeLuckCycle}:{}),triggerAudit,
    synthesis:[
      "流年天干"+stem+"对日主"+chart.day.stem+"为"+tenGod(chart.day.stem,stem)+"，属于年度主题线索，不是单独吉凶。",
      branchInteractions.length?"流年地支与命局出现："+branchInteractions.map(x=>x.natalPillar+x.branch+"有"+x.relations.join("、")).join("；")+"。":"流年地支未与四柱地支触发当前已编码的直接关系。",
      stemInteractions.length?"天干出现五合候选："+stemInteractions.map(x=>x.natalPillar+x.stem+"与流年"+stem+"合，传统化"+x.traditionalElement).join("；")+"。合不等于化。":"当前未见天干五合候选。",
      "流年地支藏干十神："+hiddenTenGods.join("、")+"。",
      ...triggerAudit.interpretation,
      activeLuckCycle?"当前大运："+activeLuckCycle.pillar+"；大运流年关系："+activeLuckCycle.yearLuckRelation.join("；")+"。":decadeContext
    ],
    warnings:[
      "直接调用基础函数时，afterLichun 由调用方指定；使用日期入口时会自动比较目标时刻与当年立春。",
      "若提供 targetAtLocal 且大运表含 startAtLocal/endAtLocal，则按同一出生地点民用时间定位；也可提供带时区的 targetAt 与 startAt/endAt。旧数据未含交运时刻时仍使用出生年份估算，仅供粗略参考。",
      "已加入大运、流年与原局的直接干支触发审计；更完整的反吟、刑害破、应事时间及多层力量裁定仍需后续完善。",
      "五合、刑冲合害只列关系候选，不据此断定事件吉凶或必然发生。"
    ],
    ruleVersion:"bazi-annual-flow-interaction-v2"
  };
}

/**
 * Date-driven annual-flow entry point. It determines the target year's
 * Lichun boundary from the selected timezone offset instead of assuming
 * every date entered belongs to the post-Lichun year.
 */
export function analyzeBaziAnnualFlowAtLocalTime(
 report:BaziAnalysisReport,
 targetAtLocal:string,
 timezoneOffsetMinutes:number,
 luckCycles?:BaZiLuckCycleReport,
 birthDate?:string
):BaziAnnualFlowReport {
 const match=/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(targetAtLocal);
 if(!match) throw new Error("流年目标时刻必须为 YYYY-MM-DDTHH:mm");
 const solar=calculateAdjacentJieForBirth({date:match[1],time:match[2],timezoneOffsetMinutes});
 const afterLichun=targetAtLocal>=solar.lichun.at;
 const year=Number(match[1].slice(0,4));
 const result=analyzeBaziAnnualFlow(report,year,luckCycles,birthDate,afterLichun,undefined,targetAtLocal);
 return {
  ...result,
  synthesis:[...result.synthesis,"流年按目标时刻与当年立春交节比较确定："+(afterLichun?"已过立春，采用当年干支。":"尚未立春，仍采用上一年干支。")],
  warnings:[...result.warnings,...solar.warnings,"目标日期的流年干支按离线低精度节气近似确定；立春临界时刻必须用权威历表复核。"]
 };
}
