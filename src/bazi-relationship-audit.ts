import type { BaziAnalysisReport } from "./bazi-analysis";
import { type Branch } from "./five-elements";
import { branchPairRelations, branchGroupRelations } from "./five-elements";
import { HIDDEN_STEMS, tenGod } from "./bazi-foundation";

export interface BaziVoidAuditEntry {
  pillar: "年柱" | "月柱" | "日柱" | "时柱";
  branch: Branch;
  isVoid: boolean;
  hiddenStems: string[];
  note: string;
}
export interface BaziRelationshipAudit {
  branchNetwork: Array<{left:string;right:string;leftBranch:Branch;rightBranch:Branch;relations:string[]}>;
  partialGroupCandidates:Array<{relation:"三合"|"三会";branches:Branch[];missing:Branch;positions:string[]}>;\n  completeGroupCandidates:Array<{relation:string;branches:Branch[];positions:string[];note:string}>;\n  incompleteGroupCandidates:Array<{relation:"三合"|"三会"|"三刑";branches:Branch[];missing:Branch[];positions:string[];presentCount:number;note:string}>;\n  repeatedBranches:Array<{branch:Branch;positions:string[];count:number;note:string}>;
  dayBranchRole: {branch:Branch;label:string;relations:string[];void:boolean};
  xunKong: {voidBranches:[string,string];entries:BaziVoidAuditEntry[]};
  tenGodBalance: Array<{tenGod:string;visible:number;hidden:number;total:number}>;
  warnings: string[];
  ruleVersion: "bazi-relationship-and-void-audit-v1";
}
/** Four-pillar relation map plus day-pillar xun-kong; no automatic auspicious/inauspicious verdict. */
export function auditBaziRelationships(report:BaziAnalysisReport):BaziRelationshipAudit {
  const chart=report.chart;
  const keys=["year","month","day","hour"] as const;
  const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
  const branchNetwork:BaziRelationshipAudit["branchNetwork"]=[];
  for(let i=0;i<keys.length;i++) for(let j=i+1;j<keys.length;j++) {
    const a=chart[keys[i]].branch as Branch, b=chart[keys[j]].branch as Branch;
    const relations=branchPairRelations(a,b);
    if(relations.length) branchNetwork.push({left:labels[keys[i]],right:labels[keys[j]],leftBranch:a,rightBranch:b,relations});
  }
  const triads:Branch[][]=[["申","子","辰"],["亥","卯","未"],["寅","午","戌"],["巳","酉","丑"]];
  const meetings:Branch[][]=[["寅","卯","辰"],["巳","午","未"],["申","酉","戌"],["亥","子","丑"]];
  const present=keys.map(key=>chart[key].branch as Branch);
  const partialGroupCandidates:BaziRelationshipAudit["partialGroupCandidates"]=[];
  for(const [relation,groups] of [["三合",triads],["三会",meetings]] as const) for(const group of groups) {
    const found=group.filter(x=>present.includes(x));
    if(found.length===2) {
      const missing=group.find(x=>!found.includes(x))!;
      partialGroupCandidates.push({relation,branches:found,missing,positions:keys.filter(key=>found.includes(chart[key].branch as Branch)).map(key=>labels[key])});
    }
  }
  const completeGroupCandidates=branchGroupRelations(present).map(x=>({relation:x.relation,branches:[...x.group],positions:keys.filter(key=>x.group.includes(chart[key].branch as Branch)).map(key=>labels[key]),note:"四柱已齐备该组合成员；是否成局、化局及力量大小仍须审月令、透干、根气、位置与制化。"}));\n  const groupDefinitions:{relation:"三合"|"三会"|"三刑";branches:Branch[]}[]=[\n    {relation:"三合",branches:["申","子","辰"]},{relation:"三合",branches:["亥","卯","未"]},{relation:"三合",branches:["寅","午","戌"]},{relation:"三合",branches:["巳","酉","丑"]},\n    {relation:"三会",branches:["寅","卯","辰"]},{relation:"三会",branches:["巳","午","未"]},{relation:"三会",branches:["申","酉","戌"]},{relation:"三会",branches:["亥","子","丑"]},\n    {relation:"三刑",branches:["寅","巳","申"]},{relation:"三刑",branches:["丑","戌","未"]}\n  ];\n  const incompleteGroupCandidates=groupDefinitions.flatMap(g=>{const found=g.branches.filter(x=>present.includes(x));const missing=g.branches.filter(x=>!present.includes(x));return found.length>0&&missing.length>0?[{relation:g.relation,branches:found,missing,positions:keys.filter(key=>found.includes(chart[key].branch as Branch)).map(key=>labels[key]),presentCount:found.length,note:"仅为不完整组合线索，缺少成员时不能直接当作完整成局。"}]:[];});\n  const repeatedBranches=([...new Set(present)] as Branch[]).flatMap(branch=>{const positions=keys.filter(key=>chart[key].branch===branch).map(key=>labels[key]);return positions.length>1?[{branch,positions,count:positions.length,note:"同一地支重复出现，会加强该支相关议题线索，但不能单独定吉凶。"}]:[];});\n  const voidBranches=chart.dayGanzhi.voidBranches as [string,string];
  const entries=keys.map(key=>{
    const branch=chart[key].branch as Branch;
    const isVoid=voidBranches.includes(branch);
    const hidden=HIDDEN_STEMS[branch].map(x=>x.stem+"（"+tenGod(chart.day.stem,x.stem)+"）");
    return {pillar:labels[key],branch,isVoid,hiddenStems:hidden,note:isVoid?"该柱地支落入日柱旬空范围；须结合旺衰、填实、冲合及流派条件判断。":"该柱地支不在日柱旬空范围。"};
  });
  const tenGodBalance=Object.entries(report.pillars.reduce((acc,p)=>{
    const god=p.stemTenGod;
    acc[god]??={visible:0,hidden:0};
    acc[god].visible++;
    for(const h of p.hiddenStems){acc[h.tenGod]??={visible:0,hidden:0};acc[h.tenGod].hidden++;}
    return acc;
  },{} as Record<string,{visible:number;hidden:number}>)).map(([tenGod,count])=>({tenGod,...count,total:count.visible+count.hidden}));
  return {
    branchNetwork,partialGroupCandidates,completeGroupCandidates,incompleteGroupCandidates,repeatedBranches,
    dayBranchRole:{branch:chart.day.branch,label:"日支（配偶宫/日坐观察位置，具体取象须按问题）",relations:branchNetwork.filter(x=>x.left==="日柱"||x.right==="日柱").flatMap(x=>x.relations),void:voidBranches.includes(chart.day.branch)},
    xunKong:{voidBranches: [voidBranches[0],voidBranches[1]],entries},
    tenGodBalance,
    warnings:[
      "旬空按日柱旬空推算；不等于事情必然落空，须看旺衰、填实、冲合及所论事项。",
      "地支六合、六冲、六害、六破与刑只列关系候选，不自动认定合化、冲散或吉凶。",
      "半合、半会及不完整三刑仅表示组合线索，不等同完整成局或成功化气。",\n      "完整三合、三会或三刑也只说明成员齐备；是否产生实际力量，仍须审查月令、透干、根气、位置与制化。",
      "日支可作为关系与亲密互动的传统观察位置，不等同婚姻结果预测。"
    ],
    ruleVersion:"bazi-relationship-and-void-audit-v1"
  };
}
