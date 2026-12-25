import type { BaziAnalysisReport } from "./bazi-analysis";
import { STEMS, BRANCHES, STEM_ELEMENT, type Stem, type Branch } from "./five-elements";
import { tenGod, HIDDEN_STEMS } from "./bazi-foundation";
import { branchPairRelations } from "./five-elements";
import { stemPairRelation } from "./bazi-stem-relations";
import type { BaZiLuckCycleReport } from "./bazi-luck-cycles";

export interface BaziAnnualFlowReport {
  year: number;
  yearPillar: string;
  stem: Stem;
  branch: Branch;
  tenGod: string;
  branchInteractions: Array<{natalPillar:string;branch:Branch;relations:string[]}>;
  stemInteractions: Array<{natalPillar:string;stem:Stem;relation:string;traditionalElement:string}>;
  hiddenTenGods: string[];
  decadeContext: string;
  synthesis: string[];
  warnings: string[];
  ruleVersion: "bazi-annual-flow-interaction-v1";
}
export function analyzeBaziAnnualFlow(report:BaziAnalysisReport, year:number, luckCycles?:BaZiLuckCycleReport):BaziAnnualFlowReport {
  if(!Number.isInteger(year)||year<1||year>9999) throw new Error("流年年份无效");
  const chart=report.chart;
  // The year pillar changes at Lichun. Caller explicitly selects whether the target date is before Lichun.
  const stemIndex=((year-4)%60+60)%60%10;
  const branchIndex=((year-4)%60+60)%60%12;
  const stem=STEMS[stemIndex] as Stem, branch=BRANCHES[branchIndex] as Branch;
  const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
  const keys=["year","month","day","hour"] as const;
  const branchInteractions=[] as BaziAnnualFlowReport["branchInteractions"];
  const stemInteractions=[] as BaziAnnualFlowReport["stemInteractions"];
  for(const key of keys) {
    const p=chart[key];
    const relations=branchPairRelations(p.branch,branch);
    if(relations.length) branchInteractions.push({natalPillar:labels[key],branch:p.branch,relations:relations.map(x=>x.relation)});
    const combine=stemPairRelation(p.stem,stem);
    if(combine) stemInteractions.push({natalPillar:labels[key],stem:p.stem,relation:combine.relation,traditionalElement:combine.traditionalTransformationElement});
  }
  const hiddenTenGods=HIDDEN_STEMS[branch].map(x=>x.stem+"（"+tenGod(chart.day.stem,x.stem)+"）");
  const matching=luckCycles?.cycles.find(x=>year>=Math.floor(report.chart.year.ganzhi.length*0+x.startAgeYears)&&false);
  const decadeContext=luckCycles?"已提供大运序列；需结合实际出生日期与交运日期才能准确定位当前大运。":"尚未提供大运资料，不判断岁运并临。";
  return {
    year,yearPillar:stem+branch,stem,branch,tenGod:tenGod(chart.day.stem,stem),
    branchInteractions,stemInteractions,hiddenTenGods,decadeContext,
    synthesis:[
      "流年天干"+stem+"对日主"+chart.day.stem+"为"+tenGod(chart.day.stem,stem)+"，属于年度主题线索，不是单独吉凶。",
      branchInteractions.length?"流年地支与命局出现："+branchInteractions.map(x=>x.natalPillar+x.branch+"有"+x.relations.join("、")).join("；")+"。":"流年地支未与四柱地支触发当前已编码的直接关系。",
      stemInteractions.length?"天干出现五合候选："+stemInteractions.map(x=>x.natalPillar+x.stem+"与流年"+stem+"合，传统化"+x.traditionalElement).join("；")+"。合不等于化。":"当前未见天干五合候选。",
      "流年地支藏干十神："+hiddenTenGods.join("、")+"。"
    ],
    warnings:[
      "本函数按公历年份推算立春后的流年干支；若目标日期在立春之前，应传入前一年的流年年份。",
      "未自动计算流年与大运交互的全部刑冲合害、伏吟反吟、岁运并临与应事时间。",
      "五合、刑冲合害只列关系候选，不据此断定事件吉凶或必然发生。"
    ],
    ruleVersion:"bazi-annual-flow-interaction-v1"
  };
}
