import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateXiaoLiuRenWithProfile, XIAO_LIU_REN_COMMON_PROFILE } from "./xiaoliuren-methods";

test("common profile matches the legacy month-day-hour convention", () => {
  const result = calculateXiaoLiuRenWithProfile(1, 1, "子", XIAO_LIU_REN_COMMON_PROFILE);
  assert.equal(result.monthPalace, "大安");
  assert.equal(result.dayPalace, "大安");
  assert.equal(result.finalPalace, "大安");
});

test("reverse direction and alternate start are explicit and deterministic", () => {
  const result = calculateXiaoLiuRenWithProfile(2, 2, "丑", {
    ...XIAO_LIU_REN_COMMON_PROFILE, id: "reverse-test", startPalace: "速喜", direction: "逆数"
  });
  assert.equal(result.monthPalace, "留连");
  assert.equal(result.dayPalace, "大安");
  assert.equal(result.finalPalace, "空亡");
});

test("rejects missing profile assumptions", () => {
  assert.throws(() => calculateXiaoLiuRenWithProfile(1, 1, "子", {
    ...XIAO_LIU_REN_COMMON_PROFILE, direction: "sideways" as never
  }), /计数方向无效/);
});
