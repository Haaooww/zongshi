import { test } from "node:test";
import assert from "node:assert/strict";
import { twelveGrowthStage } from "./bazi-twelve-growth";

test("yang and yin stems use the configured forward/reverse convention", () => {
  assert.equal(twelveGrowthStage("甲","亥"), "长生");
  assert.equal(twelveGrowthStage("甲","子"), "沐浴");
  assert.equal(twelveGrowthStage("乙","午"), "长生");
  assert.equal(twelveGrowthStage("乙","巳"), "沐浴");
  assert.equal(twelveGrowthStage("丙","寅"), "长生");
  assert.equal(twelveGrowthStage("癸","卯"), "长生");
});

test("all stems have exactly one branch for each stage", () => {
  const stems = ["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"] as const;
  const branches = ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"] as const;
  for (const stem of stems) {
    const stages = branches.map(branch => twelveGrowthStage(stem, branch));
    assert.equal(new Set(stages).size, 12);
  }
});
