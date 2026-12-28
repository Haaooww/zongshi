import test from "node:test";
import assert from "node:assert/strict";
import { calculateBaziFourPillars } from "./bazi-four-pillars";
import { auditBaziStrengthEvidence } from "./bazi-strength-audit";
test("strength audit reports support and roots without forcing a strength score",()=>{
 const chart=calculateBaziFourPillars({date:"2024-04-10",time:"13:00",lichunAt:"2024-02-04T16:27",jieBoundaries:[{at:"2024-02-04T16:27",monthBranch:"寅"},{at:"2024-03-05T10:23",monthBranch:"卯"},{at:"2024-04-04T15:02",monthBranch:"辰"},{at:"2024-05-05T08:10",monthBranch:"巳"}]});
 const report=auditBaziStrengthEvidence(chart);
 assert.equal(report.dayMaster,"甲");
 assert.equal(report.dayMasterElement,"木");
 assert.ok(report.supportEvidence.length>0);
 assert.equal(report.monthSeasonRelation,"日主克月令");
 assert.ok(report.supportEvidence.some(item=>item.kind==="印星"));
 assert.ok(report.roots.length>0);
 assert.equal(report.ruleVersion,"bazi-daymaster-strength-evidence-v1");
 assert.ok(!("strengthScore" in report));
});
test("audit keeps visible and hidden element inventories separate",()=>{
 const chart=calculateBaziFourPillars({date:"2024-04-10",time:"13:00",lichunAt:"2024-02-04T16:27",jieBoundaries:[{at:"2024-02-04T16:27",monthBranch:"寅"},{at:"2024-03-05T10:23",monthBranch:"卯"},{at:"2024-04-04T15:02",monthBranch:"辰"},{at:"2024-05-05T08:10",monthBranch:"巳"}]});
 const report=auditBaziStrengthEvidence(chart);
 assert.equal(Object.values(report.visibleElementCounts).reduce((a,b)=>a+b,0),4);
 assert.ok(Object.values(report.hiddenStemElementCounts).reduce((a,b)=>a+b,0)>=4);
});
