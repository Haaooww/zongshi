import type { BaziAnalysisReport } from "./bazi-analysis";
import { HIDDEN_STEMS, tenGod } from "./bazi-foundation";
import { branchGroupRelations, branchPairRelations, controls, STEM_ELEMENT, type Branch, type Stem } from "./five-elements";
import { stemPairRelation } from "./bazi-stem-relations";

export interface BaziTemporalPillar { name:"大运"|"流年"|"流月"|"流日"; stem:Stem; branch:Branch; }
export interface BaziTemporalStackReport {
  layers:Array<{name:string;pillar:string;stemTenGod:string;branchTenGods:string[]}>;
  pairwiseContacts:Array<{left:string;right:string;relations:string[];note:string}>;
  groupActivations:Array<{relation:string;branches:Branch[];participants:string[];status:"成员齐备"|"组合不完整";missing:Branch[];note:string}>;
  repeatedThemes:Array<{theme:string;layers:string[];note:string}>;
  synthesis:string[];
  warnings:string[];
  ruleVersion:"bazi-temporal-stack-v1";
}
const GROUPS:{relation:"三合"|"三会"|"三刑";branches:Branch[]}[]=[
  {relation:"三合",branches:["申","子","辰"]},{relation:"三合",branches:["亥","卯","未"]},{relation:"三合",branches:["寅","午","戌"]},{relation:"三合",branches:["巳","酉","丑"]},
  {relation:"三会",branches:["寅","卯","辰"]},{relation:"三会",branches:["巳","午","未"]},{relation:"三会",branches:["申","酉","戌"]},{relation:"三会",branches:["亥","子","丑"]},
  {relation:"三刑",branches:["寅","巳","申"]},{relation:"三刑",branches:["丑","戌","未"]}
];
export function buildBaziTemporalStack(input:{natal:BaziAnalysisReport;flows:BaziTemporalPillar[]}):BaziTemporalStackReport {
  const keys=["year","month","day","hour"] as const;
  const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
  const natal=keys.map(key=>({name:labels[key],stem:input.natal.chart[key].stem as Stem,branch:input.natal.chart[key].branch as Branch}));
  const flows=input.flows.filter((x,i,a)=>a.findIndex(y=>y.name===x.name)===i);
  const layers=flows.map(flow=>({name:flow.name,pillar:flow.stem+flow.branch,stemTenGod:tenGod(input.natal.chart.day.stem,flow.stem),branchTenGods:HIDDEN_STEMS[flow.branch].map(h=>h.stem+"（"+tenGod(input.natal.chart.day.stem,h.stem)+"）")}));
  const pairwiseContacts:BaziTemporalStackReport["pairwiseContacts"]=[];
  for(let i=0;i<flows.length;i++) for(let j=i+1;j<flows.length;j++){
    const a=flows[i],b=flows[j],relations:string[]=[];
    const branchRelations=branchPairRelations(a.branch,b.branch);
    if(branchRelations.length) relations.push("地支"+branchRelations.join("、"));
    const stem=stemPairRelation(a.stem,b.stem);
    if(stem) relations.push("天干五合（传统化"+stem.traditionalTransformationElement+"，未判合化）");
    if(a.stem===b.stem&&a.branch===b.branch) relations.push("干支相同，形成重复接触");
    const clash=branchRelations.includes("六冲")&&(controls(STEM_ELEMENT[a.stem],STEM_ELEMENT[b.stem])||controls(STEM_ELEMENT[b.stem],STEM_ELEMENT[a.stem]));
    if(clash) relations.push("天克地冲候选");
    if(relations.length) pairwiseContacts.push({left:a.name+a.stem+a.branch,right:b.name+b.stem+b.branch,relations,note:"不同时间层的关系须按大运背景、流年触发、流月流日短期作用分层，不可把它们视为同等力量。"});
  }
  const allBranches=[...natal,...flows.map(x=>({name:x.name,stem:x.stem,branch:x.branch}))];
  const groupActivations:BaziTemporalStackReport["groupActivations"]=[];
  for(const group of GROUPS){
    const found=group.branches.filter(branch=>allBranches.some(x=>x.branch===branch));
    const missing=group.branches.filter(branch=>!allBranches.some(x=>x.branch===branch));
    const participants=[...new Set(allBranches.filter(x=>group.branches.includes(x.branch)&&flows.some(f=>f.name===x.name&&f.branch===x.branch)).map(x=>x.name))];
    if(participants.length&&found.length===3){
      groupActivations.push({relation:group.relation,branches:group.branches,participants,status:"成员齐备",missing:[],note:"时间层参与补齐或重复触发组合成员；仍须核查月令、透干、根气、位置及冲破，不能直接断成局。"});
    }else if(participants.length&&found.length===2&&missing.length===1){
      groupActivations.push({relation:group.relation,branches:found,participants,status:"组合不完整",missing,note:"当前只有两支组合线索，尚缺一支，不等同完整成局。"});
    }
  }
  const themeLayers=new Map<string,string[]>();
  for(const contact of pairwiseContacts) for(const relation of contact.relations){
    const key=relation.replace(/（.*?）/g,"").replace(/候选/g,"");
    const existing=themeLayers.get(key)||[];
    existing.push(contact.left.split("")[0],contact.right.split("")[0]);
    themeLayers.set(key,[...new Set(existing)]);
  }
  const repeatedThemes=[...themeLayers.entries()].filter(([,names])=>names.length>=2).map(([theme,names])=>({theme,layers:names,note:"同类关系在多个时间层重复出现，说明该主题值得重点观察；重复不代表吉凶或事件必然发生。"}));
  const synthesis=[
    flows.some(x=>x.name==="大运")?"大运作为较长阶段背景："+flows.find(x=>x.name==="大运")!.stem+flows.find(x=>x.name==="大运")!.branch+"。":"尚未提供当前大运，不能完整判断长期背景。",
    flows.some(x=>x.name==="流年")?"流年作为年度触发层："+flows.find(x=>x.name==="流年")!.stem+flows.find(x=>x.name==="流年")!.branch+"。":"尚未提供流年层。",
    flows.some(x=>x.name==="流月")?"流月作为阶段内短期环境："+flows.find(x=>x.name==="流月")!.stem+flows.find(x=>x.name==="流月")!.branch+"。":"尚未提供流月层。",
    flows.some(x=>x.name==="流日")?"流日作为当天触发线索："+flows.find(x=>x.name==="流日")!.stem+flows.find(x=>x.name==="流日")!.branch+"。":"尚未提供流日层。",
    pairwiseContacts.length?"不同时间层之间存在交互："+pairwiseContacts.map(x=>x.left+"与"+x.right+"（"+x.relations.join("、")+"）").join("；")+"。":"当前时间层之间未发现已编码的直接干支关系。",
    groupActivations.length?"岁运共同参与的组合结构："+groupActivations.map(x=>x.relation+"（"+x.branches.join("、")+"，"+x.status+"）").join("；")+"。":"当前未发现由岁运补齐的三合、三会或三刑组合。",
    repeatedThemes.length?"重复出现的关系主题："+repeatedThemes.map(x=>x.theme+"（"+x.layers.join("、")+"）").join("；")+"。":"暂未发现跨时间层重复的同类关系主题。"
  ];
  return {layers,pairwiseContacts,groupActivations,repeatedThemes,synthesis,warnings:["时间层级按大运、流年、流月、流日分层；大运是背景，流年为年度触发，流月流日是较短期观察，不应简单等权。","本模块只整理时间层干支关系，不自动给出具体事件、概率或应期；仍须结合原局格局、喜用、现实问题与可靠历法。"],ruleVersion:"bazi-temporal-stack-v1"};
}
