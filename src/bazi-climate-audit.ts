import type { BaziAnalysisReport } from "./bazi-analysis";
import { HIDDEN_STEMS } from "./bazi-foundation";
import { STEM_ELEMENT, type Branch, type Element } from "./five-elements";

export interface BaziClimateEvidence {
  element:Element;
  visible:string[];
  principalRoot:string[];
  secondaryRoot:string[];
}
export interface BaziClimateAudit {
  season:"春"|"春末土"|"夏"|"夏末土"|"秋"|"秋末土"|"冬"|"冬末土";
  seasonalElement:Element;
  warmth:BaziClimateEvidence;
  moisture:BaziClimateEvidence;
  dryness:BaziClimateEvidence;
  signals:string[];
  counterSignals:string[];
  plainSummary:string;
  warnings:string[];
  ruleVersion:"bazi-climate-evidence-v1";
}
const SEASON:Record<Branch,BaziClimateAudit["season"]>={
  寅:"春",卯:"春",辰:"春末土",巳:"夏",午:"夏",未:"夏末土",
  申:"秋",酉:"秋",戌:"秋末土",亥:"冬",子:"冬",丑:"冬末土"
};
const SEASON_ELEMENT:Record<BaziClimateAudit["season"],Element>={
  春:"木",春末土:"土",夏:"火",夏末土:"土",秋:"金",秋末土:"土",冬:"水",冬末土:"土"
};
export function auditBaziClimate(report:BaziAnalysisReport):BaziClimateAudit {
  const c=report.chart, branch=c.month.branch as Branch, season=SEASON[branch];
  const collect=(element:Element):BaziClimateEvidence=>{
    const visible:string[]=[],principalRoot:string[]=[],secondaryRoot:string[]=[];
    const keys=["year","month","day","hour"] as const;
    const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
    for(const key of keys){
      const p=c[key];
      if(STEM_ELEMENT[p.stem]===element) visible.push(labels[key]+"天干"+p.stem);
      for(const h of HIDDEN_STEMS[p.branch]) if(h.element===element){
        const entry=labels[key]+p.branch+"藏"+h.stem;
        if(h.role==="本气") principalRoot.push(entry); else secondaryRoot.push(entry+"（"+h.role+"）");
      }
    }
    return {element,visible,principalRoot,secondaryRoot};
  };
  const warmth=collect("火"), moisture=collect("水"), dryness=collect("金");
  const earth=collect("土");
  const signals:string[]=[],counterSignals:string[]=[];
  const strong=(x:BaziClimateEvidence)=>x.visible.length>0||x.principalRoot.length>0;
  if(season==="冬"||season==="冬末土"){
    if(!strong(warmth)) signals.push("冬令寒象为背景，四柱未见火透或火本气根，温暖线索偏弱。");
    else counterSignals.push("虽处冬令，但见火透干或火本气根，不能只按寒象论。");
    if(moisture.visible.length+moisture.principalRoot.length>1) signals.push("水气线索较集中，需同时核查寒湿是否加重。");
  }
  if(season==="夏"||season==="夏末土"){
    if(!strong(moisture)) signals.push("夏令热象为背景，四柱未见水透或水本气根，润泽线索偏弱。");
    else counterSignals.push("虽处夏令，但见水透干或水本气根，不能只按燥热论。");
    if(warmth.visible.length+warmth.principalRoot.length>1) signals.push("火气线索较集中，需核查热燥是否加重。");
  }
  if(season==="秋"||season==="秋末土"){
    if(!strong(moisture)) signals.push("秋令燥象需复核，水透或水本气根线索偏弱。");
    else counterSignals.push("秋令虽有燥象背景，但见水透干或水本气根，需比较润燥力量。");
    if(dryness.visible.length+dryness.principalRoot.length+earth.visible.length+earth.principalRoot.length>2) signals.push("金土线索较集中，燥象可能增强；仍须看水火配置。");
  }
  if(season==="春") {
    signals.push("春令木气当令；寒暖与湿燥不能只按季节名称决定，需比较水火土的透根与位置。");
  }
  if(season.includes("末土")) {
    signals.push("辰戌丑未交界月涉及土气与藏干司令深浅，须按精确交节时长及门派分日司令表复核。");
  }
  if(!signals.length) signals.push("当前未形成足以单独裁定寒暖燥湿的明显组合，保留多条调候路线。");
  return {
    season,seasonalElement:SEASON_ELEMENT[season],warmth,moisture,dryness,signals,counterSignals,
    plainSummary:signals.join(" ")+(counterSignals.length?" 反向线索："+counterSignals.join(" "):""),
    warnings:[
      "这是季节与五行透根的调候线索筛查，不是完整古法调候用神表。",
      "火水金土出现与否不等于温度、湿度的实际强弱；必须结合月令司令、位置、合化与制化。",
      "调候候选不可直接覆盖格局、扶抑与病药判断。"
    ],
    ruleVersion:"bazi-climate-evidence-v1"
  };
}
