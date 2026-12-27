import test from "node:test";
import assert from "node:assert/strict";
import {STEM_ELEMENT,BRANCH_ELEMENT,STEM_POLARITY,BRANCH_POLARITY,generates,controls,elementRelation,branchPairRelations,branchGroupRelations,FIVE_ELEMENT_RULE_VERSION,type Element,type Branch} from "./five-elements";

test("stem and branch element mappings cover all stems and branches",()=>{
 assert.equal(Object.keys(STEM_ELEMENT).length,10); assert.equal(Object.keys(BRANCH_ELEMENT).length,12);
 assert.equal(Object.keys(STEM_POLARITY).length,10); assert.equal(Object.keys(BRANCH_POLARITY).length,12);
 assert.equal(BRANCH_ELEMENT["子"],"水"); assert.equal(BRANCH_ELEMENT["午"],"火");
});
test("five element generating and controlling cycles are directional",()=>{
 assert.equal(generates("木","火"),true); assert.equal(generates("火","木"),false);
 assert.equal(controls("木","土"),true); assert.equal(controls("土","木"),false);
 assert.equal(elementRelation("木","木"),"同我"); assert.equal(elementRelation("木","火"),"我生");
 assert.equal(elementRelation("木","水"),"生我"); assert.equal(elementRelation("木","土"),"我克"); assert.equal(elementRelation("木","金"),"克我");
});
test("six combinations and clashes",()=>{
 assert.deepEqual(branchPairRelations("子","丑"),["六合"]); assert.deepEqual(branchPairRelations("子","午"),["六冲"]);
 assert.deepEqual(branchPairRelations("卯","酉"),["六冲"]);
});
test("six harms and breaks; some pairs may carry more than one relation",()=>{
 assert.deepEqual(branchPairRelations("子","未"),["六害"]); assert.deepEqual(branchPairRelations("子","酉"),["六破"]);
 assert.deepEqual(branchPairRelations("寅","亥"),["六合","六破"]);
});
test("three harmonies, seasonal meetings, and punishment require complete groups",()=>{
 assert.deepEqual(branchGroupRelations(["申","子","辰"]),[{relation:"三合",group:["申","子","辰"]}]);
 assert.deepEqual(branchGroupRelations(["寅","卯","辰"]),[{relation:"三会",group:["寅","卯","辰"]}]);
 assert.deepEqual(branchGroupRelations(["寅","巳","申"]),[{relation:"三刑",group:["寅","巳","申"]}]);
 assert.deepEqual(branchPairRelations("子","卯"),["相刑"],"子卯 is a pair punishment, not a three-branch formation");
 assert.deepEqual(branchGroupRelations(["子","卯"]),[],"a two-branch punishment must not be labelled 三刑");
 assert.deepEqual(branchPairRelations("寅","巳"),["六害"]);
});
test("self-punishment branches are identified",()=>{
 assert.deepEqual(branchPairRelations("辰","辰"),["自刑"]); assert.deepEqual(branchPairRelations("子","子"),[]);
});
test("rule version is explicit",()=>assert.equal(FIVE_ELEMENT_RULE_VERSION,"five-elements-branch-relations-v1"));

test("all 25 five-element relations match the directional generation/control matrix",()=>{
 const elements:Element[]=["木","火","土","金","水"];
 const expected:Record<Element,Record<Element,string>>={
  木:{木:"同我",火:"我生",土:"我克",金:"克我",水:"生我"},
  火:{木:"生我",火:"同我",土:"我生",金:"我克",水:"克我"},
  土:{木:"克我",火:"生我",土:"同我",金:"我生",水:"我克"},
  金:{木:"我克",火:"克我",土:"生我",金:"同我",水:"我生"},
  水:{木:"我生",火:"我克",土:"克我",金:"生我",水:"同我"}
 };
 for(const source of elements) for(const target of elements)
  assert.equal(elementRelation(source,target),expected[source][target],source+" -> "+target);
});
test("all earthly-branch pair relations are symmetric",()=>{
 const branches=Object.keys(BRANCH_ELEMENT) as Branch[];
 for(const a of branches) for(const b of branches)
  assert.deepEqual(branchPairRelations(a,b),branchPairRelations(b,a),a+" / "+b);
});
