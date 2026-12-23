import test from "node:test";
import assert from "node:assert/strict";
import { buildLiuYaoChart } from "./liuyao";

test("six spirits start positions follow the day-stem groups", () => {
  const bits = "111111";
  assert.deepEqual(buildLiuYaoChart(bits, bits, "甲").lines.map(x=>x.sixGod), ["青龙","朱雀","勾陈","螣蛇","白虎","玄武"]);
  assert.deepEqual(buildLiuYaoChart(bits, bits, "丙").lines.map(x=>x.sixGod), ["朱雀","勾陈","螣蛇","白虎","玄武","青龙"]);
  assert.deepEqual(buildLiuYaoChart(bits, bits, "戊").lines.map(x=>x.sixGod), ["勾陈","螣蛇","白虎","玄武","青龙","朱雀"]);
  assert.deepEqual(buildLiuYaoChart(bits, bits, "己").lines.map(x=>x.sixGod), ["螣蛇","白虎","玄武","青龙","朱雀","勾陈"]);
  assert.deepEqual(buildLiuYaoChart(bits, bits, "庚").lines.map(x=>x.sixGod), ["白虎","玄武","青龙","朱雀","勾陈","螣蛇"]);
  assert.deepEqual(buildLiuYaoChart(bits, bits, "壬").lines.map(x=>x.sixGod), ["玄武","青龙","朱雀","勾陈","螣蛇","白虎"]);
});

test("invalid day stem is rejected; omitted day stem leaves spirits unspecified", () => {
  assert.throws(() => buildLiuYaoChart("111111", "111111", "甲甲"));
  assert.equal(buildLiuYaoChart("111111").lines[0].sixGod, undefined);
});
