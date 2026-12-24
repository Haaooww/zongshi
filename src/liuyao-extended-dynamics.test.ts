import test from "node:test";
import assert from "node:assert/strict";
import { buildLiuYaoChart } from "./liuyao";
import { analyzeExtendedLiuYaoDynamics } from "./liuyao-extended-dynamics";

test("quiet 旺相 line clashed by day is only marked as hidden-movement candidate",()=>{
 const chart=buildLiuYaoChart("111111");
 const report=analyzeExtendedLiuYaoDynamics(chart,"寅","申");
 assert.equal(report.lines[0].staticDayClash,"暗动候选");
 assert.match(report.lines[0].notes.join(""),/暗动候选/);
});
test("quiet 休囚 line clashed by day is marked as day-break candidate",()=>{
 const chart=buildLiuYaoChart("111111");
 const report=analyzeExtendedLiuYaoDynamics(chart,"申","申");
 assert.equal(report.lines[0].staticDayClash,"日破候选");
});
test("void quiet line under day clash is not automatically called hidden movement",()=>{
 const chart=buildLiuYaoChart("111111");
 const lines=chart.lines.map((line,i)=>i===0?{...line,void:true}:line);
 const report=analyzeExtendedLiuYaoDynamics({...chart,lines},"寅","申");
 assert.equal(report.lines[0].staticDayClash,"旬空受冲待辨");
});
test("same-branch moving transformation is a Fu Yin candidate",()=>{
 const chart=buildLiuYaoChart("111111","111110");
 const lines=chart.lines.map((line,i)=>i===0?{...line,changing:true,changedBranch:line.branch,changedElement:line.element}:line);
 const report=analyzeExtendedLiuYaoDynamics({...chart,lines},"寅","子");
 assert.equal(report.lines[0].transformation,"伏吟候选");
});
test("invalid month and day branches fail closed",()=>{
 const chart=buildLiuYaoChart("111111");
 assert.throws(()=>analyzeExtendedLiuYaoDynamics(chart,"bad","子"));
 assert.throws(()=>analyzeExtendedLiuYaoDynamics(chart,"寅","bad"));
});
