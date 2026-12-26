import type { BaziMasterReading } from "./bazi-master-engine";
import type { BaziDomainAuditItem } from "./bazi-life-domain-audit";

export type BaziQuestionTopic = "事业发展"|"收入财富"|"婚恋关系"|"学业考试"|"家庭父母"|"合作人际"|"流年应期"|"综合";
export interface BaziQuestionReading {
  question:string;
  topic:BaziQuestionTopic;
  matchedDomain?:BaziDomainAuditItem["domain"];
  directAnswer:string;
  supportiveEvidence:string[];
  pressureEvidence:string[];
  realityChecks:string[];
  nextAnalysis:string[];
  confidenceBoundary:string[];
  ruleVersion:"bazi-question-reading-v1";
}
const TOPIC_RULES:Array<{topic:BaziQuestionTopic;keywords:string[];domain?:BaziDomainAuditItem["domain"]}>= [
 {topic:"事业发展",domain:"事业",keywords:["工作","事业","升职","升迁","跳槽","转职","转行","创业","老板","职位","职业","求职","面试","事业运"]},
 {topic:"收入财富",domain:"财务",keywords:["财","财富","收入","赚钱","挣钱","生意","订单","客户","现金流","投资","资产","存款","破财","财运"]},
 {topic:"婚恋关系",domain:"婚姻关系",keywords:["感情","婚姻","结婚","恋爱","对象","伴侣","配偶","桃花","离婚","复合","婚恋","另一半"]},
 {topic:"学业考试",domain:"学习进修",keywords:["学习","考试","成绩","升学","读书","考证","进修","论文","面试考试"]},
 {topic:"家庭父母",domain:"家庭父母",keywords:["父母","家庭","家人","长辈","亲子","子女","家宅"]},
 {topic:"合作人际",domain:"同辈合作",keywords:["合作","合伙","朋友","同事","人际","伙伴","团队","合约","分账"]},
 {topic:"流年应期",keywords:["今年","明年","何时","什么时候","几时","哪一年","哪月","时机","应期","未来","近期","大运","流年","流月"]}
];
const unique=(items:string[])=>[...new Set(items)];
/**
 * Turns a natural-language life question into a domain-focused evidence brief.
 * This is deterministic routing over the existing chart audit, not an LLM and
 * not a claim that keyword matching understands every nuanced question.
 */
export function interpretBaziQuestion(question:string,reading:BaziMasterReading):BaziQuestionReading {
 const q=question.trim();
 if(!q) throw new Error("请先写下你最想问的八字问题。");
 const matched=TOPIC_RULES.find(rule=>rule.keywords.some(word=>q.includes(word)));
 const topic=matched?.topic??"综合";
 const domain=matched?.domain?reading.domainAudit.domains.find(x=>x.domain===matched.domain):undefined;
 const timing=topic==="流年应期"||/(今年|明年|何时|什么时候|几时|哪一年|哪月|时机|应期|未来|近期)/.test(q);
 const evidence=domain;
 const directAnswer=evidence
  ? "这类问题应优先看「"+evidence.domain+"」专题。命盘目前提供的是倾向与结构线索，不是事件保证；先看支持条件，再看压力点，并用现实情况核对。"
  : timing
   ? "你问的是时间与机会窗口。单看本命盘不能负责任地指定某年必然发生；需要把目标年份/月份与大运、流年、流月逐层叠合。"
   : "这属于综合问题。先从日主承载、月令格局、调候与多流派分歧建立底盘，再根据问题选择对应生活领域，不用单一十神直接下结论。";
 const supportiveEvidence=evidence?.supportiveEvidence??[];
 const pressureEvidence=evidence?.pressureEvidence??[];
 const realityChecks=evidence?.practicalQuestions??[];
 const nextAnalysis:string[]=[];
 if(timing) nextAnalysis.push("补充你关心的具体年份或时间范围，再调用大运、流年、流月分析；临近立春或交节须复核历表。");
 if(topic==="事业发展") nextAnalysis.push("进一步联动官杀、印星、食伤、月柱与目标年份的岁运关系，区分求职、转职、升迁和创业，不混为一谈。");
 if(topic==="收入财富") nextAnalysis.push("进一步区分工资收入、经营收入、合作收益与资产积累；涉及投资时必须以现金流、风险和现实资料判断。");
 if(topic==="婚恋关系") nextAnalysis.push("结合日支、配偶星取法、双方真实互动与岁运触发；若要合盘，必须另行取得双方准确出生资料并明确流派。");
 if(topic==="学业考试") nextAnalysis.push("结合印星吸收、食伤输出与具体考试时间；命盘不预测智力或保证分数。");
 if(topic==="家庭父母") nextAnalysis.push("只讨论家庭角色与支持/责任主题，不推断父母寿命、疾病或其他未经提供的事实。");
 if(topic==="合作人际") nextAnalysis.push("结合比劫、财星与岁运，并把出资、分工、决策权、退出机制落实到现实协议。");
 if(!nextAnalysis.length) nextAnalysis.push("把问题缩小成一件可观察、可验证的具体事情，并明确希望观察的时间范围。");
 return {
  question:q,topic,...(evidence?{matchedDomain:evidence.domain}:{}),directAnswer,
  supportiveEvidence,pressureEvidence,realityChecks,
  nextAnalysis:unique(nextAnalysis),
  confidenceBoundary:[
   "本报告由现有确定性规则与命盘证据生成，不读取或统计其他用户的私人对话，也不是联网 AI 自由推断。",
   "关键词分类可能无法识别反话、隐喻或复合问题；若主题不符，应由用户手动选择或改写问题。",
   "命理象义不能替代医疗、法律、投资等专业判断；不把候选线索说成必然事件。"
  ],
  ruleVersion:"bazi-question-reading-v1"
 };
}
