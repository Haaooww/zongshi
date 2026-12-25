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
  if(reading.climate.signals.some(x=>x.includes("寒局"))) climateElements.push("火");
  if(reading.climate.signals.some(x=>x.includes("热局"))) climateElements.push("水");
  if(reading.climate.signals.some(x=>x.includes("秋燥"))) climateElements.push("水");
  tracks.push({
    school:"调候",
    conclusion:climateElements.length?"季节寒暖燥湿提示需优先复核":"当前没有单一调候缺项信号",
    elementCandidates:climateElements,
    support:reading.climate.notes,
    conflicts:climateElements.length&&reading.usefulElements.cautionCandidates.some(x=>climateElements.includes(x))?["调候候选与扶抑谨慎元素有交集，必须比较优先次序。"]:[],
    confidence:climateElements.length?"有条件":"资料不足"
  });
  const patternElements:Element[]=[];
  const patternSupport=reading.patternCandidates.map(x=>x.name+"："+x.status);
  tracks.push({
    school:"格局",
    conclusion:"月令本气、中气、余气与特殊格局分别列为候选，尚未定格",
    elementCandidates:patternElements,
    support:patternSupport,
    conflicts:["格局未定前，不应直接把扶抑候选当作格局用神。"],
    confidence:"资料不足"
  });
  tracks.push({
    school:"通关",
    conclusion:"需检查命局中克战双方是否有中介五行流通",
    elementCandidates:[],
    support:["目前已记录四柱五行、藏干、天干五合与地支关系。"],
    conflicts:["尚未建立完整克战双方强弱与通关有效性判定。"],
    confidence:"资料不足"
  });
  tracks.push({
    school:"病药",
    conclusion:"需先辨明命局主要失衡点，再检验药神是否有力",
    elementCandidates:[],
    support:["已保留月令、根气、十神、调候及格局候选证据。"],
    conflicts:["尚未完成病神优先级、药神有效性及多病并见的条件裁定。"],
    confidence:"资料不足"
  });
  const candidateTracks=tracks.filter(x=>x.elementCandidates.length>0);
  const counts=new Map<Element,number>();
  for(const track of candidateTracks) for(const element of track.elementCandidates) counts.set(element,(counts.get(element)||0)+1);
  const commonCandidates=[...counts.entries()].filter(([,count])=>count>=2).map(([element])=>element);
  const allCandidates=[...counts.keys()];
  const conflictingCandidates=allCandidates.filter(x=>!commonCandidates.includes(x));
  const overall=commonCandidates.length?"多法方向相近":candidateTracks.length>1?"各法侧重点不同":"暂不能统一";
  return {
    tracks,commonCandidates,conflictingCandidates,overall,
    synthesis:[
      commonCandidates.length?"扶抑与调候等已实现路线出现共同候选："+commonCandidates.join("、")+"；仍须检查格局能否采用。":"目前不同路线未形成足够共同候选，不强行统一喜用。",
      "格局、通关、病药三法仍保留待完善状态，不会以空缺模块伪装成已完成。",
      "最终喜用应在各流派规则、月令司令、根气、透干、寒暖燥湿和岁运中反复验证。"
    ],
    warnings:[
      "本模块比较已实现证据，不把流派名称当作权威证明，也不把候选数量当成概率。",
      "调候候选目前是季节性提醒，未接入完整古法调候表；不可直接视为正式调候用神。"
    ],
    ruleVersion:"bazi-cross-school-audit-v1"
  };
}
