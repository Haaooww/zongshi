import test from "node:test";
import assert from "node:assert/strict";
import { allHexagrams, hexagramFromBits } from "./hexagrams";

test("King Wen table contains 64 unique six-line patterns", () => {
  const all = allHexagrams();
  assert.equal(all.length, 64);
  assert.equal(new Set(all.map(x => x.number)).size, 64);
  assert.equal(new Set(all.map(x => x.name)).size, 64);
  assert.equal(new Set(all.map(x => x.lower + x.upper)).size, 64);
});
test("canonical hexagrams resolve correctly", () => {
  assert.deepEqual(hexagramFromBits("111111"), { number: 1, name: "乾为天", upper: "乾", lower: "乾" });
  assert.equal(hexagramFromBits("000000").number, 2);
  assert.equal(hexagramFromBits("100010").name, "水雷屯");
  assert.equal(hexagramFromBits("010001").name, "山水蒙");
  assert.equal(hexagramFromBits("101010").name, "水火既济");
  assert.equal(hexagramFromBits("010101").name, "火水未济");
});
test("invalid bit strings are rejected", () => {
  assert.throws(() => hexagramFromBits("123456"));
  assert.throws(() => hexagramFromBits("11111"));
});
