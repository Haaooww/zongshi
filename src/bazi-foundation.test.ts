import test from "node:test";
import assert from "node:assert/strict";
import { HIDDEN_STEMS, tenGod, analysePillar, BAZI_FOUNDATION_RULE_VERSION } from "./bazi-foundation";

test("all twelve branches have a hidden-stem entry",()=>{
 assert.equal(Object.keys(HIDDEN_STEMS).length,12);
 for(const branch of Object.keys(HIDDEN_STEMS)) assert.ok(HIDDEN_STEMS[branch as keyof typeof HIDDEN_STEMS].length>=1);
});
test("hidden stems preserve conventional order and roles",()=>{
 assert.deepEqual(HIDDEN_STEMS["子"].map(x=>[x.stem,x.role]),[["癸","本气"]]);
 assert.deepEqual(HIDDEN_STEMS["丑"].map(x=>[x.stem,x.role]),[["己","本气"],["癸","中气"],["辛","余气"]]);
 assert.deepEqual(HIDDEN_STEMS["寅"].map(x=>x.stem),["甲","丙","戊"]);
 assert.deepEqual(HIDDEN_STEMS["午"].map(x=>x.stem),["丁","己"]);
 assert.deepEqual(HIDDEN_STEMS["亥"].map(x=>x.stem),["壬","甲"]);
});
test("Jia Day Master ten-god mapping covers all ten categories",()=>{
 assert.equal(tenGod("甲","甲"),"比肩");
 assert.equal(tenGod("甲","乙"),"劫财");
 assert.equal(tenGod("甲","丙"),"食神");
 assert.equal(tenGod("甲","丁"),"伤官");
 assert.equal(tenGod("甲","戊"),"偏财");
 assert.equal(tenGod("甲","己"),"正财");
 assert.equal(tenGod("甲","庚"),"七杀");
 assert.equal(tenGod("甲","辛"),"正官");
 assert.equal(tenGod("甲","壬"),"偏印");
 assert.equal(tenGod("甲","癸"),"正印");
});
test("ten-god mapping reverses polarity labels correctly for Yi Day Master",()=>{
 assert.equal(tenGod("乙","甲"),"劫财");
 assert.equal(tenGod("乙","丙"),"伤官");
 assert.equal(tenGod("乙","戊"),"正财");
 assert.equal(tenGod("乙","庚"),"正官");
 assert.equal(tenGod("乙","壬"),"正印");
});
test("pillar analysis returns stem ten-god and branch hidden-stem ten-gods",()=>{
 const result=analysePillar("甲","丙","寅");
 assert.deepEqual(result.heavenlyStem,{stem:"丙",tenGod:"食神"});
 assert.deepEqual(result.earthlyBranch.hiddenStems.map(x=>[x.stem,x.tenGod]),[["甲","比肩"],["丙","食神"],["戊","偏财"]]);
});
test("rule version is explicit",()=>assert.equal(BAZI_FOUNDATION_RULE_VERSION,"bazi-hidden-stems-ten-gods-v1"));
