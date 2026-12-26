import { test } from "node:test";
import assert from "node:assert/strict";
import { buildDaLiuRenFoundation, buildDaLiuRenFourLessons, resolveDaLiuRenNobleman, resolveDaLiuRenMonthGeneral, buildDaLiuRenThreeTransmissions, resolveDaLiuRenInitialTransmission } from "./daliuren-foundation";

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

test("four lessons are built from the explicit plate without fabricating transmissions", () => {
  const plate = buildDaLiuRenFoundation({
    monthGeneral: "子", hourBranch: "子", noblemanBranch: "丑", generalDirection: "顺布"
  });
  const report = buildDaLiuRenFourLessons(plate.positions, "甲", "卯");
  assert.equal(report.lessons.length, 4);
  assert.equal(report.dayStemPalace, "寅");
  assert.equal(report.lessons[0].lower, "寅");
  assert.equal(report.lessons[0].upper, "寅");
  assert.equal(report.status, "NO_KE_ZEI");
  assert.equal("threeTransmissions" in report, false);
});

test("four lessons reject incomplete or duplicate plate data", () => {
  const plate = buildDaLiuRenFoundation({
    monthGeneral: "子", hourBranch: "子", noblemanBranch: "丑", generalDirection: "顺布"
  });
  assert.throws(() => buildDaLiuRenFourLessons(plate.positions.slice(0, 11), "甲", "子"), /十二个/);
  const duplicate = [...plate.positions];
  duplicate[11] = { ...duplicate[11], earthBranch: duplicate[0].earthBranch };
  assert.throws(() => buildDaLiuRenFourLessons(duplicate, "甲", "子"), /不可重复/);
});

test("maps the twelve zhongqi boundaries to explicit month generals", () => {
  assert.equal(resolveDaLiuRenMonthGeneral("雨水").monthGeneral, "亥");
  assert.equal(resolveDaLiuRenMonthGeneral("夏至").monthGeneral, "未");
  assert.equal(resolveDaLiuRenMonthGeneral("冬至").monthGeneral, "丑");
  assert.equal(resolveDaLiuRenMonthGeneral("大寒").monthGeneral, "子");
});

test("builds three transmissions only from an explicitly selected initial branch", () => {
  const plate = buildDaLiuRenFoundation({
    monthGeneral:"寅", hourBranch:"子", noblemanBranch:"丑", generalDirection:"顺布"
  });
  const report = buildDaLiuRenThreeTransmissions(plate.positions, "子");
  assert.deepEqual(report.transmissions.map(item => item.branch), ["子","寅","辰"]);
  assert.equal(report.transmissions[0].source, "人工选定初传");
  assert.equal(report.transmissions[1].source, "天盘传递");
  assert.equal(report.ruleVersion, "daliuren-three-transmissions-explicit-chain-v1");
  assert.throws(() => buildDaLiuRenThreeTransmissions(plate.positions.slice(0,11), "子"), /十二个/);
});

test("unique 下贼上 selects 重审 without guessing among alternatives",()=>{
 const lesson={name:"一课" as const,lower:"寅" as const,upper:"巳" as const,relation:"下贼上" as const};
 const result=resolveDaLiuRenInitialTransmission({dayStem:"甲",dayBranch:"子",dayStemPalace:"寅",lessons:[lesson],keCandidates:[],zeiCandidates:[lesson],status:"ZEI_CANDIDATES",ruleVersion:"daliuren-four-lessons-foundation-v1",warnings:[]});
 assert.equal(result.method,"重审");
 assert.equal(result.initialBranch,"寅");
 assert.equal(result.status,"AUTO_REVIEW_REQUIRED");
});
test("multiple or mixed ke-zei candidates require special-method review",()=>{
 const ke={name:"一课" as const,lower:"寅" as const,upper:"申" as const,relation:"上克下" as const};
 const zei={name:"二课" as const,lower:"卯" as const,upper:"酉" as const,relation:"下贼上" as const};
 const mixed=resolveDaLiuRenInitialTransmission({dayStem:"甲",dayBranch:"子",dayStemPalace:"寅",lessons:[ke,zei],keCandidates:[ke],zeiCandidates:[zei],status:"MIXED_CONFLICT",ruleVersion:"daliuren-four-lessons-foundation-v1",warnings:[]});
 assert.equal(mixed.status,"MIXED_CONFLICT_REQUIRES_REVIEW");
 assert.equal(mixed.initialBranch,null);
 const multiple=resolveDaLiuRenInitialTransmission({dayStem:"甲",dayBranch:"子",dayStemPalace:"寅",lessons:[ke,{...ke,name:"三课"}],keCandidates:[ke,{...ke,name:"三课"}],zeiCandidates:[],status:"KE_CANDIDATES",ruleVersion:"daliuren-four-lessons-foundation-v1",warnings:[]});
 assert.equal(multiple.status,"MULTIPLE_CANDIDATES_REQUIRE_SPECIAL_METHOD");
});
test("no direct ke-zei candidates are explicitly deferred to non-ke-zei methods",()=>{
 const result=resolveDaLiuRenInitialTransmission({dayStem:"甲",dayBranch:"子",dayStemPalace:"寅",lessons:[],keCandidates:[],zeiCandidates:[],status:"NO_KE_ZEI",ruleVersion:"daliuren-four-lessons-foundation-v1",warnings:[]});
 assert.equal(result.status,"NO_KE_ZEI");
 assert.equal(result.initialBranch,null);
});

test("unique 上克下 selects 元首 from the upper controlling branch",()=>{
 const lesson={name:"三课" as const,lower:"寅" as const,upper:"申" as const,relation:"上克下" as const};
 const result=resolveDaLiuRenInitialTransmission({dayStem:"甲",dayBranch:"子",dayStemPalace:"寅",lessons:[lesson],keCandidates:[lesson],zeiCandidates:[],status:"KE_CANDIDATES",ruleVersion:"daliuren-four-lessons-foundation-v1",warnings:[]});
 assert.equal(result.method,"元首");
 assert.equal(result.initialBranch,"申");
 assert.equal(result.candidateLessons[0],"三课");
});
