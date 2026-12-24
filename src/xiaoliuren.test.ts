import test from "node:test";
import assert from "node:assert/strict";
import { calculateXiaoLiuRen, XIAO_LIU_REN_PALACES, xiaoLiuRenHourBranches } from "./xiaoliuren";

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

test("all twelve double-hours advance sequentially and wrap through six palaces", () => {
  const branches = xiaoLiuRenHourBranches();
  assert.equal(branches.length, 12);
  branches.forEach((branch, index) => {
    const result = calculateXiaoLiuRen(1, 1, branch);
    assert.equal(result.hourIndex, index, `${branch}时应对应第${index}个时辰`);
    assert.equal(result.finalPalace.name, XIAO_LIU_REN_PALACES[index % 6].name);
  });
});

test("invalid month, day and double-hour are rejected", () => {
  assert.throws(() => calculateXiaoLiuRen(0, 1, "子"));
  assert.throws(() => calculateXiaoLiuRen(1, 31, "子"));
  assert.throws(() => calculateXiaoLiuRen(1, 1, "13点"));
});
