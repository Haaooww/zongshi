import test from "node:test";
import assert from "node:assert/strict";
import { castFromCoins, lineFromCoins, trigramName } from "./iching";

test("three coins produce the four traditional line values", () => {
  assert.equal(lineFromCoins([2,2,2]).value, 6);
  assert.equal(lineFromCoins([3,2,2]).value, 7);
  assert.equal(lineFromCoins([3,3,2]).value, 8);
  assert.equal(lineFromCoins([3,3,3]).value, 9);
});
test("old yin and old yang change polarity; young lines do not", () => {
  assert.deepEqual(lineFromCoins([2,2,2]), {value:6,kind:"old-yin",yang:false,changing:true,changedYang:true});
  assert.deepEqual(lineFromCoins([3,3,3]), {value:9,kind:"old-yang",yang:true,changing:true,changedYang:false});
  assert.equal(lineFromCoins([3,2,2]).changedYang, true);
  assert.equal(lineFromCoins([3,3,2]).changedYang, false);
});
test("trigram mapping follows bottom-to-top binary convention", () => {
  assert.equal(trigramName("111"), "乾");
  assert.equal(trigramName("000"), "坤");
  assert.equal(trigramName("010"), "坎");
  assert.equal(trigramName("101"), "离");
});
test("cast preserves six lines bottom-to-top and derives moving lines", () => {
  const cast = castFromCoins([[2,2,2],[3,2,2],[3,3,2],[3,3,3],[2,2,2],[3,2,2]]);
  assert.equal(cast.lines.length, 6);
  assert.deepEqual(cast.movingLines, [1,4,5]);
  assert.equal(cast.lower, "兑");
  assert.equal(cast.upper, "震");
});
test("invalid cast lengths and coin values are rejected", () => {
  assert.throws(() => castFromCoins([[2,2,2]]));
  assert.throws(() => lineFromCoins([2,2,4] as never));
});
