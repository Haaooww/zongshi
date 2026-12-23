import test from "node:test";
import assert from "node:assert/strict";
import { deriveHexagramRelations } from "./hexagram-relations";
import { hexagramFromBits } from "./hexagrams";

test("pure yang Qian derives stable mutual, opposite and reversed hexagrams", () => {
  const r = deriveHexagramRelations("111111");
  assert.equal(r.original.name, "乾为天");
  assert.equal(r.mutual.name, "乾为天");
  assert.equal(r.opposite.name, "坤为地");
  assert.equal(r.reversed.name, "乾为天");
});

test("mutual hexagram uses lines two through five in bottom-up order", () => {
  const r = deriveHexagramRelations("010101");
  assert.equal(r.mutual.name, "水火既济");
});

test("all 64 hexagrams produce correctly reversed and opposite results", () => {
  const bitsByTrigram: Record<string, string> = { "乾":"111", "兑":"110", "离":"101", "震":"100", "巽":"011", "坎":"010", "艮":"001", "坤":"000" };
  for (let n = 0; n < 64; n++) {
    const bits = n.toString(2).padStart(6, "0");
    const r = deriveHexagramRelations(bits);
    const reversedBits = bits.split("").reverse().join("");
    const oppositeBits = bits.replace(/[01]/g, b => b === "1" ? "0" : "1");
    assert.equal(r.reversed.number, hexagramFromBits(reversedBits).number);
    assert.equal(r.opposite.number, hexagramFromBits(oppositeBits).number);
    assert.equal(deriveHexagramRelations(reversedBits).reversed.number, r.original.number);
    assert.equal(deriveHexagramRelations(oppositeBits).opposite.number, r.original.number);
    assert.equal(bitsByTrigram[r.mutual.lower]!.length + bitsByTrigram[r.mutual.upper]!.length, 6);
  }
});

test("invalid hexagram bit strings are rejected", () => {
  assert.throws(() => deriveHexagramRelations("123456"));
  assert.throws(() => deriveHexagramRelations("10101"));
});
