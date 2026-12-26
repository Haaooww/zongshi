import type { BaziMasterReading } from "./bazi-master-engine";
import type { BaziDomainAuditItem } from "./bazi-life-domain-audit";

export type BaziQuestionTopic = "事业发展"|"收入财富"|"婚恋关系"|"学业考试"|"家庭父母"|"合作人际"|"流年应期"|"综合";
export interface BaziQuestionReading {
  question:string;
  followUpContext:string[];
  topics:BaziQuestionTopic[];
  topic:BaziQuestionTopic;
  matchedDomain?:BaziDomainAuditItem["domain"];
  directAnswer:string;
  supportiveEvidence:string[];
  pressureEvidence:string[];
  realityChecks:string[];
  nextAnalysis:string[];
  evidenceExplanations:Array<{title:string;meaning:string;supports:string;doesNotProve:string}>;
  timeIntent?:{kind:"year"|"range"|"month"|"unspecified";startYear?:number;endYear?:number;raw:string};
  confidenceBoundary:string[];
  ruleVersion:"bazi-question-reading-v2";
}
const TOPIC_RULES:Array<{topic:BaziQuestionTopic;keywords:string[];domain?:BaziDomainAuditItem["domain"]}>= [
 {topic:"事业发展",domain:"事业",keywords:["工作","事业","升职","升迁","跳槽","转职","转行","创业","老板","职位","职业","求职","面试","事业运"]},
 {topic:"收入财富",domain:"财务",keywords:["财","财富","收入","赚钱","挣钱","生意","订单","客户","现金流","投资","资产","存款","破财","财运"]},
 {topic:"婚恋关系",domain:"婚姻关系",keywords:["感情","婚姻","结婚","恋爱","对象","伴侣","配偶","桃花","离婚","复合","婚恋","另一半"]},
 {topic:"学业考试",domain:"学习进修",keywords:["学习","考试","成绩","升学","读书","考证","进修","论文"]},
 {topic:"家庭父母",domain:"家庭父母",keywords:["父母","家庭","家人","长辈","亲子","子女","家宅"]},
 {topic:"合作人际",domain:"同辈合作",keywords:["合作","合伙","朋友","同事","人际","伙伴","团队","合约","分账"]},
 {topic:"流年应期",keywords:["今年","明年","后年","未来","几年","何时","什么时候","几时","哪一年","哪月","时机","应期","大运","流年","流月"]}
];
const unique=<T,>(items:T[]):T[]=>[...new Set(items)];
function parseTimeIntent(q:string):BaziQuestionReading["timeIntent"] {
 const range=q.match(/(20\d{2})\s*(?:年?\s*(?:到|至|—|－|-))\s*(20\d{2})/);
 if(range) return {kind:"range",startYear:Number(range[1]),endYear:Number(range[2]),raw:range[0]};
 const year=q.match(/(20\d{2})年?/);
 if(year) return {kind:"year",startYear:Number(year[1]),endYear:Number(year[1]),raw:year[0]};
 if(/今年|明年|后年|未来几年|未来三年|未来两年/.test(q)) return {kind:"range",raw:(q.match(/今年|明年|后年|未来几年|未来三年|未来两年/)||[""])[0]};
 if(/哪月|几月|月份|月运|流月/.test(q)) return {kind:"month",raw:"月份/流月"};
 if(/何时|什么时候|几时|时机|应期|近期/.test(q)) return {kind:"unspecified",raw:"未指定具体时间"};
 return undefined;
}
/** Multi-intent deterministic routing. Users can override the primary topic explicitly. */
export function interpretBaziQuestion(question:string,reading:BaziMasterReading,preferredTopic?:BaziQuestionTopic,previousQuestions:string[]=[]):BaziQuestionReading {
 const q=question.trim();
 if(!q) throw new Error("请先写下你最想问的八字问题。");
 const topics=TOPIC_RULES.filter(rule=>rule.keywords.some(word=>q.includes(word))).map(x=>x.topic);
 const selected=preferredTopic??topics[0]??"综合";
 const allTopics=unique([selected,...topics]);
 const matched=TOPIC_RULES.find(rule=>rule.topic===selected);
 const evidence=matched?.domain?reading.domainAudit.domains.find(x=>x.domain===matched.domain):undefined;
 const timeIntent=parseTimeIntent(q);
 const timing=allTopics.includes("流年应期")||!!timeIntent;
 const supportiveEvidence=unique(allTopics.flatMap(topic=>{const d=TOPIC_RULES.find(x=>x.topic===topic)?.domain;return d?reading.domainAudit.domains.find(x=>x.domain===d)?.supportiveEvidence??[]:[];}));
 const pressureEvidence=unique(allTopics.flatMap(topic=>{const d=TOPIC_RULES.find(x=>x.topic===topic)?.domain;return d?reading.domainAudit.domains.find(x=>x.domain===d)?.pressureEvidence??[]:[];}));
 const realityChecks=unique(allTopics.flatMap(topic=>{const d=TOPIC_RULES.find(x=>x.topic===topic)?.domain;return d?reading.domainAudit.domains.find(x=>x.domain===d)?.practicalQuestions??[]:[];}));
 const nextAnalysis:string[]=[];
 if(previousQuestions.length) nextAnalysis.push("本次追问延续了此前 "+previousQuestions.length+" 条问题记录；系统仍以当前问题为主，不会把旧问题当成新的命盘事实。");
 if(timing) nextAnalysis.push("已识别时间意图。请在岁运时间轴指定目标年份/月份；系统应同时核对大运、流年、流月，不能仅凭本命盘断定应期。");
 if(allTopics.includes("事业发展")) nextAnalysis.push("区分求职、转职、升迁与创业，联动官杀、印星、食伤及目标岁运。");
 if(allTopics.includes("收入财富")) nextAnalysis.push("区分工资、经营、合作收益与资产积累；投资决策仍以现金流、合同和风险评估为准。");
 if(allTopics.includes("婚恋关系")) nextAnalysis.push("结合日支、配偶星取法、双方现实互动与岁运；合盘须取得双方独立出生资料。");
 if(allTopics.includes("学业考试")) nextAnalysis.push("分别观察知识吸收、练习输出与考试时间，不推断智力或保证成绩。");
 if(allTopics.includes("家庭父母")) nextAnalysis.push("只讨论家庭角色、支持与责任，不推断亲友寿命或疾病。");
 if(allTopics.includes("合作人际")) nextAnalysis.push("将出资、分工、决策权、账目和退出机制落实到现实协议。");
 if(!nextAnalysis.length) nextAnalysis.push("把问题缩小为一件可观察、可验证的具体事情，并补充时间范围。");
 const evidenceExplanations=[
  {title:"支持线索",meaning:"命盘中与所选专题有关的结构提示。",supports:"说明某种倾向或可用条件值得观察。",doesNotProve:"不证明事件一定发生，也不代表成功概率。"},
  {title:"压力线索",meaning:"同一专题中可能形成限制、消耗或需要处理的结构。",supports:"提示现实中应优先核对的风险点。",doesNotProve:"不代表必然失败或关系破裂。"},
  {title:"现实核对",meaning:"把传统象义转换成可观察的现实问题。",supports:"帮助用户用合同、行动、沟通、成果等资料验证。",doesNotProve:"不能由命盘替代现实证据。"}
 ];
 return {question:q,followUpContext:previousQuestions.slice(-5),topics:allTopics,topic:selected,...(evidence?{matchedDomain:evidence.domain}:{}),
  directAnswer:evidence?"优先从「"+evidence.domain+"」切入，同时保留其他识别到的主题："+allTopics.join("、")+"。命盘提供结构线索，不是事件保证。":timing?"这是时间窗口问题。必须指定目标日期并联动大运、流年、流月，不能仅凭本命盘指定必然应期。":"这是综合问题。先核对日主承载、月令格局、调候与多流派分歧，再逐项检查对应领域。",
  supportiveEvidence,pressureEvidence,realityChecks,nextAnalysis:unique(nextAnalysis),evidenceExplanations,...(timeIntent?{timeIntent}:{}),
  confidenceBoundary:["主题识别采用可解释关键词规则，支持多主题并允许用户手动纠正；仍可能漏掉隐喻或复杂语义。","本报告只读取当前命盘已有证据，不读取其他用户私人对话，也不宣称经过用户数据库统计。","命理解释不是统计学概率，不保证现实事件；医疗、法律、投资等问题必须以专业意见和现实资料为准。"],
  ruleVersion:"bazi-question-reading-v2"
 };
}
