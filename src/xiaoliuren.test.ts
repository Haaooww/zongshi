import test from "node:test";
import assert from "node:assert/strict";
import { calculateXiaoLiuRen, XIAO_LIU_REN_PALACES } from "./xiaoliuren";

test("six palaces have stable order and traditional five elements", () => {
  assert.deepEqual(XIAO_LIU_REN_PALACES.map(x => x.name), ["大安","留连","速喜","赤口","小吉","空亡"]);
  assert.deepEqual(XIAO_LIU_REN_PALACES.map(x => x.element), ["木","土","火","金","水","土"]);
});

test("month day hour counting follows Da'an -> month -> day -> hour", () => {
  const r = calculateXiaoLiuRen(1, 1, "子");
  assert.equal(r.monthPalace, "大安");
  assert.equal(r.dayPalace, "大安");
  assert.equal(r.finalPalace.name, "大安");
  assert.equal(r.finalPalace.element, "木");
  assert.equal(r.steps.length, 3);
});

test("counting wraps through the six palaces", () => {
  assert.equal(calculateXiaoLiuRen(1, 2, "子").finalPalace.name, "留连");
  assert.equal(calculateXiaoLiuRen(1, 1, "卯").finalPalace.name, "赤口");
  assert.equal(calculateXiaoLiuRen(7, 1, "子").finalPalace.name, "大安");
});

test("every double-hour maps to its sequential palace offset",()=>{
 const branches=["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
 branches.forEach((branch,index)=>assert.equal(calculateXiaoLiuRen(1,1,branch).finalPalace.name,XIAO_LIU_REN_PALACES[index].name));
});

test("invalid month, day and double-hour are rejected", () => {
  assert.throws(() => calculateXiaoLiuRen(0, 1, "子"));
  assert.throws(() => calculateXiaoLiuRen(1, 31, "子"));
  assert.throws(() => calculateXiaoLiuRen(1, 1, "13点"));
});
