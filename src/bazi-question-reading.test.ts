import test from "node:test";
import assert from "node:assert/strict";
import { interpretBaziQuestion } from "./bazi-question-reading";
import type { BaziMasterReading } from "./bazi-master-engine";

const reading={
 domainAudit:{domains:[
  {domain:"事业",supportiveEvidence:["事业支持证据"],pressureEvidence:["事业压力证据"],practicalQuestions:["事业现实核对"]},
  {domain:"财务",supportiveEvidence:["财务支持证据"],pressureEvidence:["财务压力证据"],practicalQuestions:["财务现实核对"]},
  {domain:"婚姻关系",supportiveEvidence:["关系支持证据"],pressureEvidence:["关系压力证据"],practicalQuestions:["关系现实核对"]},
  {domain:"学习进修",supportiveEvidence:["学习支持证据"],pressureEvidence:[],practicalQuestions:[]},
  {domain:"家庭父母",supportiveEvidence:[],pressureEvidence:[],practicalQuestions:[]},
  {domain:"同辈合作",supportiveEvidence:[],pressureEvidence:[],practicalQuestions:[]}
 ]}
} as unknown as BaziMasterReading;

test("routes one question to multiple topics and gathers actual chart-domain evidence",()=>{
 const result=interpretBaziQuestion("未来三年事业和收入会怎样？",reading);
 assert.deepEqual(result.topics,["事业发展","收入财富","流年应期"]);
 assert.equal(result.topic,"事业发展");
 assert.ok(result.supportiveEvidence.includes("事业支持证据"));
 assert.ok(result.supportiveEvidence.includes("财务支持证据"));
 assert.equal(result.timeIntent?.raw,"未来三年");
});

test("allows user to override the primary topic without losing other detected intents",()=>{
 const result=interpretBaziQuestion("今年事业和感情如何？",reading,"婚恋关系",["之前问过工作"]);
 assert.equal(result.topic,"婚恋关系");
 assert.ok(result.topics.includes("事业发展"));
 assert.ok(result.topics.includes("婚恋关系"));
 assert.deepEqual(result.followUpContext,["之前问过工作"]);
 assert.ok(result.supportiveEvidence.includes("关系支持证据"));
});

test("recognizes explicit year and year range",()=>{
 assert.equal(interpretBaziQuestion("2028年事业如何",reading).timeIntent?.startYear,2028);
 const range=interpretBaziQuestion("2027到2029年收入如何",reading).timeIntent;
 assert.equal(range?.startYear,2027);
 assert.equal(range?.endYear,2029);
});

test("rejects blank questions and explains prediction boundaries",()=>{
 assert.throws(()=>interpretBaziQuestion("   ",reading),/请先写下/);
 const result=interpretBaziQuestion("我的财运如何",reading);
 assert.ok(result.confidenceBoundary.some(x=>x.includes("不保证现实事件")));
 assert.ok(result.evidenceExplanations.some(x=>x.title==="支持线索"));
});
