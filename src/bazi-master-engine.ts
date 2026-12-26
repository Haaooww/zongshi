import { auditBaziElementCirculation, type BaziElementCirculationAudit } from "./bazi-element-circulation";
import { compareBaziSchools, type BaziCrossSchoolAudit } from "./bazi-cross-school-audit";
import { auditBaziSpecialPatterns, type BaziSpecialPatternAudit } from "./bazi-special-pattern-audit";
import { adjudicateBaziPatterns, type BaziPatternAdjudication } from "./bazi-pattern-adjudication";
import type { BaziAnalysisReport } from "./bazi-analysis";
import { HIDDEN_STEMS, tenGod, type TenGod } from "./bazi-foundation";
import { STEM_ELEMENT, type Stem, type Branch, type Element } from "./five-elements";

export type BaziStrengthConclusion = "偏旺倾向" | "偏弱倾向" | "中和倾向" | "证据交错，暂不定";
export type BaziDomain = "事业" | "财务" | "感情婚姻" | "学习能力" | "家庭人际" | "身心状态";
export interface BaziEvidenceItem {
  source: string;
  tenGod: TenGod;
  element: Element;
  role: "天干透出" | "地支本气" | "地支中气" | "地支余气";
  note: string;
}
export interface BaziUsefulElementDossier {
  primaryDirection: "扶抑候选" | "泄秀制衡候选" | "调候优先复核" | "多路并存，暂不定";
  favourableCandidates: Element[];
  cautionCandidates: Element[];
  rationale: string[];
  unresolved: string[];
}
export interface BaziPatternCandidate {
  name: string;
  monthHiddenStem: Stem;
  tenGod: TenGod;
  status: "有初步条件" | "条件未齐" | "仅作候选";
  reasons: string[];
  missingChecks: string[];
}
export interface BaziDomainReading {
  domain: BaziDomain;
  headline: string;
  potential: string[];
  pressure: string[];
  practicalGuidance: string[];
  evidence: string[];
  boundary: string;
}
export interface BaziMasterReading {
  engineId: "zongshi-bazi-master";
  version: "0.3.0";
  profile: "traditional-synthesis-evidence-first-v1";
  headline: string;
  dayMaster: { stem: Stem; element: Element; plainDescription: string };
  sexContext: "男" | "女" | "未指定";
  strength: { conclusion: BaziStrengthConclusion; evidenceFor: string[]; evidenceAgainst: string[]; explanation: string };
  tenGodDossier: Record<TenGod, { visible: number; hidden: number; plainMeaning: string; evidence: BaziEvidenceItem[] }>;
  patternCandidates: BaziPatternCandidate[];
  specialPatterns: BaziSpecialPatternAudit;
  patternAdjudication: BaziPatternAdjudication;
  elementCirculation: BaziElementCirculationAudit;
  crossSchoolAudit: BaziCrossSchoolAudit;
  usefulElements: BaziUsefulElementDossier;
  climate: { season: string; signals: string[]; notes: string[] };
  domains: BaziDomainReading[];
  integratedNarrative: string[];
  warnings: string[];
  limitations: string[];
}
const GODS: TenGod[] = ["比肩","劫财","食神","伤官","偏财","正财","七杀","正官","偏印","正印"];
const GOD_MEANING: Record<TenGod,string> = {
  比肩:"自主、同辈、执行与自我主张", 劫财:"竞争、协作、资源分配与行动冲劲",
  食神:"表达、技能、创造、稳定产出", 伤官:"创新、表达、突破与规则张力",
  偏财:"机会型资源、市场、人脉与灵活经营", 正财:"稳定收入、预算、责任与长期积累",
  七杀:"压力、挑战、竞争、纪律与承担", 正官:"规则、职位、责任、信誉与秩序",
  偏印:"独立思考、研究、跨界学习与非典型路径", 正印:"学习、支持、知识、保护与系统训练"
};
const ELEMENT_ORDER: Element[] = ["木","火","土","金","水"];
const ELEMENT_GENERATES: Record<Element,Element> = {木:"火",火:"土",土:"金",金:"水",水:"木"};
const ELEMENT_CONTROLS: Record<Element,Element> = {木:"土",土:"水",水:"火",火:"金",金:"木"};
const SEASON: Record<Branch,string> = {
  寅:"春",卯:"春",辰:"春末土",巳:"夏",午:"夏",未:"夏末土",
  申:"秋",酉:"秋",戌:"秋末土",亥:"冬",子:"冬",丑:"冬末土"
};
function blankGodRecord(): BaziMasterReading["tenGodDossier"] {
  return Object.fromEntries(GODS.map(g => [g,{visible:0,hidden:0,plainMeaning:GOD_MEANING[g],evidence:[]}])) as BaziMasterReading["tenGodDossier"];
}
function addUnique(list:string[], value:string) { if(!list.includes(value)) list.push(value); }
function unique<T>(items:T[]):T[] { return [...new Set(items)]; }

/**
 * A full-scope, evidence-first Bazi synthesis layer.
 * It deliberately reports competing pattern/useful-element hypotheses rather than
 * turning a few element counts into a deterministic destiny verdict.
 */
export function buildBaziMasterReading(report:BaziAnalysisReport, options:{sex?:"男"|"女"}={}): BaziMasterReading {
  const chart=report.chart;
  const dm=chart.day.stem as Stem;
  const dmElement=STEM_ELEMENT[dm];
  const dossier=blankGodRecord();
  const allEvidence:BaziEvidenceItem[]=[];
  const keys=["year","month","day","hour"] as const;
  const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
  const visibleElementCounts:Record<Element,number>={木:0,火:0,土:0,金:0,水:0};
  const hiddenElementCounts:Record<Element,number>={木:0,火:0,土:0,金:0,水:0};
  for(const key of keys) {
    const p=chart[key], label=labels[key];
    const god=tenGod(dm,p.stem);
    const visible={source:label+"天干",tenGod:god,element:STEM_ELEMENT[p.stem],role:"天干透出" as const,note:label+"天干透出"+p.stem};
    dossier[god].visible++; dossier[god].evidence.push(visible); allEvidence.push(visible);
    visibleElementCounts[visible.element]++;
    for(const hidden of HIDDEN_STEMS[p.branch]) {
      const hiddenGod=tenGod(dm,hidden.stem);
      const role=hidden.role==="本气"?"地支本气":hidden.role==="中气"?"地支中气":"地支余气";
      const item:BaziEvidenceItem={source:label+"地支"+p.branch,tenGod:hiddenGod,element:hidden.element,role,note:label+p.branch+"藏"+hidden.stem+"（"+hidden.role+"）"};
      dossier[hiddenGod].hidden++; dossier[hiddenGod].evidence.push(item); allEvidence.push(item);
      hiddenElementCounts[hidden.element]++;
    }
  }

  const supportGods:TenGod[]=["比肩","劫财","正印","偏印"];
  const outputGods:TenGod[]=["食神","伤官"];
  const wealthGods:TenGod[]=["正财","偏财"];
  const authorityGods:TenGod[]=["正官","七杀"];
  const support=allEvidence.filter(x=>supportGods.includes(x.tenGod));
  const drain=allEvidence.filter(x=>[...outputGods,...wealthGods,...authorityGods].includes(x.tenGod));
  const roots=allEvidence.filter(x=>x.element===dmElement&&x.role!=="天干透出");
  const monthRelation=report.strengthEvidence.monthSeasonRelation;
  const monthSupport=monthRelation==="得令同气"||monthRelation==="月令生扶";
  const hasStrongRoot=roots.some(x=>x.role==="地支本气")||roots.filter(x=>x.role==="地支中气").length>=2;
  const hasVisibleSupport=support.some(x=>x.role==="天干透出");
  const evidenceFor:string[]=[];
  const evidenceAgainst:string[]=[];
  if(monthSupport) evidenceFor.push("月令对日主有直接帮助（"+monthRelation+"）。");
  else evidenceAgainst.push("月令未直接扶助日主（"+monthRelation+"），需检查其他根气与透干。");
  if(hasStrongRoot) evidenceFor.push("地支中存在日主同五行根气，不是完全无根。");
  else evidenceAgainst.push("日主同类根气偏少或不显，根基需要重点核查。");
  if(hasVisibleSupport) evidenceFor.push("天干可见同类或印星支持。");
  else evidenceAgainst.push("天干表层缺少明显同类或印星透出。");
  if(support.some(x=>x.role==="地支本气")) evidenceFor.push("至少一处地支本气直接提供同类或印星支持，根气层次值得重视。");
  if(drain.some(x=>x.role==="天干透出")) evidenceAgainst.push("食伤、财星或官杀有天干透出，需核实其是否得根并形成实际作用。");
  const positiveSignals=(monthSupport?1:0)+(hasStrongRoot?1:0)+(hasVisibleSupport?1:0);
  const negativeSignals=(!monthSupport?1:0)+(!hasStrongRoot?1:0)+(!hasVisibleSupport?1:0);
  let strength:BaziStrengthConclusion="证据交错，暂不定";
  if(positiveSignals===3&&!drain.some(x=>x.role==="天干透出")) strength="偏旺倾向";
  else if(negativeSignals===3) strength="偏弱倾向";
  else strength="证据交错，暂不定";
  const strengthExplanation=strength==="偏旺倾向"?"月令、根气与透干的扶助证据相对完整，但仍需检验合化、冲刑、司令深浅和格局。":
    strength==="偏弱倾向"?"月令、根气与透干的支持均较有限，泄耗克制线索相对突出；仍须检查暗根、调候和特殊格局。":
    strength==="中和倾向"?"扶助与泄耗证据暂时接近，不能单凭五行数量决定旺衰。":
    "不同层面的证据互有矛盾，暂不强定身强或身弱；保留两套推演路线。";

  const monthBranch=chart.month.branch as Branch;
  const patternCandidates:BaziPatternCandidate[]=HIDDEN_STEMS[monthBranch].map(hidden=>{
    const god=tenGod(dm,hidden.stem);
    const visible=dossier[god].visible>0;
    return {
      name:god+"格候选"+(hidden.role==="本气"?"（月令本气）":"（月令藏干）"),
      monthHiddenStem:hidden.stem,tenGod:god,
      status:visible?"条件未齐":"仅作候选",
      reasons:[
        "月令"+monthBranch+"藏"+hidden.stem+"（"+hidden.role+"），以日主"+dm+"换算为"+god+"。",
        visible?"对应十神在天干有透出线索。":"四柱天干未见该司令十神透出。"
      ],
      missingChecks:["出生时刻距交节的日数与分日司令深浅","司令是否得根、是否透干及是否受制","全局是否受到合化、冲克、制化","是否符合所选门派的成格条件","是否存在从格、化气、专旺等特殊格局"]
    } as BaziPatternCandidate;
  });

  const season=SEASON[monthBranch];
  const climateSignals:string[]=[];
  if(["冬","冬末土"].includes(season)&&visibleElementCounts.火+hiddenElementCounts.火===0) climateSignals.push("寒局缺少明显火暖线索");
  if(["夏","夏末土"].includes(season)&&visibleElementCounts.水+hiddenElementCounts.水===0) climateSignals.push("热局缺少明显水润线索");
  if(["秋","秋末土"].includes(season)&&visibleElementCounts.水+hiddenElementCounts.水===0) climateSignals.push("秋燥润泽线索不足");
  if(climateSignals.length===0) climateSignals.push("未发现单一缺项即可定论的调候信号");
  const usefulElements:BaziUsefulElementDossier;
  if(strength==="偏弱倾向") {
    usefulElements={primaryDirection:"扶抑候选",favourableCandidates:unique([dmElement,...ELEMENT_ORDER.filter(e=>ELEMENT_GENERATES[e]===dmElement)]),cautionCandidates:unique([ELEMENT_GENERATES[dmElement],ELEMENT_CONTROLS[dmElement],...ELEMENT_ORDER.filter(e=>ELEMENT_CONTROLS[e]===dmElement)]),rationale:["若身弱路线成立，通常先考察能生扶日主的印星与同类比劫。","仍需检查扶助是否造成寒湿、燥热或破坏格局。"],unresolved:["先复核月令司令与日主通根，再决定扶抑优先级。"]};
  } else if(strength==="偏旺倾向") {
    usefulElements={primaryDirection:"泄秀制衡候选",favourableCandidates:unique([ELEMENT_GENERATES[dmElement],ELEMENT_CONTROLS[dmElement],...ELEMENT_ORDER.filter(e=>ELEMENT_CONTROLS[e]===dmElement)]),cautionCandidates:unique([dmElement,...ELEMENT_ORDER.filter(e=>ELEMENT_GENERATES[e]===dmElement)]),rationale:["若身旺路线成立，可优先检验食伤泄秀、财星耗身、官杀制身是否有力。","制衡不能只看五行出现与否，须检查根气、透干和组合条件。"],unresolved:["若构成从旺、专旺或化气等特殊格局，普通扶抑取用可能不适用。"]};
  } else {
    usefulElements={primaryDirection:"多路并存，暂不定",favourableCandidates:unique([dmElement,ELEMENT_GENERATES[dmElement],ELEMENT_CONTROLS[dmElement]]),cautionCandidates:[],rationale:["身强弱证据交错，不能先定扶抑用神。","先分别检验扶抑、调候、格局三条路线，再比较是否一致。"],unresolved:["当前资料不足以给出唯一喜用神；列出候选而不让用户猜选。"]};
  }
  if(climateSignals.some(x=>x.includes("寒局")||x.includes("热局")||x.includes("秋燥"))) {
    usefulElements.primaryDirection="调候优先复核";
    usefulElements.rationale.push("季节寒暖燥湿出现明显提示，调候可能影响扶抑取用顺序。");
    usefulElements.unresolved.push("需结合精确节气、调候古法与全局组合核对，不因缺某元素就直接判喜忌。");
  }

  const spouseGods:TenGod[]=options.sex==="男"?["正财","偏财"]:options.sex==="女"?["正官","七杀"]:["正财","偏财","正官","七杀"];
  const spouseLabel=options.sex==="男"?"传统男命常以财星观察伴侣象义":options.sex==="女"?"传统女命常以官杀观察伴侣象义":"未指定性别，暂并列财星与官杀两种传统观察口径";
  const domains: BaziDomainReading[]=[
    {domain:"事业",headline:"事业看能力输出、责任结构与机会来源",potential:unique([...outputGods,...authorityGods].filter(g=>dossier[g].visible+dossier[g].hidden>0).map(g=>GOD_MEANING[g])),pressure:unique([...authorityGods,...wealthGods].filter(g=>dossier[g].visible+dossier[g].hidden>0).map(g=>GOD_MEANING[g])),practicalGuidance:["把能力转化为可验证的成果，观察职位、制度与市场机会是否匹配。","重要转职或创业决定应结合现实现金流、合同与行业周期。"],evidence:allEvidence.filter(x=>[...outputGods,...authorityGods].includes(x.tenGod)).map(x=>x.note),boundary:"十神象义不是职业定论；不能据此断言必定升职、失业或创业成功。"},
    {domain:"财务",headline:"财务看资源获取、稳定积累与风险管理",potential:wealthGods.filter(g=>dossier[g].visible+dossier[g].hidden>0).map(g=>GOD_MEANING[g]),pressure:["财星是否有根、是否受制、是否与日主承载能力匹配，仍需进一步审计。"],practicalGuidance:["区分收入能力、现金流和资产积累，不把偏财象义等同投机获利。","重大财务决策以预算、负债、合同和风险承受能力为准。"],evidence:allEvidence.filter(x=>wealthGods.includes(x.tenGod)).map(x=>x.note),boundary:"八字不能保证财富金额、投资回报或某笔交易结果。"},
    {domain:"感情婚姻",headline:"关系看互动模式、承诺结构与沟通压力",potential:["观察命局中关系象义是否有支持与协调线索。"],pressure:["配偶星、日支及刑冲合害需结合性别口径、宫位和大运流年分别分析。"],practicalGuidance:["以沟通、尊重、边界与实际行动判断关系，不以单一十神给伴侣贴标签。"],evidence:allEvidence.filter(x=>spouseGods.includes(x.tenGod)).map(x=>x.note),boundary:"本层不判断必婚、离婚、出轨或伴侣身份；性别与配偶星取法存在流派差异。"},
    {domain:"学习能力",headline:"学习看吸收、研究、表达与持续练习",potential:unique(["知识吸收与系统训练","独立研究与技能迁移"].filter((_,i)=>i===0?dossier["正印"].visible+dossier["正印"].hidden+dossier["偏印"].visible+dossier["偏印"].hidden>0:dossier["偏印"].visible+dossier["偏印"].hidden>0)),pressure:["印星多不等于成绩必然好，仍要看食伤输出、专注习惯与训练环境。"],practicalGuidance:["把学习拆成输入、练习、反馈和输出四步，按成果检验方法。"],evidence:allEvidence.filter(x=>["正印","偏印","食神","伤官"].includes(x.tenGod)).map(x=>x.note),boundary:"不预测考试分数或智力，不替代教育评估。"},
    {domain:"家庭人际",headline:"人际看同辈互动、支持网络与资源边界",potential:["同类与印星可作为支持网络、协作及学习资源的传统观察角度。"],pressure:["比劫与财星关系需结合强弱、位置及实际互动，不作好坏人格标签。"],practicalGuidance:["明确合作分工、资金边界与责任归属，减少人情与账目混淆。"],evidence:allEvidence.filter(x=>["比肩","劫财","正印","偏印"].includes(x.tenGod)).map(x=>x.note),boundary:"不以八字给家人或朋友作固定性格判决。"},
    {domain:"身心状态",headline:"只作生活节律与压力管理的传统象义提醒",potential:["可把命局象义转化为作息、运动、休息与压力管理的自我观察。"],pressure:["五行不平衡不是医学诊断，也不能推断具体疾病。"],practicalGuidance:["有症状应寻求合格医疗专业人员；规律作息与体检以医学建议为准。"],evidence:["本模块没有建立疾病诊断规则。"],boundary:"绝不根据五行或十神诊断疾病、怀孕、生死或寿命。"}
  ];
  const specialPatterns=auditBaziSpecialPatterns(report);
  const patternAdjudication=adjudicateBaziPatterns(report);
  const elementCirculation=auditBaziElementCirculation(report);
  const provisionalReading={patternAdjudication,elementCirculation,strength:{conclusion:strength,evidenceFor,evidenceAgainst,explanation:strengthExplanation},patternCandidates,specialPatterns,usefulElements,climate:{season,signals:climateSignals,notes:["月令季节只是调候入口；精确寒暖燥湿需参考交节时刻、出生地气候与传统调候规则。","五行数量不直接等于旺衰力量。"]}} as BaziMasterReading;
  const crossSchoolAudit=compareBaziSchools(provisionalReading);
  const integratedNarrative=[
    "命局以日主"+dm+"（"+dmElement+"）为分析中心；四柱、藏干、十神和月令证据已分别列出。",
    "当前旺衰判断："+strength+"。"+strengthExplanation,
    "喜用方向："+usefulElements.primaryDirection+"；候选"+usefulElements.favourableCandidates.join("、")+"。这些是待复核方向，不是已定用神。",
    "多流派交叉比较："+crossSchoolAudit.overall+"；"+crossSchoolAudit.synthesis[0],
    "月令"+monthBranch+"属"+season+"时段，调候线索："+climateSignals.join("；")+"。",
    "五行流通审计："+elementCirculation.circulation+"；通关候选"+elementCirculation.controlConflicts.filter(x=>x.mediatorPresent).map(x=>x.mediator).join("、")+"。缺项不等于需要机械补五行。",
    "格局候选包括"+patternCandidates.map(x=>x.name).join("、")+"；月令透干与根气审查："+patternAdjudication.overall[1]+"；特殊格局筛查："+auditBaziSpecialPatterns(report).candidates.map(x=>x.name+"（"+x.status+"）").join("、")+"；尚未满足全部成格审查，暂不定格。"
  ];

  return {
    engineId:"zongshi-bazi-master",version:"0.3.0",profile:"traditional-synthesis-evidence-first-v1",
    headline:"四柱已完成多层证据综合；喜忌与格局保留候选，不草率定论",
    dayMaster:{stem:dm,element:dmElement,plainDescription:"日主为"+dm+"，五行属"+dmElement+"；它是传统八字分析的中心参照，并非单独的人格标签。"},
    sexContext:options.sex??"未指定",
    strength:{conclusion:strength,evidenceFor,evidenceAgainst,explanation:strengthExplanation},
    tenGodDossier:dossier,patternCandidates,specialPatterns,patternAdjudication,elementCirculation,crossSchoolAudit,usefulElements,
    climate:{season,signals:climateSignals,notes:["月令季节只是调候入口；精确寒暖燥湿需参考交节时刻、出生地气候与传统调候规则。","五行数量不直接等于旺衰力量。"]},
    domains,integratedNarrative,
    warnings:[
      "本报告是传统子平命理规则的可解释研究输出，不是统计学验证的命运预测。",
      "月令本气、中气、余气均已逐项审查透干与根气；尚未按出生后交节时长和门派表自动裁定分日司令，格局和喜用神因此只作候选。",
      "节气采用离线低精度太阳视黄经近似；时区、出生地点经度及真太阳时输入不准确时，年柱、月柱、日柱或时柱可能发生变化。"
    ],
    limitations:[
      "已加入节气与真太阳时离线近似计算，但尚未接入权威天文历表、历史时区数据库、夏令时与高纬度特殊日照数据。",
      "已加入月令格局透干/根气账本、从格/专旺/化气初筛及合化条件审查；完整门派格局成立规则、调候古法、病药法和多流派优先级仍未完成。",
      "大运起运年龄仍依赖精确节气距离及所选流派换算，不能由默认年龄替代。",
      "流年、流月、流日已加入原局干支触发审计；岁运并临、伏吟及刑冲会合只作关系提示，完整反吟规则、力量裁定、喜忌应事与精确应期仍需专门引擎。"
    ]
  };
}
