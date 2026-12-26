import type { BaziAnalysisReport } from "./bazi-analysis";
import type { BaziMasterReading } from "./bazi-master-engine";
export interface BaziCompatibilityReport {
 summary:string;
 commonThemes:string[];
 differences:string[];
 interactionNotes:string[];
 realityChecks:string[];
 boundaries:string[];
 ruleVersion:"bazi-compatibility-evidence-v1";
}
/** A cautious two-chart comparison: no marriage score, fate verdict, or deterministic label. */
export function compareBaziCharts(a:BaziAnalysisReport,am:BaziMasterReading,b:BaziAnalysisReport,bm:BaziMasterReading):BaziCompatibilityReport {
 const pillarsA=[a.chart.year,a.chart.month,a.chart.day,a.chart.hour];
 const pillarsB=[b.chart.year,b.chart.month,b.chart.day,b.chart.hour];
 const sharedElements=am.dayMaster.element===bm.dayMaster.element?["双方日主五行同属"+am.dayMaster.element]:[];
 const sharedStrength=am.strength.conclusion===bm.strength.conclusion?["双方旺衰审查均为："+am.strength.conclusion]:[];
 const domains=["事业","财务","感情婚姻","学习能力","家庭人际"] as const;
 const differences=domains.flatMap(domain=>{
  const x=am.domains.find(d=>d.domain===domain),y=bm.domains.find(d=>d.domain===domain);
  return x&&y&&x.headline!==y.headline?[domain+"：甲方「"+x.headline+"」；乙方「"+y.headline+"」。"]: [];
 });
 const sameBranches=pillarsA.flatMap((x,i)=>pillarsB.map((y,j)=>x.branch===y.branch?["甲方"+["年","月","日","时"][i]+"支与乙方"+["年","月","日","时"][j]+"支同为"+x.branch]:[])).flat();
 const sameStems=pillarsA.flatMap((x,i)=>pillarsB.map((y,j)=>x.stem===y.stem?["甲方"+["年","月","日","时"][i]+"干与乙方"+["年","月","日","时"][j]+"干同为"+x.stem]:[])).flat();
 return {summary:"双人比较已完成基础结构对照。它用于提出沟通与协作议题，不给关系打分，也不判断是否注定在一起。",
 commonThemes:[...sharedElements,...sharedStrength],
 differences: differences.length?differences:["当前专题摘要未显示明显差异；这不代表双方完全相同。"],
 interactionNotes:[...sameStems,...sameBranches].slice(0,16),
 realityChecks:["双方各自的真实需求、沟通方式、价值观与边界是什么？","涉及婚姻、合作或财务安排时，是否已明确责任、资源、决策权与退出机制？","不要用出生资料替代双方同意、现实行为和长期观察。"],
 boundaries:["须由双方知情同意提供出生资料；出生时辰不确定时应分别保留候选盘。","本模块只比较相同干支与现有专题摘要，不是完整合婚门派算法，不计算所谓匹配率。","未处理双方日柱关系、合冲刑害全套门派权重前，不作婚姻成败或合作成败判断。"] ,
 ruleVersion:"bazi-compatibility-evidence-v1"};
}
