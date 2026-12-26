import type { BaziAnalysisReport } from "./bazi-analysis";
import type { BaziStrengthAdjudication } from "./bazi-strength-adjudication";
import type { BaziClimateAudit } from "./bazi-climate-audit";
import type { BaziElementCirculationAudit } from "./bazi-element-circulation";
import type { Element } from "./five-elements";

export interface BaziIllnessMedicineAudit {
  illnessCandidates:Array<{name:string;severity:"重点复核"|"次要线索";evidence:string[];counterEvidence:string[]}>;
  medicineCandidates:Array<{element:Element;route:"扶助"|"泄耗"|"制约"|"调候"|"通关";reason:string;conditions:string[];risks:string[]}>;
  rejectedShortcuts:string[];
  synthesis:string[];
  warnings:string[];
  ruleVersion:"bazi-illness-medicine-evidence-v1";
}

/**
 * 病药 evidence ledger. It identifies possible structural imbalances first;
 * it never promotes an element to a definitive 用神 from absence/count alone.
 */
export function auditBaziIllnessMedicine(
 report:BaziAnalysisReport,
 strength:BaziStrengthAdjudication,
 climate:BaziClimateAudit,
 circulation:BaziElementCirculationAudit
):BaziIllnessMedicineAudit {
 const illnesses:BaziIllnessMedicineAudit["illnessCandidates"]=[];
 const medicines:BaziIllnessMedicineAudit["medicineCandidates"]=[];
 const dmElement=report.strengthEvidence.dayMasterElement;
 if(strength.verdict==="偏弱倾向") {
  illnesses.push({name:"日主承载能力可能不足",severity:"重点复核",evidence:[...strength.reasoning],counterEvidence:[...strength.counterEvidence]});
  medicines.push({element:dmElement,route:"扶助",reason:"身弱路线若成立，先检验同类是否能帮身。",conditions:["必须复核月令司令、根气是否受冲坏及特殊格局。"],risks:["若实际为从格或调候另有急需，直接扶身可能取错方向。"]});
 } else if(strength.verdict==="偏旺倾向") {
  illnesses.push({name:"日主力量偏旺、泄制是否足够",severity:"重点复核",evidence:[...strength.reasoning],counterEvidence:[...strength.counterEvidence]});
  medicines.push({element:({木:"火",火:"土",土:"金",金:"水",水:"木"} as Record<Element,Element>)[dmElement],route:"泄耗",reason:"身旺路线若成立，可先检验日主所生之气能否顺畅泄秀。",conditions:["需确认食伤有根有气、未被合制且符合格局。"],risks:["不能因见食伤就断为药；过泄也可能损伤日主。"]});
  medicines.push({element:({木:"金",火:"水",土:"木",金:"火",水:"土"} as Record<Element,Element>)[dmElement],route:"制约",reason:"身旺路线若成立，再检查官杀制身是否适度有力。",conditions:["需审官杀根气、透干、制化与是否混杂。"],risks:["官杀无制或过强可能形成新的压力，不可机械取用。"]});
 } else {
  illnesses.push({name:"日主强弱证据尚未统一",severity:"重点复核",evidence:[...strength.reasoning],counterEvidence:[...strength.counterEvidence]});
 }
 const climateSignals=[...climate.signals];
 if(climateSignals.some(x=>x.includes("寒象")||x.includes("寒湿"))) {
  illnesses.push({name:"寒湿线索",severity:"次要线索",evidence:climateSignals.filter(x=>x.includes("寒")),counterEvidence:climate.counterSignals});
  if(climate.warmth.visible.length||climate.warmth.principalRoot.length) {
   medicines.push({element:"火",route:"调候",reason:"命局已有火透或火本气根，需进一步判断其是否足以温暖全局，而非直接判缺火。",conditions:["需结合月令司令、火的强弱、位置及水火制化。"],risks:["火若过旺，可能加重燥热；不可按季节标签单独取用。"]});
  }
 }
 if(climateSignals.some(x=>x.includes("热象")||x.includes("热燥")||x.includes("燥象"))) {
  illnesses.push({name:"热燥线索",severity:"次要线索",evidence:climateSignals.filter(x=>x.includes("热")||x.includes("燥")),counterEvidence:climate.counterSignals});
  if(climate.moisture.visible.length||climate.moisture.principalRoot.length) medicines.push({element:"水",route:"调候",reason:"命局已有水透或水本气根，需检验润燥力量与是否受制。",conditions:["结合月令、根气、火土配置及水是否被合化。"],risks:["水过多或寒湿环境下，增加水势未必有利。"]});
 }
 for(const conflict of circulation.controlConflicts.filter(x=>x.status==="通关线索不足")) {
  illnesses.push({name:conflict.controller+"克"+conflict.controlled+"而中介不足",severity:"次要线索",evidence:conflict.evidence,counterEvidence:[]});
  medicines.push({element:conflict.mediator,route:"通关",reason:conflict.controller+"与"+conflict.controlled+"均见，但目前"+conflict.mediator+"中介线索不足；这里只记录理论上的通关待查方向，不代表命局已有通关，也不构成机械补入该五行的建议。",conditions:["先确认该中介在原局或岁运中是否透干、有根，并能实际连接生克两端。","还须核对中介是否被合绊、冲坏、受制，及其出现时是否破坏原有格局。"],risks:["中介当前缺失时，不能把它直接写成已经存在的药神。","五行出现不等于通关成功；位置、旺衰、合冲和制化可能使路线失效。"]});
 }
 const uniqueMedicines=medicines.filter((x,i,a)=>a.findIndex(y=>y.element===x.element&&y.route===x.route)===i);
 return {
  illnessCandidates:illnesses,medicineCandidates:uniqueMedicines,
  rejectedShortcuts:["不把缺失五行直接当病神或药神。","不把日主强弱标签单独当作病因。","不把五行相克关系直接当作需要补入的通关药；中介缺失只列理论待查方向。","没有分日司令、格局和合化证据时，不宣布唯一用神。"],
  synthesis:[illnesses.length?"先按证据列出可能失衡点，再检验候选药路是否有根、有力、无明显反伤；目前不宣布唯一药神。":"目前没有足够证据锁定主要病点，保留多路线复核，不为凑结论而造病。"],",
  warnings:["病药法各家取法差异较大；本模块是透明的初筛账本，不冒称完整古法病药裁定。","候选药路必须结合月令司令、格局、旺衰、调候、合化及岁运验证，不能替代完整命理判断。"],
  ruleVersion:"bazi-illness-medicine-evidence-v1"
 };
}
