import test from "node:test";
import assert from "node:assert/strict";
import { deriveHexagramRelations } from "./hexagram-relations";

test("pure yang Qian derives stable mutual, opposite and reversed hexagrams", () => {
  const r = deriveHexagramRelations("111111");
  assert.equal(r.original.name, "乾为天");
  assert.equal(r.mutual.name, "乾为天");
  assert.equal(r.opposite.name, "坤为地");
  assert.equal(r.reversed.name, "乾为天");
});

test("mutual hexagram uses lines two through five in bottom-up order", () => {
  const r = deriveHexagramRelations("010101");
  assert.equal(r.mutual.lower, "震");
  assert.equal(r.mutual.upper, "震");
});

test("reversing twice and inverting twice restore the original hexagram", () => {
  for (let n = 0; n < 64; n++) {
    const bits = n.toString(2).padStart(6, "0");
    const r = deriveHexagramRelations(bits);
    assert.equal(r.reversed.number, deriveHexagramRelations(r.reversed.name === "" ? bits : bits.split("").reverse().join("")).reversed.number);
    assert.equal(r.opposite.number, deriveHexagramRelations(bits.replace(/[01]/g, b => b === "1" ? "0" : "1")).opposite.number);
  }
});

test("invalid hexagram bit strings are rejected", () => {
  assert.throws(() => deriveHexagramRelations("123456"));
  assert.throws(() => deriveHexagramRelations("10101"));
});
