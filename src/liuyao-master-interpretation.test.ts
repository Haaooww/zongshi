import test from "node:test";
import assert from "node:assert/strict";
import { analyzeLiuYao } from "./liuyao-analysis";
import { buildLiuYaoChart } from "./liuyao";
import { allHexagrams } from "./hexagrams";
import { interpretLiuYaoForUser } from "./liuyao-master-interpretation";
import { analyzeUsefulGod } from "./liuyao-useful-god";

test("master interpretation explains why it refuses to judge an ambiguous useful god", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch: "寅", dayBranch: "子", selectedKin: "父母"
  });
  const reading = interpretLiuYaoForUser({question:"这份工作能否录取？",category:"求职",analysis});
  assert.equal(reading.status,"NEEDS_MORE_EVIDENCE");
  assert.equal(reading.verdict,"暂不能定");
  assert.match(reading.headline,/多个相关对象/);
  assert.match(reading.plainAnswer,/多个可能代表/);
  assert.doesNotMatch(reading.plainAnswer,/寅|木|明爻|伏神|妻财|官鬼|父母|兄弟|子孙/);
  assert.ok(reading.why.some(line=>line.includes("世爻")));
  assert.ok(reading.practicalGuidance.length >= 2);
});

test("master interpretation produces a readable, evidence-linked answer after explicit useful-god selection", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch: "寅", dayBranch: "子", selectedKin: "父母",
    selectedCandidate: {source:"明爻",position:6}
  });
  const reading = interpretLiuYaoForUser({question:"这份工作能否录取？",category:"求职",analysis});
  assert.ok(["偏向有利","偏向受阻","吉凶参半","暂不能定"].includes(reading.verdict));
  assert.match(reading.plainAnswer,/这次求职/);
  assert.ok(reading.why.some(line=>line.includes("主用神")));
  assert.ok(reading.practicalGuidance.length>0);
  assert.ok(reading.limitations.length>0);
});


test("master interpretation refuses to invent a verdict when the question is blank", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch: "寅", dayBranch: "子", selectedKin: "父母",
    selectedCandidate: {source:"明爻",position:6}
  });
  const reading = interpretLiuYaoForUser({question:"   ",category:"求职",analysis});
  assert.equal(reading.status,"NEEDS_MORE_EVIDENCE");
  assert.equal(reading.verdict,"暂不能定");
  assert.match(reading.headline,/写清楚/);
});

test("seasonal 旺 alone does not force a favorable verdict", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch: "寅", dayBranch: "子", selectedKin: "父母",
    selectedCandidate: {source:"明爻",position:6}
  });
  const usefulLine = analysis.judgementLedger.lines.find(line => line.usefulRole === "用神");
  assert.ok(usefulLine);
  usefulLine.seasonalStrength = "旺";
  usefulLine.supportSignals = ["月令季节强度 旺"];
  usefulLine.pressureSignals = [];
  usefulLine.conditionalSignals = [];
  analysis.roleEvidence!.entries = [];
  const reading = interpretLiuYaoForUser({question:"这份工作能否录取？",category:"求职",analysis});
  assert.equal(reading.verdict,"暂不能定");
  assert.match(reading.plainAnswer,/还不能可靠地断定成败/);
  // Month 旺 and month generating the line are two descriptions of the same
  // month influence, not two independent confirmations.
  usefulLine.supportSignals = ["月令五行 我生"];
  const monthOnlyReading = interpretLiuYaoForUser({question:"这份工作能否录取？",category:"求职",analysis});
  assert.equal(monthOnlyReading.verdict,"暂不能定");
});

test("void is retained as a condition, not treated as automatic failure", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch: "寅", dayBranch: "子", selectedKin: "父母",
    selectedCandidate: {source:"明爻",position:6}
  });
  const usefulLine = analysis.judgementLedger.lines.find(line => line.usefulRole === "用神");
  assert.ok(usefulLine);
  usefulLine.seasonalStrength = "旺";
  usefulLine.supportSignals = ["月令五行 我生"];
  usefulLine.pressureSignals = [];
  usefulLine.voidState = "静空";
  usefulLine.conditionalSignals = ["静空：旬空条件待辨"];
  analysis.roleEvidence!.entries = [];
  const reading = interpretLiuYaoForUser({question:"这份工作能否录取？",category:"求职",analysis});
  assert.equal(reading.verdict,"暂不能定");
  assert.match(reading.opposingEvidence.join("、"),/暂时未落实|出空|填实/);
});

test("master interpretation can resolve a manually selected hidden-line useful god", () => {
  const bits: Record<string,string> = {"乾":"111","兑":"110","离":"101","震":"100","巽":"011","坎":"010","艮":"001","坤":"000"};
  const chart = allHexagrams()
    .map(hex => buildLiuYaoChart(bits[hex.lower] + bits[hex.upper], bits[hex.lower] + bits[hex.upper], "甲", 0))
    .find(item => item.hiddenLines.length > 0);
  assert.ok(chart);
  const hidden = chart.hiddenLines[0];
  const analysis = analyzeLiuYao({
    chart, monthBranch:"寅", dayBranch:"子", selectedKin:hidden.kin,
    selectedCandidate:{source:"伏神",position:hidden.position}
  });
  assert.equal(analysis.usefulGod?.status,"READY");
  const hiddenEvidence = analysis.roleEvidence?.entries.find(entry =>
    entry.source === "伏神" && entry.position === hidden.position && entry.role === "用神"
  );
  const fuShenEntry = analysis.fuShen.entries.find(entry => entry.position === hidden.position);
  assert.ok(hiddenEvidence);
  assert.ok(fuShenEntry);
  assert.equal(hiddenEvidence.seasonalStrength,fuShenEntry.hidden.seasonalStrength);
  assert.equal(hiddenEvidence.monthDayEvidence[1],"月令"+fuShenEntry.hidden.monthElementRelation);
  assert.equal(hiddenEvidence.voidState,chart.voidBranches.includes(hidden.branch)?"静空":"不空");
  const reading = interpretLiuYaoForUser({
    question:"这件事后续还有机会吗？",category:"其他",analysis
  });
  assert.ok(reading.why.some(line => line.includes("主用神为第" + hidden.position + "爻")));
  assert.doesNotMatch(reading.plainAnswer,/找不到对应爻位/);
});

test("a moving taboo line that is strengthened is counted as opposing evidence", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch:"寅", dayBranch:"子", selectedKin:"父母",
    selectedCandidate:{source:"明爻",position:6}
  });
  const usefulLine = analysis.judgementLedger.lines.find(line => line.usefulRole === "用神");
  const taboo = analysis.roleEvidence?.entries.find(entry => entry.role === "忌神" && entry.source === "明爻");
  assert.ok(usefulLine);
  assert.ok(taboo);
  usefulLine.seasonalStrength = "休";
  usefulLine.supportSignals = [];
  usefulLine.pressureSignals = [];
  usefulLine.conditionalSignals = [];
  usefulLine.voidState = "不空";
  taboo.seasonalStrength = "旺";
  taboo.movementEvidence = ["回头生"];
  const reading = interpretLiuYaoForUser({question:"这件事能否顺利？",category:"其他",analysis});
  assert.equal(reading.verdict,"偏向受阻");
  assert.match(reading.opposingEvidence.join("、"),/造成阻碍的因素.*变化后反而得到帮助/);
});

test("month/day support on the original line contributes to the main judgement", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch:"寅", dayBranch:"子", selectedKin:"父母",
    selectedCandidate:{source:"明爻",position:6}
  });
  const usefulLine = analysis.judgementLedger.lines.find(line => line.usefulRole === "用神");
  const original = analysis.roleEvidence?.entries.find(entry => entry.role === "原神" && entry.source === "明爻");
  assert.ok(usefulLine);
  assert.ok(original);
  usefulLine.seasonalStrength = "休";
  usefulLine.supportSignals = ["日辰五行 同我"];
  usefulLine.pressureSignals = [];
  usefulLine.conditionalSignals = [];
  usefulLine.voidState = "不空";
  for (const entry of analysis.roleEvidence!.entries) {
    entry.seasonalStrength = "休";
    entry.movementEvidence = [];
    entry.monthDayEvidence = [];
  }
  original.monthDayEvidence = ["月令我生"];
  const reading = interpretLiuYaoForUser({question:"这件事能否推进？",category:"其他",analysis});
  assert.equal(reading.verdict,"偏向有利");
  assert.match(reading.supportiveEvidence.join("、"),/帮助这件事的力量.*当月环境得到帮助/);
});

test("independent day support corroborated by month-season strength resolves a favorable trend", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch:"寅", dayBranch:"子", selectedKin:"父母",
    selectedCandidate:{source:"明爻",position:6}
  });
  const usefulLine = analysis.judgementLedger.lines.find(line => line.usefulRole === "用神");
  assert.ok(usefulLine);
  usefulLine.seasonalStrength = "旺";
  usefulLine.supportSignals = ["日辰五行 同我"];
  usefulLine.pressureSignals = [];
  usefulLine.conditionalSignals = [];
  usefulLine.voidState = "不空";
  analysis.roleEvidence!.entries = [];
  const reading = interpretLiuYaoForUser({question:"这次求职有机会吗？",category:"求职",analysis});
  assert.equal(reading.verdict,"偏向有利");
  assert.match(reading.plainAnswer,/目前偏向有利/);
});

test("mixed month/day evidence remains visible even when void is unresolved", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch:"寅", dayBranch:"子", selectedKin:"父母",
    selectedCandidate:{source:"明爻",position:6}
  });
  const usefulLine = analysis.judgementLedger.lines.find(line => line.usefulRole === "用神");
  assert.ok(usefulLine);
  usefulLine.supportSignals = ["月令五行 我生"];
  usefulLine.pressureSignals = ["日辰五行克爻"];
  usefulLine.voidState = "静空";
  usefulLine.conditionalSignals = ["静空：旬空条件待辨"];
  analysis.roleEvidence!.entries = [];
  const reading = interpretLiuYaoForUser({question:"这次求职有机会吗？",category:"求职",analysis});
  assert.equal(reading.verdict,"吉凶参半");
  assert.match(reading.plainAnswer,/利弊并存/);
});

test("month/day pressure on the taboo line contributes to the main judgement", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch:"寅", dayBranch:"子", selectedKin:"父母",
    selectedCandidate:{source:"明爻",position:6}
  });
  const usefulLine = analysis.judgementLedger.lines.find(line => line.usefulRole === "用神");
  const taboo = analysis.roleEvidence?.entries.find(entry => entry.role === "忌神" && entry.source === "明爻");
  assert.ok(usefulLine);
  assert.ok(taboo);
  usefulLine.seasonalStrength = "休";
  usefulLine.supportSignals = [];
  usefulLine.pressureSignals = ["日辰五行克爻"];
  usefulLine.conditionalSignals = [];
  usefulLine.voidState = "不空";
  for (const entry of analysis.roleEvidence!.entries) {
    entry.seasonalStrength = "休";
    entry.movementEvidence = [];
    entry.monthDayEvidence = [];
  }
  taboo.monthDayEvidence = ["月令我克"];
  const reading = interpretLiuYaoForUser({question:"这件事能否推进？",category:"其他",analysis});
  assert.equal(reading.verdict,"偏向受阻");
  assert.match(reading.opposingEvidence.join("、"),/造成阻碍的因素.*当月环境受到压制/);
});

test("beginner report uses topic-specific everyday language while retaining auditable technical reasoning", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch:"寅", dayBranch:"子", selectedKin:"父母",
    selectedCandidate:{source:"明爻",position:6}
  });
  const reading = interpretLiuYaoForUser({
    question:"这次面试有机会录取吗？",category:"求职",analysis
  });
  assert.match(reading.plainAnswer,/这次求职/);
  assert.doesNotMatch(reading.plainAnswer,/用神|月令|日辰|旺相|旬空/);
  assert.ok(reading.why.some(line=>line.includes("主用神")));
  assert.ok(reading.supportiveEvidence.every(line=>!/(用神|月令|日辰|回头生|回头克)/.test(line)));
});

test("uncertain verdict still explains the actual helpful and adverse signals in beginner language", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch:"寅", dayBranch:"子", selectedKin:"父母",
    selectedCandidate:{source:"明爻",position:6}
  });
  const usefulLine = analysis.judgementLedger.lines.find(line => line.usefulRole === "用神");
  assert.ok(usefulLine);
  usefulLine.seasonalStrength = "旺";
  usefulLine.supportSignals = ["月令五行 我生"];
  usefulLine.pressureSignals = [];
  usefulLine.conditionalSignals = [];
  usefulLine.voidState = "不空";
  const reading = interpretLiuYaoForUser({question:"这次求职有机会吗？",category:"求职",analysis});
  assert.equal(reading.verdict,"暂不能定");
  assert.match(reading.plainAnswer,/这次求职/);
  assert.match(reading.plainAnswer,/有利线索/);
  assert.match(reading.plainAnswer,/不利线索/);
  assert.match(reading.plainAnswer,/卦象中代表核心事项的线索，落在从下往上第6条线上/);
  assert.match(reading.plainAnswer,/目前没有明显发动的爻/);
  assert.doesNotMatch(reading.plainAnswer,/用神|月令|日辰|旬空/);
  assert.match(reading.headline,/暂时无法定成败/);
});


test("plain answer names the actual moving line and transformation instead of a generic change phrase", () => {
  const chart = buildLiuYaoChart("111111", "011111");
  const candidate = analyzeUsefulGod(chart, "妻财").usefulCandidates[0];
  assert.ok(candidate);
  const analysis = analyzeLiuYao({
    chart,
    monthBranch: "寅",
    dayBranch: "子",
    selectedKin: "妻财",
    selectedCandidate: { source: candidate.source, position: candidate.position }
  });
  const reading = interpretLiuYaoForUser({
    question: "这笔交易能否推进？",
    category: "买卖交易",
    analysis
  });
  assert.ok(reading.movingLineMeaning.some(line => /发动/.test(line)));
  assert.match(reading.plainAnswer, /具体变化为/);
  assert.match(reading.plainAnswer, /第[1-6]爻/);
});


test("job reading uses the actual document-line movement as topic-specific secondary evidence", () => {
  const chart = buildLiuYaoChart("111111", "110111");
  assert.equal(chart.lines.find(line => line.position === 3)?.kin, "父母");
  const analysis = analyzeLiuYao({
    chart,
    monthBranch: "寅",
    dayBranch: "子",
    selectedKin: "官鬼",
    selectedCandidate: { source: "明爻", position: 4 }
  });
  const reading = interpretLiuYaoForUser({
    question: "这次面试能否拿到录取通知？",
    category: "求职",
    analysis
  });
  assert.match(reading.plainAnswer, /简历、资格、通知与聘用文件/);
  assert.match(reading.plainAnswer, /第3爻/);
  assert.ok(reading.why.some(line => /辅助观察简历、资格、通知与聘用文件/.test(line)));
});


test("useful-god advance is treated as favorable directional evidence, not a standalone guarantee", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch: "寅",
    dayBranch: "子",
    selectedKin: "兄弟",
    selectedCandidate: { source: "明爻", position: 5 }
  });
  const usefulLine = analysis.judgementLedger.lines.find(line => line.usefulRole === "用神");
  assert.ok(usefulLine);
  usefulLine.seasonalStrength = "休";
  usefulLine.supportSignals = [];
  usefulLine.pressureSignals = [];
  usefulLine.movementSignals = [];
  usefulLine.conditionalSignals = [];
  usefulLine.voidState = "不空";
  analysis.roleEvidence!.entries = [];
  analysis.advanceRetreat.entries = [{ position: 5, originalBranch: "申", changedBranch: "酉", kind: "进神" }];
  const reading = interpretLiuYaoForUser({ question: "这件事后续能否推进？", category: "求职", analysis });
  assert.equal(reading.verdict, "偏向有利");
  assert.match(reading.supportiveEvidence.join("、"), /发展趋势向前推进/);
});

test("useful-god retreat is treated as adverse directional evidence, not an absolute failure", () => {
  const analysis = analyzeLiuYao({
    chart: buildLiuYaoChart("111111"),
    monthBranch: "寅",
    dayBranch: "子",
    selectedKin: "官鬼",
    selectedCandidate: { source: "明爻", position: 4 }
  });
  const usefulLine = analysis.judgementLedger.lines.find(line => line.usefulRole === "用神");
  assert.ok(usefulLine);
  usefulLine.seasonalStrength = "休";
  usefulLine.supportSignals = [];
  usefulLine.pressureSignals = [];
  usefulLine.movementSignals = [];
  usefulLine.conditionalSignals = [];
  usefulLine.voidState = "不空";
  analysis.roleEvidence!.entries = [];
  analysis.advanceRetreat.entries = [{ position: 4, originalBranch: "午", changedBranch: "巳", kind: "退神" }];
  const reading = interpretLiuYaoForUser({ question: "这次岗位能否落实？", category: "求职", analysis });
  assert.equal(reading.verdict, "偏向受阻");
  assert.match(reading.opposingEvidence.join("、"), /发展趋势有退缩或减弱迹象/);
});


test("a hidden useful god does not inherit the visible flying line's advance-retreat label", () => {
  const bits: Record<string,string> = {"乾":"111","兑":"110","离":"101","震":"100","巽":"011","坎":"010","艮":"001","坤":"000"};
  const chart = allHexagrams()
    .map(hex => buildLiuYaoChart(bits[hex.lower] + bits[hex.upper], bits[hex.lower] + bits[hex.upper], "甲", 0))
    .find(item => item.hiddenLines.length > 0);
  assert.ok(chart);
  const hidden = chart.hiddenLines[0];
  const analysis = analyzeLiuYao({
    chart,
    monthBranch: "寅",
    dayBranch: "子",
    selectedKin: hidden.kin,
    selectedCandidate: { source: "伏神", position: hidden.position }
  });
  const selectedHidden = analysis.roleEvidence?.entries.find(entry =>
    entry.source === "伏神" && entry.position === hidden.position && entry.role === "用神"
  );
  assert.ok(selectedHidden);
  selectedHidden.seasonalStrength = "休";
  selectedHidden.voidState = "不空";
  selectedHidden.monthDayEvidence = [];
  selectedHidden.movementEvidence = [];
  selectedHidden.hiddenFlyingEvidence = [];
  selectedHidden.unresolved = [];
  analysis.roleEvidence!.entries = [selectedHidden];
  analysis.advanceRetreat.entries = [{
    position: hidden.position,
    originalBranch: "申",
    changedBranch: "酉",
    kind: "进神"
  }];
  const reading = interpretLiuYaoForUser({
    question: "这件事是否有机会？",
    category: "其他",
    analysis
  });
  assert.equal(reading.verdict, "暂不能定");
  assert.doesNotMatch(reading.supportiveEvidence.join("、"), /发展趋势向前推进/);
});
