import type { BaziMasterReading } from "./bazi-master-engine";
import type { Element } from "./five-elements";

export interface BaziSchoolTrack {
  school: "扶抑" | "调候" | "格局" | "通关" | "病药";
  conclusion: string;
  elementCandidates: Element[];
  support: string[];
  conflicts: string[];
  confidence: "线索较集中" | "有条件" | "资料不足";
}
export interface BaziCrossSchoolAudit {
  tracks: BaziSchoolTrack[];
  commonCandidates: Element[];
  conflictingCandidates: Element[];
  disagreementDetails: string[];
  overall: "多法方向相近" | "各法侧重点不同" | "暂不能统一";
  synthesis: string[];
  warnings: string[];
  ruleVersion: "bazi-cross-school-audit-v1";
}
/**
 * Keeps classical analysis approaches separate before comparing them.
 * This is a comparison ledger, not a weighted score or an automatic 用神 oracle.
 */
export function compareBaziSchools(reading:BaziMasterReading):BaziCrossSchoolAudit {
  const tracks:BaziSchoolTrack[]=[];
  const strength=reading.strength.conclusion;
  tracks.push({
    school:"扶抑",
    conclusion:strength,
    elementCandidates:reading.usefulElements.favourableCandidates,
    support:[...reading.strength.evidenceFor,...reading.strength.evidenceAgainst],
    conflicts:strength==="证据交错，暂不定"?["扶助与泄耗证据尚未形成统一方向。"]:[],
    confidence:strength==="偏旺倾向"||strength==="偏弱倾向"?"有条件":"资料不足"
  });
  const climateElements:Element[]=[];
  const climate=reading.climate.audit;
  const strongWarmth=climate.warmth.visible.length>0||climate.warmth.principalRoot.length>0;
  const strongMoisture=climate.moisture.visible.length>0||climate.moisture.principalRoot.length>0;
  if((climate.season==="冬"||climate.season==="冬末土")&&!strongWarmth) climateElements.push("火");
  if((climate.season==="夏"||climate.season==="夏末土"||climate.season==="秋"||climate.season==="秋末土")&&!strongMoisture) climateElements.push("水");
  tracks.push({
    school:"调候",
    conclusion:climateElements.length?"季节寒暖燥湿提示需优先复核":"当前没有单一调候缺项信号",
    elementCandidates:climateElements,
    support:[...reading.climate.audit.signals,...reading.climate.audit.counterSignals,...reading.climate.notes],
    conflicts:climateElements.length&&reading.usefulElements.cautionCandidates.some(x=>climateElements.includes(x))?["调候候选与扶抑谨慎元素有交集，必须比较优先次序。"]:[],
    confidence:climateElements.length?"有条件":"资料不足"
  });
  const patternElements:Element[]=[];
  const patternSupport=[...reading.patternAdjudication.overall,...reading.patternAdjudication.regularPatternCandidates.flatMap(x=>[x.name+"："+x.status,...x.evidence]),...reading.patternAdjudication.specialPatternCandidates.map(x=>x.name+"："+x.status)];
  tracks.push({
    school:"格局",
    conclusion:reading.patternAdjudication.regularPatternCandidates.some(x=>x.status==="证据较集中，仍待定格")?"部分月令格局候选具备透干与根气线索，仍未定格":"月令藏干与特殊格局已作条件审查，尚未定格",
    elementCandidates:patternElements,
    support:patternSupport,
    conflicts:["格局未定前，不应直接把扶抑候选当作格局用神。"],
    confidence:"资料不足"
  });
  const bridges=reading.elementCirculation.controlConflicts.filter(x=>x.mediatorVisible||x.mediatorPrincipalRoot);
  tracks.push({
    school:"通关",
    conclusion:bridges.length?"发现五行中介通关候选，仍须核查中介是否有力":"当前未发现足够的通关中介线索",
    elementCandidates:[...new Set(bridges.map(x=>x.mediator))],
    support:reading.elementCirculation.controlConflicts.flatMap(x=>x.evidence),
    conflicts:["五行同时出现不代表通关有效；仍须检查月令、透干、根气、位置与是否被破坏。"],
    confidence:bridges.length?"有条件":"资料不足"
  });
  const medicine=reading.illnessMedicine;
  tracks.push({
    school:"病药",
    conclusion:medicine.synthesis.join(" "),
    elementCandidates:[...new Set(medicine.medicineCandidates.map(x=>x.element))],
    support:[...medicine.illnessCandidates.flatMap(x=>[x.name+"："+x.evidence.join("、")]),...medicine.medicineCandidates.map(x=>x.element+"（"+x.route+"）："+x.reason)],
    conflicts:[...medicine.rejectedShortcuts,...medicine.warnings],
    confidence:medicine.illnessCandidates.some(x=>x.severity==="重点复核")&&medicine.medicineCandidates.length?"有条件":"资料不足"
  });
  const candidateTracks=tracks.filter(x=>x.elementCandidates.length>0);
  const counts=new Map<Element,number>();
  for(const track of candidateTracks) for(const element of track.elementCandidates) counts.set(element,(counts.get(element)||0)+1);
  const allCandidates=[...counts.keys()];
  const opposedCandidates=allCandidates.filter(element=>reading.usefulElements.cautionCandidates.includes(element));
  const commonCandidates=[...counts.entries()].filter(([element,count])=>count>=2&&!opposedCandidates.includes(element)).map(([element])=>element);
  const controlsElement=(a:Element,b:Element)=>({木:"土",土:"水",水:"火",火:"金",金:"木"} as Record<Element,Element>)[a]===b;
  const crossTrackDisagreements:string[]=[];
  for(let i=0;i<candidateTracks.length;i++) for(let j=i+1;j<candidateTracks.length;j++) {
    const a=candidateTracks[i], b=candidateTracks[j];
    for(const ea of a.elementCandidates) for(const eb of b.elementCandidates) {
      if(ea!==eb&&(controlsElement(ea,eb)||controlsElement(eb,ea))) {
        crossTrackDisagreements.push(a.school+"候选"+ea+"与"+b.school+"候选"+eb+"存在五行制约方向差异");
      }
    }
  }
  const conflictingCandidates=[...new Set(opposedCandidates)];
  const hasRealDisagreement=conflictingCandidates.length>0||crossTrackDisagreements.length>0;
  const overall=commonCandidates.length&&!hasRealDisagreement?"多法方向相近":hasRealDisagreement?"各法侧重点不同":"暂不能统一";
  return {
    tracks,commonCandidates,conflictingCandidates,disagreementDetails:crossTrackDisagreements,overall,
    synthesis:[
      commonCandidates.length&&!hasRealDisagreement?"已实现路线出现共同候选："+commonCandidates.join("、")+"；仍须检查格局能否采用。":hasRealDisagreement?"发现需要复核的方向冲突："+[...conflictingCandidates,...crossTrackDisagreements].join("；")+"；暂不统一喜用。": "目前不同路线未形成足够共同候选，但这不等于路线互相矛盾；暂不强行统一喜用。",
      "格局仍待完整门派规则裁定；病药已加入失衡点与候选药路证据账本，但不冒称唯一药神。",
      "最终喜用应在各流派规则、月令司令、根气、透干、寒暖燥湿和岁运中反复验证。"
    ],
    warnings:[
      "本模块比较已实现证据，不把流派名称当作权威证明，也不把候选数量当成概率。",
      "调候候选目前依据季节与可见火水线索作初筛，未接入完整古法调候表；不可直接视为正式调候用神。"
    ],
    ruleVersion:"bazi-cross-school-audit-v1"
  };
}
