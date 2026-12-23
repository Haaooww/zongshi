import test from "node:test";
import assert from "node:assert/strict";
import { buildLiuYaoChart } from "./liuyao";

test("旬空 branches mark matching Na Jia lines for all six xun", () => {
 const expected=[["戌","亥"],["申","酉"],["午","未"],["辰","巳"],["寅","卯"],["子","丑"]];
 for(let x=0;x<6;x++){
  const chart=buildLiuYaoChart("111111","111111","甲",x*10);
  assert.deepEqual(chart.voidBranches,expected[x]);
  chart.lines.forEach(line=>assert.equal(line.void,expected[x].includes(line.branch)));
 }
});

test("cycle index outside 0..59 is rejected",()=>{
 assert.throws(()=>buildLiuYaoChart("111111","111111","甲",60));
});
