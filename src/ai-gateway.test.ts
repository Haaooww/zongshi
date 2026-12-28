import test from "node:test";
import assert from "node:assert/strict";
import { buildZongshiAiPayload, parseZongshiAiResponse, requestZongshiAi } from "./ai-gateway";
test("requires explicit consent before sending context",()=>{
 assert.throws(()=>buildZongshiAiPayload({question:"事业",calculationContext:{birth:"private"},consentToSendPersonalData:false}),/明确授权/);
});
test("parses a structured AI answer with provenance",()=>{
 const report=parseZongshiAiResponse({answer:"分析",model:"zongshi-gateway",sourceRefs:["rule-1"],limitations:["非确定预测"]});
 assert.equal(report.answer,"分析");
 assert.deepEqual(report.sourceRefs,["rule-1"]);
});
test("uses configured HTTPS gateway and sends calculation guardrails",async()=>{
 let body="";
 const result=await requestZongshiAi({endpoint:"https://ai.example.com/analyze",accessToken:"test-token"},{
  question:"事业",calculationContext:{engineId:"liuyao"},consentToSendPersonalData:true
 },async(url,init)=>{
  assert.equal(url,"https://ai.example.com/analyze");
  assert.equal(init.headers.Authorization,"Bearer test-token");
  body=init.body;
  return {ok:true,status:200,json:async()=>({answer:"结果",model:"test-model",sourceRefs:[],limitations:[]})};
 });
 assert.equal(result.model,"test-model");
 assert.match(body,/doNotAlterCalculations/);
});
test("rejects insecure endpoint and malformed response",async()=>{
 await assert.rejects(()=>requestZongshiAi({endpoint:"http://remote.example.com"},{question:"x",calculationContext:{},consentToSendPersonalData:true},async()=>({ok:true,status:200,json:async()=>({})})),/HTTPS/);
 assert.throws(()=>parseZongshiAiResponse({answer:""}),/有效分析内容/);
});
