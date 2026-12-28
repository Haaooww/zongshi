import test from "node:test";
import assert from "node:assert/strict";
import { buildLiuYaoChart } from "./liuyao";
import { interpretLiuYaoAutomatically } from "./liuyao-auto-reading";
import { allHexagrams } from "./hexagrams";

test("automatically resolves one conventional useful-god candidate without asking the beginner", () => {
  const chart = buildLiuYaoChart("111111");
  const reading = interpretLiuYaoAutomatically({
    question: "这次求职有机会吗？", category: "求职", chart,
    monthBranch: "寅", dayBranch: "子"
  });
  assert.equal(reading.resolution, "AUTO_SINGLE_CANDIDATE");
  assert.equal(reading.candidateReadings.length, 1);
  assert.match(reading.plainAnswer, /本卦《乾为天》未变/);
  assert.doesNotMatch(reading.plainAnswer, /请自行选择|必须人工确认/);
});

test("compares every repeated useful-god candidate independently instead of selecting the first", () => {
  const bits: Record<string,string> = {"乾":"111","兑":"110","离":"101","震":"100","巽":"011","坎":"010","艮":"001","坤":"000"};
  const chart = allHexagrams().map(hex => buildLiuYaoChart(bits[hex.lower] + bits[hex.upper])).find(item => {
    const count = item.lines.filter(line => line.kin === "妻财").length +
      item.hiddenLines.filter(line => line.kin === "妻财").length;
    return count > 1;
  });
  assert.ok(chart);
  const reading = interpretLiuYaoAutomatically({
    question: "这笔交易能否成交？", category: "买卖交易", chart,
    monthBranch: "寅", dayBranch: "子"
  });
  assert.equal(reading.resolution, "PARALLEL_CANDIDATES");
  assert.ok(reading.candidateReadings.length > 1);
  assert.match(reading.plainAnswer, /没有随便挑第一条/);
  assert.ok(reading.candidateReadings.every(x => x.summary.length > 0));
});

test("missing primary useful god still produces an overall contextual interpretation", () => {
  const base = buildLiuYaoChart("111111");
  const chart = {
    ...base,
    lines: base.lines.map(line => ({ ...line, kin: "父母" as const })),
    hiddenLines: []
  };
  const reading = interpretLiuYaoAutomatically({
    question: "这次求职有机会吗？", category: "求职", chart,
    monthBranch: "寅", dayBranch: "子"
  });
  assert.equal(reading.resolution, "NO_PRIMARY_CANDIDATE");
  assert.ok(reading.plainAnswer.length > 0);
  assert.match(reading.plainAnswer, /仍可/);
});


test("respects an explicit useful-god kin instead of silently reverting to the topic default", () => {
  const bits: Record<string,string> = {"乾":"111","兑":"110","离":"101","震":"100","巽":"011","坎":"010","艮":"001","坤":"000"};
  const chart = allHexagrams().map(hex => buildLiuYaoChart(bits[hex.lower] + bits[hex.upper])).find(item => {
    const count = item.lines.filter(line => line.kin === "父母").length +
      item.hiddenLines.filter(line => line.kin === "父母").length;
    return count === 1;
  });
  assert.ok(chart);
  const reading = interpretLiuYaoAutomatically({
    question: "这次求职的合同条件能否落实？",
    category: "求职",
    selectedKin: "父母",
    chart,
    monthBranch: "寅",
    dayBranch: "子"
  });
  assert.equal(reading.resolution, "AUTO_SINGLE_CANDIDATE");
  assert.equal(reading.candidateReadings.length, 1);
  assert.match(reading.why.join("、"), /主用神为第/);
  assert.match(reading.why.join("、"), /父母/);
});


test("master reading distinguishes the original and changed hexagrams", () => {
  const chart = buildLiuYaoChart("111111");
  const reading = interpretLiuYaoAutomatically({
    question: "这次求财能否落实？",
    category: "求财",
    chart,
    changedHexagramName: "坤为地",
    monthBranch: "寅",
    dayBranch: "子"
  });
  assert.match(reading.plainAnswer, /本卦《乾为天》变为《坤为地》/);
  assert.ok(reading.why.some(line => /坤为地/.test(line)));
});
