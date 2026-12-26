import test from "node:test";
import assert from "node:assert/strict";
import { resolveDaLiuRenBiYong } from "./daliuren-biyong";

test("selects the unique candidate matching day-stem polarity",()=>{
 const report=resolveDaLiuRenBiYong("甲",[
  {name:"一课",lower:"子",upper:"午",kind:"上克下"},
  {name:"三课",lower:"丑",upper:"未",kind:"上克下"}
 ]);
 assert.equal(report.status,"RESOLVED");
 assert.equal(report.initialBranch,"午");
});
test("does not resolve mixed ke and zei candidates",()=>{
 const report=resolveDaLiuRenBiYong("乙",[
  {name:"一课",lower:"子",upper:"午",kind:"上克下"},
  {name:"三课",lower:"丑",upper:"未",kind:"下贼上"}
 ]);
 assert.equal(report.status,"MIXED_CANDIDATE_TYPES");
 assert.equal(report.initialBranch,undefined);
});
test("preserves unresolved cases when polarity is not unique",()=>{
 assert.equal(resolveDaLiuRenBiYong("甲",[]).status,"NO_CANDIDATES");
 assert.equal(resolveDaLiuRenBiYong("甲",[
  {name:"一课",lower:"子",upper:"午",kind:"上克下"},
  {name:"二课",lower:"寅",upper:"申",kind:"上克下"}
 ]).status,"MULTIPLE_POLARITY_MATCHES");
});
