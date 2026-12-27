import type { BaziMonthCommanderReport } from "./bazi-month-commander";
import type { BaziAnalysisReport } from "./bazi-analysis";
import { HIDDEN_STEMS, tenGod } from "./bazi-foundation";
import { STEM_ELEMENT, generates, type Branch, type Stem } from "./five-elements";

export type BaziStrengthVerdict="偏旺倾向"|"偏弱倾向"|"证据交错，暂不定";
export interface BaziStrengthAdjudication {
  verdict:BaziStrengthVerdict;
  monthSupport:boolean;
  monthCommandUnresolved:boolean;
  dayMasterRootPillars:string[];
  dayMasterRootEvidence:Array<{pillar:string;branch:Branch;stem:Stem;role:string}>;
  strongRootPillars:string[];
  middleRootPillars:string[];
  residualRootPillars:string[];
  supportPillars:string[];
  visibleSupportStems:string[];
  rootedDrainStems:string[];
  counterEvidence:string[];
  reasoning:string[];
  confidence:"较集中"|"有限"|"不足";
  warnings:string[];
  ruleVersion:"bazi-strength-adjudication-v2";
}

/**
 * Conservative qualitative adjudication. It uses independent conditions rather
 * than counting every hidden stem as an equal point. Borderline charts remain mixed.
 */
export function adjudicateBaziStrength(report:BaziAnalysisReport, commander?:Pick<BaziMonthCommanderReport,"commanderStem"|"commanderTenGod"|"commanderRole"|"sourceLabel">):BaziStrengthAdjudication {
  const c=report.chart, dm=c.day.stem as Stem, dmElement=STEM_ELEMENT[dm];
  const keys=["year","month","day","hour"] as const;
  const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
  const monthRelation=commander?"司令"+commander.commanderStem+"（"+commander.commanderRole+"）为"+commander.commanderTenGod:report.strengthEvidence.monthSeasonRelation;
  const monthCommandUnresolved=HIDDEN_STEMS[c.month.branch as Branch].length>1&&!commander;
  const monthSupport=commander?["比肩","劫财","正印","偏印"].includes(commander.commanderTenGod):(monthRelation==="得令同气"||monthRelation==="月令生扶");
  const dayMasterRootEvidence=keys.flatMap(key=>HIDDEN_STEMS[c[key].branch as Branch].filter(h=>h.element===dmElement).map(h=>({pillar:labels[key],branch:c[key].branch as Branch,stem:h.stem,role:h.role})));
  const dayMasterRootPillars=[...new Set(dayMasterRootEvidence.map(x=>x.pillar))];
  const strongRootPillars=[...new Set(dayMasterRootEvidence.filter(x=>x.role==="本气").map(x=>x.pillar))];
  const middleRootPillars=[...new Set(dayMasterRootEvidence.filter(x=>x.role==="中气").map(x=>x.pillar))];
  const residualRootPillars=[...new Set(dayMasterRootEvidence.filter(x=>x.role==="余气").map(x=>x.pillar))];
  const effectiveRootPillars=[...new Set([...strongRootPillars,...middleRootPillars])];
  const supportPillars=keys.filter(key=>{
    const branch=c[key].branch as Branch;
    return HIDDEN_STEMS[branch].some(h=>h.element===dmElement||generates(h.element,dmElement));
  }).map(key=>labels[key]);
  const resourceRootPillars=[...new Set(keys.flatMap(key=>HIDDEN_STEMS[c[key].branch as Branch].filter(h=>generates(h.element,dmElement)).map(()=>labels[key])))];
  const visibleSupportStems=keys.filter(key=>key!=="day").map(key=>c[key].stem as Stem).filter(stem=>{
    const god=tenGod(dm,stem);
    return ["比肩","劫财","正印","偏印"].includes(god);
  });
  const rootedDrainStems=keys.map(key=>c[key].stem as Stem).filter(stem=>{
    const god=tenGod(dm,stem);
    if(!["食神","伤官","正财","偏财","正官","七杀"].includes(god)) return false;
    return keys.some(rootKey=>HIDDEN_STEMS[c[rootKey].branch as Branch].some(h=>h.stem===stem));
  });
  const uniqueDrain=[...new Set(rootedDrainStems)];
  const reasoning:string[]=[
    monthCommandUnresolved?"月支"+c.month.branch+"含多种藏干；分日司令尚未核定，不能把所有藏干等量视作当令主气。":commander?"已按"+commander.sourceLabel+"指定司令"+commander.commanderStem+"，其十神为"+commander.commanderTenGod+"；"+(monthSupport?"该司令对日主形成生扶背景。":"该司令并非日主同类或印星生扶。"):"月令对日主的关系为"+monthRelation+"；"+(monthSupport?"季节本身提供生扶背景。":"月令没有直接生扶日主。"),
    dayMasterRootEvidence.length?"日主根气分层：本气"+(strongRootPillars.join("、")||"无")+"；中气"+(middleRootPillars.join("、")||"无")+"；余气"+(residualRootPillars.join("、")||"无")+"。":"四支藏干中未见日主同五行根气。",
    resourceRootPillars.length?"印星根气另见于："+resourceRootPillars.join("、")+"。":"未见额外印星根气位置。",
    visibleSupportStems.length?"天干透出扶助日主的同类／印星："+visibleSupportStems.join("、")+"。":"天干没有透出明显同类或印星。",
    uniqueDrain.length?"有根的泄耗克制天干："+uniqueDrain.join("、")+"。":"暂未发现透干且在地支有同干根气的泄耗克制力量。"
  ];
  const counterEvidence:string[]=[];
  if(monthCommandUnresolved) counterEvidence.push("月支多藏干的分日司令未定，月令力量暂不裁定。");
  else if(monthSupport) counterEvidence.push("月令扶助日主，不能仅因财官食伤出现便断身弱。");
  else counterEvidence.push("月令不扶日主，须提高对根气与透干扶助的审查。");
  if(dayMasterRootPillars.length>=2) counterEvidence.push("日主在多个地支有同类根气，不能轻率按无根论；其中本气/中气根为"+effectiveRootPillars.join("、")+"，余气根为"+residualRootPillars.join("、")+"。");
  if(supportPillars.length>dayMasterRootPillars.length) counterEvidence.push("除同类根气外，另有印星根气分布于："+supportPillars.filter(x=>!dayMasterRootPillars.includes(x)).join("、")+"，不可忽略生扶。");
  if(uniqueDrain.length>=2) counterEvidence.push("多项泄耗克制天干有根，可能削弱日主承载能力。");
  if(visibleSupportStems.length>=2) counterEvidence.push("天干扶助透出较明显，但仍须核查是否受合、冲、克制。");
  let verdict:BaziStrengthVerdict="证据交错，暂不定";
  let confidence:"较集中"|"有限"|"不足"="不足";
  if(monthSupport&&(strongRootPillars.length>=2||(strongRootPillars.length>=1&&middleRootPillars.length>=1)||(middleRootPillars.length>=2))&&visibleSupportStems.length>=1&&uniqueDrain.length<=1) {
    verdict="偏旺倾向"; confidence=monthCommandUnresolved?"有限":"较集中";
  } else if(!monthSupport&&dayMasterRootEvidence.length===0&&supportPillars.length===0&&visibleSupportStems.length===0&&uniqueDrain.length>=2) {
    verdict="偏弱倾向"; confidence=monthCommandUnresolved?"有限":"较集中";
  } else if((monthSupport&&dayMasterRootEvidence.length>=1)||(!monthSupport&&dayMasterRootEvidence.length>=1&&visibleSupportStems.length>=1)) {
    confidence="有限";
  }
  return {
    verdict,monthSupport,monthCommandUnresolved,dayMasterRootPillars,dayMasterRootEvidence,strongRootPillars,middleRootPillars,residualRootPillars,supportPillars,visibleSupportStems,rootedDrainStems:uniqueDrain,
    counterEvidence,reasoning,confidence,
    warnings:[
      "这是保守的定性条件审查，不是古法所有门派的完整旺衰裁定。",
      "未提供流派司令表时，月令分日司令保持未决；即使提供司令，也仍须审查合化、冲刑与寒暖燥湿。",
      "根气所在柱位与藏干层次不同，不能把每个藏干等量相加。"
    ],
    ruleVersion:"bazi-strength-adjudication-v2"
  };
}
