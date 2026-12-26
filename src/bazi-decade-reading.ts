import { auditBaziFlowTriggers, type BaziFlowTriggerAudit } from "./bazi-flow-trigger-audit";
import type { BaziAnalysisReport } from "./bazi-analysis";
import type { BaZiLuckCycleReport } from "./bazi-luck-cycles";
import { tenGod, HIDDEN_STEMS } from "./bazi-foundation";
import { branchPairRelations } from "./five-elements";
import type { Branch, Stem } from "./five-elements";

export interface BaziDecadeReading {
  index:number;
  pillar:string;
  startAgeYears:number;
  endAgeYears:number;
  startAtLocal?:string;
  endAtLocal?:string;
  stemTenGod:string;
  branchTenGods:string[];
  natalInteractions:Array<{pillar:string;branch:Branch;relations:string[]}>;
  triggerAudit:BaziFlowTriggerAudit;
  themes:string[];
  cautions:string[];
  boundary:string;
}
export interface BaziDecadeReport {
  direction:string;
  cycles:BaziDecadeReading[];
  warnings:string[];
  ruleVersion:"bazi-decade-reading-v2";
}
/** Interprets the ten-god theme and branch contacts of each decade without predicting events. */
export function interpretBaziDecades(report:BaziAnalysisReport,luck:BaZiLuckCycleReport):BaziDecadeReport {
  const chart=report.chart;
  const keys=["year","month","day","hour"] as const;
  const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
  const cycles=luck.cycles.map(cycle=>{
    const stem=cycle.stem as Stem, branch=cycle.branch as Branch;
    const god=tenGod(chart.day.stem,stem);
    const branchGods=HIDDEN_STEMS[branch].map(x=>x.stem+"（"+tenGod(chart.day.stem,x.stem)+"）");
    const natalInteractions=keys.flatMap(key=>{
      const natal=chart[key].branch as Branch;
      const relations=branchPairRelations(natal,branch);
      return relations.length?[{pillar:labels[key],branch:natal,relations}]:[];
    });
    const themes:string[]=[];
    if(["正印","偏印"].includes(god)) themes.push("学习、专业积累、资源支持与思考方式成为重要主题。");
    if(["比肩","劫财"].includes(god)) themes.push("自主性、同辈关系、合作竞争与资源边界值得关注。");
    if(["食神","伤官"].includes(god)) themes.push("技能输出、表达、创新与成果转化成为重要主题。");
    if(["正财","偏财"].includes(god)) themes.push("收入结构、市场机会、经营资源与财务纪律成为重要主题。");
    if(["正官","七杀"].includes(god)) themes.push("职位责任、制度压力、竞争挑战与管理能力成为重要主题。");
    if(natalInteractions.some(x=>x.relations.includes("六冲"))) themes.push("大运地支与原局出现冲的结构线索，阶段安排或环境变化值得留意，但不等于必有变故。");
    if(natalInteractions.some(x=>x.relations.includes("六合"))) themes.push("大运地支与原局出现合的结构线索，合作、牵连或资源整合值得观察，但不等于必然成事。");
    if(natalInteractions.some(x=>x.relations.includes("三刑")||x.relations.includes("六害")||x.relations.includes("六破"))) themes.push("出现刑害破关系候选，宜留意沟通、规则和边界，不可单凭关系标签断凶。");
    return {
      index:cycle.index,pillar:stem+branch,startAgeYears:cycle.startAgeYears,endAgeYears:cycle.endAgeYears,...(cycle.startAtLocal?{startAtLocal:cycle.startAtLocal}:{}),...(cycle.endAtLocal?{endAtLocal:cycle.endAtLocal}:{}),
      stemTenGod:god,branchTenGods:branchGods,natalInteractions,triggerAudit:auditBaziFlowTriggers(report,{stem,branch,name:"第"+cycle.index+"步大运"}),
      themes:themes.length?themes:["此运主要看天干"+god+"及地支藏干"+branchGods.join("、")+"的组合主题。"],
      cautions:["大运干支须与原局月令、日主旺衰、格局、调候和流年共同判断。","本层只给十神主题和干支关系，不判定财富、婚姻、健康或事件必然发生。"],
      boundary:cycle.startAtLocal?"交运当地时间为按三日折一岁推算的近似值；节气与时区精度不足时，边界日期仍须复核。":"大运开始年龄按输入的起运年龄推排；当前未提供可用交运日期。",
    };
  });
  return {direction:luck.direction,cycles,warnings:[
    "大运十神是阶段主题，不是吉凶标签；同一十神在不同命局中作用可能相反。",
    "刑冲合害需结合力量、位置、成化条件与流年触发，不作单点断事。"
  ],ruleVersion:"bazi-decade-reading-v2"};
}
