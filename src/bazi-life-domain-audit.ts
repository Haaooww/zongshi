import type { BaziAnalysisReport } from "./bazi-analysis";
import { HIDDEN_STEMS, tenGod, type TenGod } from "./bazi-foundation";
import { branchPairRelations, STEM_ELEMENT, controls, type Branch, type Element } from "./five-elements";

export type BaziLifeDomain = "事业"|"财务"|"婚姻关系"|"学习进修"|"家庭父母"|"同辈合作";
export interface BaziDomainEvidence { pillar:string; location:string; tenGod:TenGod; element:Element; visible:boolean; rooted:boolean; note:string; }
export interface BaziDomainAuditItem { domain:BaziLifeDomain; headline:string; supportiveEvidence:string[]; pressureEvidence:string[]; interactionEvidence:string[]; practicalQuestions:string[]; boundary:string; }
export interface BaziDomainAudit { dayMasterElement:Element; tenGodInventory:Record<TenGod,{visible:number;hidden:number;rootedVisible:number}>; evidence:BaziDomainEvidence[]; domains:BaziDomainAuditItem[]; warnings:string[]; ruleVersion:"bazi-life-domain-evidence-v1"; }
const GODS:TenGod[]=["比肩","劫财","食神","伤官","偏财","正财","七杀","正官","偏印","正印"];
const KEYS=["year","month","day","hour"] as const;
const LABELS={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
const WEALTH_TOMB:Record<Element,Branch>={木:"未",火:"戌",土:"辰",金:"丑",水:"辰"};

/** Evidence-indexed life-domain analysis. It produces questions and tendencies, never guaranteed events. */
export function auditBaziLifeDomains(report:BaziAnalysisReport,sex?:"男"|"女"):BaziDomainAudit {
 const c=report.chart, dm=c.day.stem, dmElement=STEM_ELEMENT[dm];
 const inventory=Object.fromEntries(GODS.map(g=>[g,{visible:0,hidden:0,rootedVisible:0}])) as BaziDomainAudit["tenGodInventory"];
 const evidence:BaziDomainEvidence[]=[];
 for(const key of KEYS){
  const p=c[key],label=LABELS[key],god=tenGod(dm,p.stem);
  const rooted=KEYS.some(rootKey=>HIDDEN_STEMS[c[rootKey].branch].some(h=>h.stem===p.stem));
  inventory[god].visible++;if(rooted)inventory[god].rootedVisible++;
  evidence.push({pillar:label,location:"天干",tenGod:god,element:STEM_ELEMENT[p.stem],visible:true,rooted,note:label+"天干"+p.stem+"为"+god+(rooted?"，透干有根。":"，透干未见同干根气。")});
  for(const h of HIDDEN_STEMS[p.branch]){const hg=tenGod(dm,h.stem);inventory[hg].hidden++;evidence.push({pillar:label,location:p.branch+"藏"+h.stem+"（"+h.role+"）",tenGod:hg,element:h.element,visible:false,rooted:true,note:label+p.branch+"藏"+h.stem+"（"+h.role+"）为"+hg+"。"});}
 }
 const total=(g:TenGod)=>inventory[g].visible+inventory[g].hidden;
 const spouseGods:TenGod[]=sex==="男"?["正财","偏财"]:sex==="女"?["正官","七杀"]:["正财","偏财","正官","七杀"];
 const spouseEvidence=evidence.filter(x=>spouseGods.includes(x.tenGod));
 const dayBranch=c.day.branch as Branch;
 const dayBranchContacts=KEYS.filter(k=>k!=="day").flatMap(k=>{const b=c[k].branch as Branch;const r=branchPairRelations(dayBranch,b);return r.length?[LABELS[k]+b+"与日支"+dayBranch+"有"+r.join("、")]:[];});
 const careerSupport=evidence.filter(x=>["正官","七杀","正印","偏印","食神","伤官"].includes(x.tenGod));
 const careerPotential=careerSupport.filter(x=>["正官","正印","偏印","食神"].includes(x.tenGod));
 const careerPressure=careerSupport.filter(x=>["七杀","伤官"].includes(x.tenGod));
 const wealth=evidence.filter(x=>["正财","偏财"].includes(x.tenGod));
 const wealthElement=Object.entries({木:"土",土:"水",水:"火",火:"金",金:"木"} as Record<Element,Element>).find(([source])=>source===dmElement)?.[1] as Element;
 const wealthStore=WEALTH_TOMB[wealthElement];
 const storePositions=KEYS.filter(k=>c[k].branch===wealthStore).map(k=>LABELS[k]);
 const study=evidence.filter(x=>["正印","偏印","食神","伤官"].includes(x.tenGod));
 const familyGods:TenGod[]=sex==="男"?["正印","偏印","正财"]:sex==="女"?["正印","偏印","正财"]:["正印","偏印","正财"];
 const peers=evidence.filter(x=>["比肩","劫财"].includes(x.tenGod));
 const make=(domain:BaziLifeDomain,headline:string,supportiveEvidence:string[],pressureEvidence:string[],interactionEvidence:string[],practicalQuestions:string[],boundary:string):BaziDomainAuditItem=>({domain,headline,supportiveEvidence,pressureEvidence,interactionEvidence,practicalQuestions,boundary});
 const domains:BaziDomainAuditItem[]=[
  make("事业","事业专题：看责任、专业、输出与制度之间能否形成闭环",careerPotential.map(x=>x.note),careerPressure.map(x=>x.note),careerSupport.filter(x=>x.pillar==="月柱"||x.pillar==="时柱").map(x=>x.note),["目前更适合以专业深度、管理责任还是市场输出建立价值？","遇到制度压力时，是用专业、沟通还是流程改善来化解？"],"官杀、印星和食伤是传统职业象义，不等同职位、行业或升迁保证。"),
  make("财务","财务专题：看财星来源、日主承载与资源管理",wealth.map(x=>x.note),total("劫财")+total("比肩")>0?["比劫线索存在，合作资金、分账与资源边界值得特别管理。"]:[],[storePositions.length?"命局见传统财库地支候选"+wealthStore+"（"+storePositions.join("、")+"）；有库不等于有财或必能存财。":"未见该财星五行对应的传统墓库地支候选。"],["收入来自稳定专业、经营机会还是合作资源？","是否把现金流、利润、应收账款和资产积累分开管理？"],"财星数量和财库候选不能预测财富金额、投资回报或交易成败。"),
  make("婚姻关系","关系专题：看配偶星、日支关系宫与现实互动",spouseEvidence.map(x=>x.note),spouseEvidence.length?[]:["按当前性别口径未见配偶星直接证据；不等于无婚姻或无伴侣。"],dayBranchContacts,["关系中最需要建立的是沟通、承诺、分工还是边界？","现实互动是否与命盘象义提示的压力点相互印证？"],"配偶星取法存在性别与流派差异；日支关系不用于断言婚姻成败、出轨或伴侣身份。"),
  make("学习进修","学习专题：看吸收、研究、练习与表达输出",study.filter(x=>["正印","偏印"].includes(x.tenGod)).map(x=>x.note),study.filter(x=>["伤官"].includes(x.tenGod)).map(x=>x.note),study.filter(x=>["食神","伤官"].includes(x.tenGod)).map(x=>x.note),["学习是否有稳定输入、刻意练习、反馈和成果输出？","专业知识能否转化为可展示的作品或解决方案？"],"印食伤只提供传统学习象义，不预测智力、学历或考试成绩。"),
  make("家庭父母","家庭专题：看支持资源、责任与家庭角色",evidence.filter(x=>["正印","偏印","正财"].includes(x.tenGod)&&x.pillar==="年柱").map(x=>x.note),evidence.filter(x=>["偏财","七杀"].includes(x.tenGod)&&x.pillar==="年柱").map(x=>x.note),["年柱"+c.year.ganzhi+"作为早期家庭与外部环境的传统观察位；须结合真实成长经历。"],["家庭支持与个人责任如何平衡？","哪些家庭事务需要明确沟通和边界？"],"年柱象义不是对父母寿命、健康、身份或家庭事实的判决。"),
  make("同辈合作","合作专题：看比劫结构、协作与资源边界",peers.map(x=>x.note),total("劫财")>0?["劫财象义提示竞争、分账或资源分配议题值得管理。"]:[],evidence.filter(x=>x.pillar==="月柱"&&["比肩","劫财"].includes(x.tenGod)).map(x=>x.note),["合作前是否明确出资、职责、决策权和退出机制？","人情往来是否有清晰账目和责任记录？"],"比劫不代表朋友必然背叛或竞争；合作结果以合同、能力和执行为准。")
 ];
 return {dayMasterElement:dmElement,tenGodInventory:inventory,evidence,domains,warnings:["专题分析从四柱透干、藏干、柱位与关系提取证据；证据多寡不直接等于力量大小。","所有专题均为传统象义分析，不可替代现实资料、专业判断或确定性预测。","身体健康不在此模块作五行诊断；任何症状应由合格医疗人员评估。"],ruleVersion:"bazi-life-domain-evidence-v1"};
}