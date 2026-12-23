import test from "node:test";
import assert from "node:assert/strict";
import { calculateDayGanzhi } from "./ganzhi";

test("six xun void-branch pairs follow the 60-day cycle", () => {
 const expected = [["戌","亥"],["申","酉"],["午","未"],["辰","巳"],["寅","卯"],["子","丑"]];
 for (let xun=0;xun<6;xun++) {
  const result=calculateDayGanzhi(new Date(Date.UTC(2000,0,7+xun*10)).toISOString().slice(0,10));
  assert.deepEqual(result.voidBranches, expected[xun]);
  assert.equal(result.xunIndex,xun);
 }
});

test("known anchor date and day cycle remain stable", () => {
 assert.equal(calculateDayGanzhi("2000-01-07").ganzhi,"甲子");
 assert.equal(calculateDayGanzhi("2000-01-07").xunHead,"甲子");
 assert.deepEqual(calculateDayGanzhi("2000-01-07").voidBranches,["戌","亥"]);
});
