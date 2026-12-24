import test from "node:test";
import assert from "node:assert/strict";
import { recordCaseOutcome, type CaseLifecycleRecord } from "./case-lifecycle";
test("records review history without changing the original prediction",()=>{
 const item:CaseLifecycleRecord & {snapshot:{originalBits:string}}={id:"1",createdAt:"2026-01-01T00:00:00Z",prediction:"预测文本",snapshot:{originalBits:"111111"}};
 const reviewed=recordCaseOutcome(item,"事件发生","2026-02-01T00:00:00Z");
 assert.equal(reviewed.prediction,item.prediction);
 assert.deepEqual(reviewed.snapshot,item.snapshot);
 assert.equal(reviewed.outcomeHistory?.length,1);
 const second=recordCaseOutcome(reviewed,"补充证据","2026-03-01T00:00:00Z");
 assert.equal(second.outcomeHistory?.length,2);
});
test("rejects empty and hindsight review timestamps",()=>{
 const item:CaseLifecycleRecord={id:"1",createdAt:"2026-01-01T00:00:00Z",prediction:"p"};
 assert.throws(()=>recordCaseOutcome(item,"","2026-02-01T00:00:00Z"));
 assert.throws(()=>recordCaseOutcome(item,"outcome","2025-12-31T23:59:59Z"));
});
