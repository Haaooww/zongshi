import { STEMS, BRANCHES, STEM_ELEMENT, type Stem, type Branch, type Element } from "./five-elements";
import type { BaziAnalysisReport, BaziPillarKey } from "./bazi-analysis";

const NAYIN:readonly {name:string;element:Element}[]=[
 {name:"海中金",element:"金"},{name:"炉中火",element:"火"},{name:"大林木",element:"木"},{name:"路旁土",element:"土"},{name:"剑锋金",element:"金"},
 {name:"山头火",element:"火"},{name:"涧下水",element:"水"},{name:"城头土",element:"土"},{name:"白蜡金",element:"金"},{name:"杨柳木",element:"木"},
 {name:"泉中水",element:"水"},{name:"屋上土",element:"土"},{name:"霹雳火",element:"火"},{name:"松柏木",element:"木"},{name:"长流水",element:"水"},
 {name:"沙中金",element:"金"},{name:"山下火",element:"火"},{name:"平地木",element:"木"},{name:"壁上土",element:"土"},{name:"金箔金",element:"金"},
 {name:"覆灯火",element:"火"},{name:"天河水",element:"水"},{name:"大驿土",element:"土"},{name:"钗钏金",element:"金"},{name:"桑柘木",element:"木"},
 {name:"大溪水",element:"水"},{name:"沙中土",element:"土"},{name:"天上火",element:"火"},{name:"石榴木",element:"木"},{name:"大海水",element:"水"}
];
export interface BaziNaYinEntry {pillar:BaziPillarKey;label:string;ganzhi:string;name:string;element:Element;cyclePair:number;}
export interface BaziNaYinReport {entries:BaziNaYinEntry[];warnings:string[];ruleVersion:"bazi-nayin-60-cycle-v1";}
function cycleIndex(stem:Stem,branch:Branch):number {
 const index=Array.from({length:60},(_,i)=>i).find(i=>STEMS[i%10]===stem&&BRANCHES[i%12]===branch);
 if(index===undefined) throw new Error("干支组合不属于六十甲子："+stem+branch);
 return index;
}
export function analyzeBaziNaYin(report:BaziAnalysisReport):BaziNaYinReport {
 const labels:Record<BaziPillarKey,string>={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"};
 const entries=(["year","month","day","hour"] as BaziPillarKey[]).map(key=>{
  const p=report.chart[key],index=cycleIndex(p.stem,p.branch),pair=Math.floor(index/2),nayin=NAYIN[pair];
  return {pillar:key,label:labels[key],ganzhi:p.ganzhi,name:nayin.name,element:nayin.element,cyclePair:pair+1};
 });
 return {entries,warnings:["纳音按六十甲子固定配属；纳音五行不替代日主五行、月令旺衰或子平喜用神。","不同命理流派对纳音在论命中的权重差异较大，本层仅列资料，不自动断吉凶。"],ruleVersion:"bazi-nayin-60-cycle-v1"};
}
