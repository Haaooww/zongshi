import test from "node:test";
import assert from "node:assert/strict";
import { calculateDayGanzhi, gregorianJulianDayNumber, HEAVENLY_STEMS, EARTHLY_BRANCHES } from "./ganzhi";

test("known anchor date is 2000-01-07 甲子 and advances by one day", () => {
  assert.equal(calculateDayGanzhi("2000-01-07").ganzhi, "甲子");
  assert.equal(calculateDayGanzhi("2000-01-08").ganzhi, "乙丑");
  assert.equal(calculateDayGanzhi("2000-01-09").ganzhi, "丙寅");
});

test("Gregorian leap day is accepted and advances correctly", () => {
  assert.equal(gregorianJulianDayNumber(2024, 2, 29) + 1, gregorianJulianDayNumber(2024, 3, 1));
  assert.throws(() => gregorianJulianDayNumber(2023, 2, 29));
});

test("date input and month/day bounds are validated", () => {
  assert.throws(() => calculateDayGanzhi("2024/02/29"));
  assert.throws(() => calculateDayGanzhi("2024-13-01"));
  assert.throws(() => calculateDayGanzhi("0000-01-01"));
});

test("120 consecutive civil dates preserve the complete 60-day cycle and xun voids",()=>{
 const addDays=(iso:string,offset:number)=>{
  const [year,month,day]=iso.split("-").map(Number);
  return new Date(Date.UTC(year,month-1,day+offset)).toISOString().slice(0,10);
 };
 const voidByXun=[
  ["戌","亥"],["申","酉"],["午","未"],
  ["辰","巳"],["寅","卯"],["子","丑"]
 ];
 const xunHeads=["甲子","甲戌","甲申","甲午","甲辰","甲寅"];
 for(let i=0;i<120;i++){
  const result=calculateDayGanzhi(addDays("2000-01-07",i));
  const cycle=i%60, xun=Math.floor(cycle/10);
  assert.equal(result.cycleIndex,cycle,"cycle index day "+i);
  assert.equal(result.stem,HEAVENLY_STEMS[cycle%10]);
  assert.equal(result.branch,EARTHLY_BRANCHES[cycle%12]);
  assert.equal(result.xunIndex,xun);
  assert.equal(result.xunHead,xunHeads[xun]);
  assert.deepEqual(result.voidBranches,voidByXun[xun]);
 }
});
