import { BRANCHES, BRANCH_ELEMENT, STEM_ELEMENT, type Branch, type Element, type Stem } from "./five-elements";
import { HIDDEN_STEMS } from "./bazi-foundation";
import type { BaziChart } from "./bazi-four-pillars";

export type SupportKind="同类"|"印星";
export interface BaziSupportEvidence {
 pillar:"年柱"|"月柱"|"日柱"|"时柱";
 source:"天干"|"藏干";
 stem:Stem;
 element:Element;
 hiddenRole?:"本气"|"中气"|"余气";
 kind:SupportKind;
}
export interface BaziStrengthAuditReport {
 dayMaster:Stem;
 dayMasterElement:Element;
 monthBranch:Branch;
 monthSeasonElement:Element;
 monthSeasonRelation:"得令同气"|"月令生扶"|"月令泄身"|"月令克身"|"日主克月令";
 supportEvidence:BaziSupportEvidence[];
 roots:BaziSupportEvidence[];
 visibleElementCounts:Record<Element,number>;
 hiddenStemElementCounts:Record<Element,number>;
 ruleVersion:"bazi-daymaster-strength-evidence-v1";
 warnings:string[];
}
/** Evidence inventory only: no arbitrary point score and no forced 身强/身弱 label. */
export function auditBaziStrengthEvidence(chart:BaziChart):BaziStrengthAuditReport {
 const keys=["year","month","day","hour"] as const;
 const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
 const dayMaster=chart.day.stem as Stem;
 const dmElement=STEM_ELEMENT[dayMaster];
 const monthBranch=chart.month.branch as Branch;
 if(!(BRANCHES as readonly string[]).includes(monthBranch)) throw new Error("月支无效");
 const seasonByBranch:Readonly<Record<Branch,Element>>={
  寅:"木",卯:"木",辰:"土",巳:"火",午:"火",未:"土",
  申:"金",酉:"金",戌:"土",亥:"水",子:"水",丑:"土"
 };
 const season=seasonByBranch[monthBranch];
 const relation:BaziStrengthAuditReport["monthSeasonRelation"]=
  season===dmElement?"得令同气":
  ({"木":"水","火":"木","土":"火","金":"土","水":"金"} as Record<Element,Element>)[season]===dmElement?"月令生扶":
  ({"木":"火","火":"土","土":"金","金":"水","水":"木"} as Record<Element,Element>)[dmElement]===season?"月令泄身":
  ({"木":"金","火":"水","土":"木","金":"火","水":"土"} as Record<Element,Element>)[season]===dmElement?"月令克身":"日主克月令";
 const visibleElementCounts:Record<Element,number>={木:0,火:0,土:0,金:0,水:0};
 const hiddenStemElementCounts:Record<Element,number>={木:0,火:0,土:0,金:0,水:0};
 const supportEvidence:BaziSupportEvidence[]=[];
 const roots:BaziSupportEvidence[]=[];
 for(const key of keys) {
  const pillar=chart[key];
  const label=labels[key];
  const visibleStem=pillar.stem as Stem;
  const visibleElement=STEM_ELEMENT[visibleStem];
  visibleElementCounts[visibleElement]++;
  if(visibleElement===dmElement||({"木":"水","火":"木","土":"火","金":"土","水":"金"} as Record<Element,Element>)[visibleElement]===dmElement) {
   const evidence:BaziSupportEvidence={pillar:label,source:"天干",stem:visibleStem,element:visibleElement,kind:visibleElement===dmElement?"同类":"印星"};
   supportEvidence.push(evidence);
  }
  for(const hidden of HIDDEN_STEMS[pillar.branch as Branch]) {
   hiddenStemElementCounts[hidden.element]++;
   if(hidden.element===dmElement||({"木":"水","火":"木","土":"火","金":"土","水":"金"} as Record<Element,Element>)[hidden.element]===dmElement) {
    const evidence:BaziSupportEvidence={pillar:label,source:"藏干",stem:hidden.stem,element:hidden.element,hiddenRole:hidden.role,kind:hidden.element===dmElement?"同类":"印星"};
    supportEvidence.push(evidence);
    if(hidden.element===dmElement) roots.push(evidence);
   }
  }
 }
 return {
  dayMaster,dayMasterElement:dmElement,monthBranch,monthSeasonElement:season,monthSeasonRelation,
  supportEvidence,roots,visibleElementCounts,hiddenStemElementCounts,
  ruleVersion:"bazi-daymaster-strength-evidence-v1",
  warnings:[
   "本层只列日主同类、印星及藏干根气证据，不将数量直接换算为身强身弱分数。",
   "完整旺衰仍需结合月令司令深浅、透干通根、合化、刑冲会合、调候、格局及流派权重。",
   "辰戌丑未月令、交节深浅与藏干分日司令未在本层推算。"
  ]
 };
}
