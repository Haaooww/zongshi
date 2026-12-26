import type { BaziAnalysisReport } from "./bazi-analysis";
import type { Stem, Branch } from "./five-elements";
import { branchPairRelations, branchGroupRelations, controls, STEM_ELEMENT } from "./five-elements";
import { stemPairRelation } from "./bazi-stem-relations";

export interface BaziFlowPillar { stem:Stem; branch:Branch; name:string; }
export interface BaziFlowTriggerAudit {
  decade?:{pillar:string;triggers:string[]};
  annual?:{pillar:string;triggers:string[]};
  combinedTriggers:string[];
  groupTriggers:Array<{flow:string;relation:string;branches:string[];status:"成员齐备"|"组合不完整";note:string}>;
  interpretation:string[];
  warnings:string[];
  ruleVersion:"bazi-flow-trigger-audit-v1";
}

/** Audits natal/decade/year contacts without converting a contact into a guaranteed event. */
export function auditBaziFlowTriggers(report:BaziAnalysisReport, decade?:BaziFlowPillar, annual?:BaziFlowPillar):BaziFlowTriggerAudit {
  const natal=[
    {name:"年柱",stem:report.chart.year.stem as Stem,branch:report.chart.year.branch as Branch},
    {name:"月柱",stem:report.chart.month.stem as Stem,branch:report.chart.month.branch as Branch},
    {name:"日柱",stem:report.chart.day.stem as Stem,branch:report.chart.day.branch as Branch},
    {name:"时柱",stem:report.chart.hour.stem as Stem,branch:report.chart.hour.branch as Branch}
  ];
  const inspect=(flow:BaziFlowPillar)=>{
    const hits:string[]=[];
    for(const p of natal){
      if(p.stem===flow.stem&&p.branch===flow.branch) hits.push(p.name+"与流入干支相同，形成伏吟接触");
      const relations=branchPairRelations(p.branch,flow.branch);
      if(relations.length) hits.push(p.name+p.branch+"与"+flow.name+flow.branch+"："+relations.join("、"));
      const stemClash=controls(STEM_ELEMENT[p.stem],STEM_ELEMENT[flow.stem])||controls(STEM_ELEMENT[flow.stem],STEM_ELEMENT[p.stem]);
      if(relations.includes("六冲")&&stemClash) hits.push(p.name+"与"+flow.name+"形成天克地冲（反吟候选），须再核对干支位置、旺衰与门派定义");
      const combine=stemPairRelation(p.stem,flow.stem);
      if(combine) hits.push(p.name+p.stem+"与"+flow.name+flow.stem+"天干五合候选（传统化"+combine.traditionalTransformationElement+"，未判合化）");
    }
    if(!hits.length) hits.push("未触发当前已编码的直接干支接触");
    return hits;
  };
  const decadeTriggers=decade?inspect(decade):undefined;
  const annualTriggers=annual?inspect(annual):undefined;
  const combined:string[]=[];
  if(decade&&annual){
    if(decade.stem===annual.stem&&decade.branch===annual.branch) combined.push("大运与流年干支相同，形成岁运并临候选");
    if(decade.branch===annual.branch) combined.push("大运与流年地支相同，重复强化同一支的主题线索");
    const rel=branchPairRelations(decade.branch,annual.branch);
    if(rel.length) combined.push("大运地支与流年地支："+rel.join("、"));
    const stem=stemPairRelation(decade.stem,annual.stem);
    if(stem) combined.push("大运天干与流年天干五合候选（传统化"+stem.traditionalTransformationElement+"，未判合化）");
    if(decade.stem===annual.stem&&decade.branch===annual.branch) combined.push("岁运并临只代表干支重复接触，不自动等于吉或凶。");
  }
  const groupDefinitions:{relation:"三合"|"三会"|"三刑";branches:Branch[]}[]=[
    {relation:"三合",branches:["申","子","辰"]},{relation:"三合",branches:["亥","卯","未"]},{relation:"三合",branches:["寅","午","戌"]},{relation:"三合",branches:["巳","酉","丑"]},
    {relation:"三会",branches:["寅","卯","辰"]},{relation:"三会",branches:["巳","午","未"]},{relation:"三会",branches:["申","酉","戌"]},{relation:"三会",branches:["亥","子","丑"]},
    {relation:"三刑",branches:["寅","巳","申"]},{relation:"三刑",branches:["丑","戌","未"]}
  ];
  const groupTriggers:BaziFlowTriggerAudit["groupTriggers"]=[];
  const auditFlowGroup=(flow:BaziFlowPillar)=>{
    const combinedBranches=[...natal.map(x=>x.branch),flow.branch];
    for(const complete of branchGroupRelations(combinedBranches).filter(x=>x.group.includes(flow.branch))) {
      groupTriggers.push({flow:flow.name,relation:complete.relation,branches:[...complete.group],status:"成员齐备",note:"流入地支参与补齐了组合成员；仍须审月令、透干、根气与制化，不能直接判成局或吉凶。"});
    }
    for(const group of groupDefinitions) {
      const found=group.branches.filter(x=>combinedBranches.includes(x));
      const missing=group.branches.filter(x=>!combinedBranches.includes(x));
      if(found.includes(flow.branch)&&found.length===2&&missing.length===1) {
        groupTriggers.push({flow:flow.name,relation:group.relation,branches:found,status:"组合不完整",note:"流入地支与原局一支形成组合候选，仍缺"+missing[0]+"，不等同完整成局。"});
      }
    }
  };
  if(decade) auditFlowGroup(decade);
  if(annual) auditFlowGroup(annual);
  if(decade&&annual) {
    const combinedBranches=[...natal.map(x=>x.branch),decade.branch,annual.branch];
    for(const complete of branchGroupRelations(combinedBranches).filter(x=>x.group.includes(decade.branch)&&x.group.includes(annual.branch))) {
      groupTriggers.push({flow:"大运+流年",relation:complete.relation,branches:[...complete.group],status:"成员齐备",note:"大运与流年共同参与补齐命局组合；仍需审查月令、透干、根气及冲破，不可直接断成局。"});
    }
    for(const group of groupDefinitions) {
      const found=group.branches.filter(x=>combinedBranches.includes(x));
      const missing=group.branches.filter(x=>!combinedBranches.includes(x));
      if(found.includes(decade.branch)&&found.includes(annual.branch)&&found.length===2&&missing.length===1) {
        groupTriggers.push({flow:"大运+流年",relation:group.relation,branches:found,status:"组合不完整",note:"大运与流年共同构成两支组合候选，仍缺"+missing[0]+"。"});
      }
    }
  }

  const interpretation=[
    decade?"大运接触："+decadeTriggers!.join("；"):"尚未提供当前大运干支。",
    annual?annual.name+"接触："+annualTriggers!.join("；"):"尚未提供流年干支。",
    combined.length?"大运与流入干支之间另有："+combined.join("；"):"大运与流年之间未触发当前已编码的直接重复或组合关系。",
    groupTriggers.length?"流入干支参与的组合结构："+groupTriggers.map(x=>x.flow+x.relation+"（"+x.branches.join("、")+"，"+x.status+"）").join("；")+"。":"岁运未触发已编码的完整或两支组合候选。",
    "同一关系落在不同柱位，传统取象重点不同；必须结合所问领域、原局强弱、喜忌与实际环境，不能见冲就断灾、见合就断喜。"
  ];
  return {
    ...(decade?{decade:{pillar:decade.stem+decade.branch,triggers:decadeTriggers!}}:{}),
    ...(annual?{annual:{pillar:annual.stem+annual.branch,triggers:annualTriggers!}}:{}),
    combinedTriggers:combined,groupTriggers,interpretation,
    warnings:["伏吟、天克地冲（反吟候选）、冲合刑害及岁运并临只作为触发关系，不是事件必然发生的证明。","本层仅计算已编码的干支直接关系和组合成员；不自动给出具体应期，也不替代完整格局、喜用神审查。"],
    ruleVersion:"bazi-flow-trigger-audit-v1"
  };
}
