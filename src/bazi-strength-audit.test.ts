import test from "node:test";
import assert from "node:assert/strict";
import { calculateBaziFourPillars } from "./bazi-four-pillars";
import { auditBaziStrengthEvidence } from "./bazi-strength-audit";
test("strength audit reports support and roots without forcing a strength score",()=>{
 const chart=calculateBaziFourPillars({year:{stem:"甲",branch:"辰"},month:{stem:"戊",branch:"辰"},day:{stem:"甲",branch:"子"},hour:{stem:"甲",branch:"子"}});
 const report=auditBaziStrengthEvidence(chart);
 assert.equal(report.dayMaster,"甲");
 assert.equal(report.dayMasterElement,"木");
 assert.ok(report.supportEvidence.length>0);
 assert.ok(report.roots.length>0);
 assert.equal(report.ruleVersion,"bazi-daymaster-strength-evidence-v1");
 assert.ok(!("strengthScore" in report));
});
test("audit keeps visible and hidden element inventories separate",()=>{
 const chart=calculateBaziFourPillars({year:{stem:"甲",branch:"辰"},month:{stem:"戊",branch:"辰"},day:{stem:"甲",branch:"子"},hour:{stem:"甲",branch:"子"}});
 const report=auditBaziStrengthEvidence(chart);
 assert.equal(Object.values(report.visibleElementCounts).reduce((a,b)=>a+b,0),4);
 assert.ok(Object.values(report.hiddenStemElementCounts).reduce((a,b)=>a+b,0)>=4);
});
