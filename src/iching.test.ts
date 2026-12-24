import test from "node:test";
import assert from "node:assert/strict";
import {castFromCoins,lineFromCoins,trigramName,tossThreeCoins} from "./iching";
test("three coins produce four traditional line values",()=>{assert.equal(lineFromCoins([2,2,2]).value,6);assert.equal(lineFromCoins([3,2,2]).value,7);assert.equal(lineFromCoins([3,3,2]).value,8);assert.equal(lineFromCoins([3,3,3]).value,9);});
test("old yin and old yang change polarity; young lines do not",()=>{assert.equal(lineFromCoins([2,2,2]).changedYang,true);assert.equal(lineFromCoins([3,3,3]).changedYang,false);assert.equal(lineFromCoins([3,2,2]).changedYang,true);assert.equal(lineFromCoins([3,3,2]).changedYang,false);});
test("trigram mapping follows bottom-to-top binary convention",()=>{assert.equal(trigramName("111"),"乾");assert.equal(trigramName("000"),"坤");assert.equal(trigramName("010"),"坎");assert.equal(trigramName("101"),"离");});
test("cast preserves six lines bottom-to-top and derives moving lines",()=>{const c=castFromCoins([[2,2,2],[3,2,2],[3,3,2],[3,3,3],[2,2,2],[3,2,2]]);assert.equal(c.lines.length,6);assert.deepEqual(c.movingLines,[1,4,5]);assert.equal(c.lower,"坎");assert.equal(c.upper,"离");});
test("invalid cast lengths and coin values are rejected",()=>{assert.throws(()=>castFromCoins([[2,2,2]]));assert.throws(()=>lineFromCoins([2,2,4] as never));});
test("injected random source is validated and coin boundary is deterministic",()=>{assert.deepEqual(tossThreeCoins(()=>0),[2,2,2]);assert.deepEqual(tossThreeCoins(()=>0.5),[3,3,3]);for(const n of [NaN,Infinity,-0.01,1])assert.throws(()=>tossThreeCoins(()=>n));});
