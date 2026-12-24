import test from "node:test";
import assert from "node:assert/strict";
import { allHexagrams } from "./hexagrams";
import { buildLiuYaoChart } from "./liuyao";
import { analyzeFuShenStrength } from "./liuyao-fushen-strength";
import { analyzeLiuYaoStrength } from "./liuyao-strength";

const bits:Record<string,string>={乾:"111",兑:"110",离:"101",震:"100",巽:"011",坎:"010",艮:"001",坤:"000"};

test("hidden and flying lines are independently evaluated against month and day",()=>{
 const chart=allHexagrams().map(hex=>buildLiuYaoChart(bits[hex.lower]+bits[hex.upper])).find(item=>item.hiddenLines.length>0);
 assert.ok(chart);
 const report=analyzeFuShenStrength(chart,"寅","子");
 assert.equal(report.status,"READY");
 assert.equal(report.entries.length,chart.hiddenLines.length);
 for(const entry of report.entries){
  const hidden=analyzeLiuYaoStrength([{position:entry.position,branch:entry.hidden.branch as any,element:entry.hidden.element}],"寅","子").lines[0];
  const flying=analyzeLiuYaoStrength([{position:entry.position,branch:entry.flying.branch as any,element:entry.flying.element}],"寅","子").lines[0];
  assert.equal(entry.hidden.seasonalStrength,hidden.seasonalStrength);
  assert.equal(entry.hidden.monthElementRelation,hidden.monthElementRelation);
  assert.equal(entry.flying.seasonalStrength,flying.seasonalStrength);
  assert.equal(entry.flying.dayElementRelation,flying.dayElementRelation);
 }
 assert.equal(report.strengthRuleVersion,"liuyao-month-day-strength-v4");
});
test("all 64 hexagrams produce internally consistent hidden-line strength entries",()=>{
 for(const hex of allHexagrams()){
  const chart=buildLiuYaoChart(bits[hex.lower]+bits[hex.upper]);
  const report=analyzeFuShenStrength(chart,"卯","酉");
  assert.equal(report.entries.length,chart.hiddenLines.length,hex.name);
  for(const entry of report.entries){
   assert.equal(entry.position,chart.lines.find(line=>line.position===entry.position)?.position);
   assert.equal(entry.flying.changing,chart.lines.find(line=>line.position===entry.position)?.changing);
  }
 }
});
test("pure palace hexagram returns explicit no-hidden-lines state",()=>{
 const chart=buildLiuYaoChart("111111");
 const report=analyzeFuShenStrength(chart,"寅","子");
 assert.equal(report.status,"NO_HIDDEN_LINES");
 assert.deepEqual(report.entries,[]);
});
test("invalid month or day inputs are rejected instead of silently omitted",()=>{
 const chart=buildLiuYaoChart("111111");
 assert.throws(()=>analyzeFuShenStrength(chart,"春","子"),/月建地支/);
 assert.throws(()=>analyzeFuShenStrength(chart,"寅","星期一"),/日辰地支/);
});
