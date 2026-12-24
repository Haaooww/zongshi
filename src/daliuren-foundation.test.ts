import { test } from "node:test";
import assert from "node:assert/strict";
import { buildDaLiuRenFoundation, resolveDaLiuRenNobleman } from "./daliuren-foundation";

test("month general is placed over occupation hour", () => {
  const report = buildDaLiuRenFoundation({
    monthGeneral: "申", hourBranch: "子", noblemanBranch: "丑", generalDirection: "顺布"
  });
  const zi = report.positions.find(position => position.earthBranch === "子");
  assert.equal(zi?.heavenBranch, "申");
  assert.equal(report.positions.length, 12);
  assert.equal(report.positions[1].general, "贵人");
});

test("reverse general arrangement is explicit", () => {
  const report = buildDaLiuRenFoundation({
    monthGeneral: "子", hourBranch: "子", noblemanBranch: "寅", generalDirection: "逆布"
  });
  assert.equal(report.positions[2].general, "贵人");
  assert.equal(report.positions[3].general, "天后");
});

test("rejects invalid branch and implicit direction", () => {
  assert.throws(() => buildDaLiuRenFoundation({
    monthGeneral: "甲" as never, hourBranch: "子", noblemanBranch: "丑", generalDirection: "顺布"
  }), /地支/);
});

test("resolves common day/night nobleman pairs by day stem", () => {
  assert.equal(resolveDaLiuRenNobleman("甲","昼占").branch, "丑");
  assert.equal(resolveDaLiuRenNobleman("甲","夜占").branch, "未");
  assert.equal(resolveDaLiuRenNobleman("乙","昼占").branch, "子");
  assert.equal(resolveDaLiuRenNobleman("辛","夜占").branch, "寅");
  assert.equal(resolveDaLiuRenNobleman("癸","昼占").branch, "巳");
});
