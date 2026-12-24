import test from "node:test";
import assert from "node:assert/strict";
import { buildZiWeiPalaceFoundation } from "./ziwei-palace-foundation";

test("builds life/body palaces and twelve palace stems",()=>{
 const report=buildZiWeiPalaceFoundation({lunarMonth:1,hourBranch:"子",yearStem:"甲"});
 assert.equal(report.monthPalace,"寅");
 assert.equal(report.lifePalace,"寅");
 assert.equal(report.bodyPalace,"寅");
 assert.equal(report.palaces.length,12);
 assert.equal(report.palaces[0].name,"命宫");
 assert.equal(report.palaces[0].ganzhi,"丙寅");
 assert.equal(new Set(report.palaces.map(x=>x.branch)).size,12);
});
test("month and hour move life/body palace in opposite directions",()=>{
 const report=buildZiWeiPalaceFoundation({lunarMonth:1,hourBranch:"卯",yearStem:"乙"});
 assert.equal(report.lifePalace,"亥");
 assert.equal(report.bodyPalace,"午");
});
test("rejects invalid lunar month",()=>{
 assert.throws(()=>buildZiWeiPalaceFoundation({lunarMonth:13,hourBranch:"子",yearStem:"甲"}));
});
