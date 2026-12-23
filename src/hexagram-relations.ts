import { hexagramFromBits, type HexagramInfo } from "./hexagrams";

export interface HexagramRelations {
  original: HexagramInfo;
  mutual: HexagramInfo;
  opposite: HexagramInfo;
  reversed: HexagramInfo;
}

/**
 * Derives the traditional mutual (互), opposite (错), and reversed (综) hexagrams.
 * All input bits are ordered from the bottom line to the top line.
 */
export function deriveHexagramRelations(bitsBottomToTop: string): HexagramRelations {
  const original = hexagramFromBits(bitsBottomToTop);
  const mutualBits = bitsBottomToTop[1] + bitsBottomToTop[2] + bitsBottomToTop[3]
    + bitsBottomToTop[2] + bitsBottomToTop[3] + bitsBottomToTop[4];
  const oppositeBits = bitsBottomToTop.replace(/[01]/g, bit => bit === "1" ? "0" : "1");
  const reversedBits = bitsBottomToTop.split("").reverse().join("");
  return {
    original,
    mutual: hexagramFromBits(mutualBits),
    opposite: hexagramFromBits(oppositeBits),
    reversed: hexagramFromBits(reversedBits)
  };
}
