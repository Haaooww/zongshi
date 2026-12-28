import test from "node:test";
import assert from "node:assert/strict";
import { analyzeBaziMonthCommander } from "./bazi-month-commander";
import { calculateBaziFourPillars } from "./bazi-four-pillars";

const chart=calculateBaziFourPillars({
 date:"2024-04-10",time:"13:00",lichunAt:"2024-02-04T16:27",
 jieBoundaries:[{at:"2024-03-05T10:22",monthBranch:"卯"},{at:"2024-04-04T15:02",monthBranch:"辰"}]
});
test("audits explicit month commander and visible stem evidence",()=>{
 const report=analyzeBaziMonthCommander({chart,commanderStem:"戊",sourceLabel:"指定分日司令表"});
 assert.equal(report.monthBranch,"辰");
 assert.equal(report.commanderRole,"本气");
 assert.equal(report.commanderTenGod,"偏财");
 assert.equal(report.commanderVisible,true);
});
test("rejects a commander stem not hidden in the month branch",()=>{
 assert.throws(()=>analyzeBaziMonthCommander({chart,commanderStem:"甲",sourceLabel:"manual"}),/不属于月支/);
});
