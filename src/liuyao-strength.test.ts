import test from "node:test";
import assert from "node:assert/strict";
import {analyzeLiuYaoStrength,seasonalStrength,LIUYAO_STRENGTH_RULE_VERSION} from "./liuyao-strength";

test("seasonal 旺相休囚死 follows the month-season perspective for every element pair",()=>{
 const expected:Record<string,Record<string,string>>={
  木:{木:"旺",火:"相",土:"死",金:"囚",水:"休"},
  火:{木:"休",火:"旺",土:"相",金:"死",水:"囚"},
  土:{木:"囚",火:"休",土:"旺",金:"相",水:"死"},
  金:{木:"死",火:"囚",土:"休",金:"旺",水:"相"},
  水:{木:"相",火:"死",土:"囚",金:"休",水:"旺"}
 };
 for(const [season,row] of Object.entries(expected))
  for(const [line,result] of Object.entries(row))
   assert.equal(seasonalStrength(line as any,season as any),result,season+" month / "+line+" line");
});
test("the four Earth-month branches use Earth as the seasonal element",()=>{
 for(const month of ["辰","未","戌","丑"]){
  const r=analyzeLiuYaoStrength([{position:1,branch:month as any,element:"土"}],month,"子");
  assert.equal(r.seasonElement,"土",month+" must be an Earth month");
  assert.equal(r.lines[0].seasonalStrength,"旺",month+" Earth line should be 旺 by this convention");
 }
});
test("all twelve month branches map to the documented seasonal element",()=>{
 const expected:Record<string,string>={寅:"木",卯:"木",辰:"土",巳:"火",午:"火",未:"土",申:"金",酉:"金",戌:"土",亥:"水",子:"水",丑:"土"};
 for(const [month,element] of Object.entries(expected)) assert.equal(analyzeLiuYaoStrength([],month,"子").seasonElement,element,month);
});
test("month and day influences are reported independently with branch clashes",()=>{
 const r=analyzeLiuYaoStrength([{position:1,branch:"子",element:"水"},{position:2,branch:"午",element:"火"}],"寅","午");
 assert.equal(r.seasonElement,"木"); assert.equal(r.lines[0].seasonalStrength,"休");
 assert.deepEqual(r.lines[0].dayBranchRelations,["六冲"]); assert.ok(r.lines[0].notes.includes("日辰冲爻"));
 assert.deepEqual(r.lines[1].dayBranchRelations,["自刑"]);
});
test("invalid branches, mismatched branch-element pairs and duplicate positions are rejected",()=>{
 assert.throws(()=>analyzeLiuYaoStrength([],"春","子"),/月建地支/);
 assert.throws(()=>analyzeLiuYaoStrength([],"寅","星期一"),/日辰地支/);
 assert.throws(()=>analyzeLiuYaoStrength([{position:1,branch:"子",element:"火"}],"寅","子"),/爻支与爻五行不一致/);
 assert.throws(()=>analyzeLiuYaoStrength([{position:1,branch:"子",element:"水"},{position:1,branch:"午",element:"火"}],"寅","子"),/爻位不可重复/);
});
test("month and day element notes use the month/day as the source perspective",()=>{
 const r=analyzeLiuYaoStrength([
  {position:1,branch:"巳",element:"火"},
  {position:2,branch:"丑",element:"土"},
  {position:3,branch:"寅",element:"木"}
 ],"寅","子");
 assert.ok(r.lines[0].notes.includes("月令五行生爻"));
 assert.ok(r.lines[1].notes.includes("月令五行克爻"));
 assert.ok(r.lines[2].notes.includes("日辰五行生爻"));
 const dayControls=analyzeLiuYaoStrength([{position:1,branch:"巳",element:"火"}],"寅","子");
 assert.ok(dayControls.lines[0].notes.includes("日辰五行克爻"));
 assert.equal(r.ruleVersion,"liuyao-month-day-strength-v5");
 assert.equal(r.ruleVersion,LIUYAO_STRENGTH_RULE_VERSION);
});

test("month/day branch notes expose harm, break, Zi-Mao punishment and self-punishment",()=>{
 const ziMao=analyzeLiuYaoStrength([{position:1,branch:"子",element:"水"}],"卯","子");
 assert.ok(ziMao.lines[0].notes.includes("月建与爻构成子卯相刑"));
 const harm=analyzeLiuYaoStrength([{position:1,branch:"子",element:"水"}],"未","子");
 assert.ok(harm.lines[0].notes.includes("月建害爻"));
 const breakRelation=analyzeLiuYaoStrength([{position:1,branch:"子",element:"水"}],"酉","子");
 assert.ok(breakRelation.lines[0].notes.includes("月建破爻"));
 const self=analyzeLiuYaoStrength([{position:1,branch:"辰",element:"土"}],"辰","子");
 assert.ok(self.lines[0].notes.includes("月建与爻同支自刑"));
});
