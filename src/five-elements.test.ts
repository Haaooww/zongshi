import test from "node:test";
import assert from "node:assert/strict";
import {
  STEM_ELEMENT, BRANCH_ELEMENT, STEM_POLARITY, BRANCH_POLARITY,
  generates, controls, elementRelation, branchPairRelations,
  branchGroupRelations, FIVE_ELEMENT_RULE_VERSION
} from "./five-elements";

test("stem and branch element mappings cover all ten stems and twelve branches",()=>{
  assert.equal(Object.keys(STEM_ELEMENT).length,10);
  assert.equal(Object.keys(BRANCH_ELEMENT).length,12);
  assert.equal(Object.keys(STEM_POLARITY).length,10);
  assert.equal(Object.keys(BRANCH_POLARITY).length,12);
  assert.equal(BRANCH_ELEMENT["子"],"水");
  assert.equal(BRANCH_ELEMENT["午"],"火");
});

test("five element generating and controlling cycles are directional",()=>{
  assert.equal(generates("木","火"),true);
  assert.equal(generates("火","木"),false);
  assert.equal(controls("木","土"),true);
  assert.equal(controls("土","木"),false);
  assert.equal(elementRelation("木","木"),"同我");
  assert.equal(elementRelation("木","火"),"我生");
  assert.equal(elementRelation("木","水"),"生我");
  assert.equal(elementRelation("木","土"),"我克");
  assert.equal(elementRelation("木","金"),"克我");
});

test("six combinations and clashes",()=>{
  assert.deepEqual(branchPairRelations("子","丑"),["六合"]);
  assert.deepEqual(branchPairRelations("子","午"),["六冲"]);
  assert.deepEqual(branchPairRelations("卯","酉"),["六冲"]);
});

test("six harms and six breaks",()=>{
  assert.deepEqual(branchPairRelations("子","未"),["六害"]);
  assert.deepEqual(branchPairRelations("子","酉"),["六破"]);
  assert.deepEqual(branchPairRelations("寅","亥"),["六合","六破"]);
});

test("three harmonies, seasonal meetings, and punishment groups",()=>{
  assert.deepEqual(branchGroupRelations(["申","子","辰"]),[{relation:"三合",group:["申","子","辰"]}]);
  assert.deepEqual(branchGroupRelations(["寅","卯","辰"]),[{relation:"三会",group:["寅","卯","辰"]}]);
  assert.deepEqual(branchGroupRelations(["寅","巳","申"]),[{relation:"三刑",group:["寅","巳","申"]}]);
});

test("self-punishment branches are identified without inventing other self-punishments",()=>{
  assert.deepEqual(branchPairRelations("辰","辰"),["自刑"]);
  assert.deepEqual(branchPairRelations("子","子"),[]);
});

test("rule version is explicit",()=>{
  assert.equal(FIVE_ELEMENT_RULE_VERSION,"five-elements-branch-relations-v1");
});
