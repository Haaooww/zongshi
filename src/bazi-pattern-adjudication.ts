import type { BaziMonthCommanderReport } from "./bazi-month-commander";
import type { BaziAnalysisReport } from "./bazi-analysis";
import { HIDDEN_STEMS, tenGod } from "./bazi-foundation";
import { STEM_ELEMENT, type Branch, type Element, type Stem } from "./five-elements";
import { stemPairRelation } from "./bazi-stem-relations";

export interface BaziPatternAuditItem {
  name: string;
  status: "证据较集中，仍待定格" | "出现部分条件" | "条件不足" | "未触发初筛";
  evidence: string[];
  missing: string[];
  plainMeaning: string;
}
export interface BaziPatternAdjudication {
  monthCommandCandidates: Array<{stem:Stem;role:string;tenGod:string;visible:boolean;rooted:boolean;status:string;reason:string[]}>;
  regularPatternCandidates: BaziPatternAuditItem[];
  specialPatternCandidates: BaziPatternAuditItem[];
  transformationAudits: Array<{pair:string;element:Element;positions:string[];competition:boolean;status:string;evidence:string[];missing:string[]}>;
  overall: string[];
  warnings: string[];
  ruleVersion: "bazi-pattern-adjudication-v1";
}

/**
 * Evidence ledger for month-command patterns and transformations.
 * It intentionally does not guess 分日司令: a verified school-specific table
 * and exact elapsed time after Jie are prerequisites for that decision.
 */
export function adjudicateBaziPatterns(report:BaziAnalysisReport, commander?:Pick<BaziMonthCommanderReport,"commanderStem"|"commanderRole"|"commanderTenGod"|"sourceLabel">):BaziPatternAdjudication {
  const c=report.chart, dm=c.day.stem as Stem;
  const pillars=[c.year,c.month,c.day,c.hour];
  const visible=pillars.map(p=>p.stem as Stem);
  const monthBranch=c.month.branch as Branch;
  const monthHidden=HIDDEN_STEMS[monthBranch];
  const monthCommandCandidates=monthHidden.map(h=>{
    const god=tenGod(dm,h.stem);
    const transparent=visible.includes(h.stem);
    const rooted=(["year","day","hour"] as const).some(key=>HIDDEN_STEMS[c[key].branch as Branch].some(x=>x.stem===h.stem));
    return {
      stem:h.stem,role:h.role,tenGod:god,visible:transparent,rooted,
      status:commander?.commanderStem===h.stem?"已按所选流派核定为当前司令":transparent&&rooted?"月令藏干透出且有根，条件较集中":transparent?"司令候选透出，但其他支根气需复核":rooted?"其他地支有根但未透干，不能仅凭此定格":"仅见月令藏干，尚未见其他支通根",
      reason:[`月支${monthBranch}藏${h.stem}（${h.role}），对应日主十神为${god}。`,commander?.commanderStem===h.stem?"所选流派已核定此干为出生时段司令。":transparent?"四柱天干见同一藏干透出。":"四柱天干未见该藏干透出。",rooted?"其他三支藏干中可见同一干的通根线索。":"其他三支尚未发现同一干通根线索。"]
    };
  });
  const regularPatternCandidates:BaziPatternAuditItem[]=monthCommandCandidates.map(x=>({
    name:x.tenGod+"格候选（"+x.role+"）",
    status:(commander?.commanderStem===x.stem?(x.visible&&x.rooted?"证据较集中，仍待定格":"出现部分条件"):(x.visible&&x.rooted?"证据较集中，仍待定格":x.visible||x.rooted?"出现部分条件":"条件不足")) as BaziPatternAuditItem["status"],
    evidence:x.reason,
    missing:[...(commander?[]:["精确交节后日数与所选流派的分日司令表"]),"月令是否受冲、合、会局改变","天干透出是否得根、是否受制、是否被合绊","是否另有更优先的特殊格局或变格条件"],
    plainMeaning:"这是以月令藏干为中心的格局方向候选，不代表已经成格。"
  }));
  const transformations:BaziPatternAdjudication["transformationAudits"]=[];
  const labels=["年柱","月柱","日柱","时柱"];
  for(let i=0;i<visible.length;i++) for(let j=i+1;j<visible.length;j++) {
    const rel=stemPairRelation(visible[i],visible[j]);
    if(!rel) continue;
    const element=rel.traditionalTransformationElement;
    const supportingVisible=visible.some(s=>STEM_ELEMENT[s]===element);
    const supportingHidden=pillars.some(p=>HIDDEN_STEMS[p.branch as Branch].some(h=>h.element===element));
    const competition=visible.filter(s=>s===rel.left).length>1||visible.filter(s=>s===rel.right).length>1;
    const positions=[labels[i],labels[j]];
    const evidence=[`天干${rel.left}与${rel.right}出现五合，传统化${element}。`,supportingVisible?"四柱天干另见化神五行。":"四柱天干未见化神五行透出。",supportingHidden?"地支藏干可见化神五行。":"地支藏干未见化神五行。"];
    const missing=["化神是否得月令或有足够根气","合化双方是否紧贴、是否有强力破合","原五行根气是否仍在、是否有印比扶助日主","采用的流派对合化条件与优先级"];
    if(competition) missing.push("至少一方天干重复出现，存在一干多合、争合或妒合可能；须按位置与门派规则审查。");
    transformations.push({pair:rel.left+rel.right,element,positions,competition,status:supportingVisible||supportingHidden?"有化神环境线索，但未证明合化":"只确认五合关系，未见明显化神环境",evidence,missing});
  }
  const roots=report.strengthEvidence.roots;
  const nonSupport=report.pillars.flatMap(p=>[p.stemTenGod,...p.hiddenStems.map(h=>h.tenGod)]).filter(g=>["食神","伤官","正财","偏财","正官","七杀"].includes(g));
  const support=report.strengthEvidence.supportEvidence;
  const specialPatternCandidates:BaziPatternAuditItem[]=[
    {name:"从格／从势排查",status:roots.length===0&&support.length<=1&&nonSupport.length>=5?"出现部分条件":"条件不足",evidence:[`日主同类根气线索${roots.length}项，印比扶助线索${support.length}项，泄耗克制十神线索${nonSupport.length}项。`],missing:["确认四支所有藏干均无有效根气，不能漏查余气","确认印比是否完全无力或被制","确认月令司令、透干与全局气势一致","细分从财、从官杀、从儿、从势等不同类别"],plainMeaning:"从格必须达到顺从全局气势的严格条件，不能只因日主偏弱就判从。"},
    {name:"专旺格排查",status:roots.length>=3&&nonSupport.length<=1?"出现部分条件":"条件不足",evidence:[`同类根气线索${roots.length}项；异类泄耗克制线索${nonSupport.length}项。`],missing:["检查是否一气专旺且月令得势","检查财官食伤是否破格及其是否有根","检查合化、冲刑与流派定义"],plainMeaning:"专旺不是某个五行数量最多就成立。"},
    {name:"化气格排查",status:transformations.some(x=>x.pair.includes(dm)&&x.status.includes("环境线索"))?"出现部分条件":"未触发初筛",evidence:transformations.filter(x=>x.pair.includes(dm)).map(x=>x.pair+"化"+x.element+"："+x.status),missing:["日主必须参与关键合化并满足严格化气条件","化神得令、透出、有根，原局少有破坏","检查争合、妒合、破合与日主根气"],plainMeaning:"天干五合不等于化气格成立。"}
  ];
  return {
    monthCommandCandidates,regularPatternCandidates,specialPatternCandidates,transformationAudits:transformations,
    overall:[
      commander?"已采用"+commander.sourceLabel+"核定的司令"+commander.commanderStem+"（"+commander.commanderRole+"，"+commander.commanderTenGod+"）；其余月令藏干仍保留为候选。":"月令藏干已全部列出；目前没有权威分日司令表与出生后交节时长，故不擅自指定哪一干正在司令。",
      regularPatternCandidates.some(x=>x.status==="证据较集中，仍待定格")?"至少有一个月令格局方向具备透干、根气的较集中证据，仍需审查司令和全局制化。":"月令格局尚未形成足够完整证据，保留多个候选，不强行取一个。",
      transformations.length?"天干五合已逐组检查化神环境；合绊与合化分开处理。":"当前四柱天干未触发已编码的五合关系。",
      "特殊格局只作排查，不因身弱、五行偏多或出现合局就直接认定。"
    ],
    warnings:["分日司令必须依出生时刻距交节的精确时长及明确流派表；本模块不会以固定天数猜测。","格局成立、合化与从格判定存在流派差异，报告必须显示条件和缺失证据。","格局候选不是吉凶结论，不能直接据此预测具体事件。"],
    ruleVersion:"bazi-pattern-adjudication-v1"
  };
}
