import { STEMS, type Stem } from "./five-elements";

export type StemRelation = "天干五合";
export interface StemPairRelation {
  left: Stem;
  right: Stem;
  relation: StemRelation;
  traditionalTransformationElement: "土" | "金" | "水" | "木" | "火";
  transformed: false;
}
const COMBINATIONS: readonly { pair: readonly [Stem, Stem]; element: StemPairRelation["traditionalTransformationElement"] }[] = [
  { pair:["甲","己"], element:"土" },
  { pair:["乙","庚"], element:"金" },
  { pair:["丙","辛"], element:"水" },
  { pair:["丁","壬"], element:"木" },
  { pair:["戊","癸"], element:"火" }
];
export function stemPairRelation(a: Stem, b: Stem): StemPairRelation | null {
  if (!(STEMS as readonly string[]).includes(a) || !(STEMS as readonly string[]).includes(b)) throw new Error("天干无效");
  const match = COMBINATIONS.find(item =>
    (item.pair[0] === a && item.pair[1] === b) || (item.pair[0] === b && item.pair[1] === a)
  );
  return match ? { left:a, right:b, relation:"天干五合", traditionalTransformationElement:match.element, transformed:false } : null;
}
export const BAZI_STEM_RELATION_RULE_VERSION = "bazi-stem-five-combinations-v1";
