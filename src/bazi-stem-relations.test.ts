import { test } from "node:test";
import assert from "node:assert/strict";
import { stemPairRelation } from "./bazi-stem-relations";

test("recognizes the five heavenly stem combinations without asserting transformation", () => {
  assert.equal(stemPairRelation("甲","己")?.traditionalTransformationElement, "土");
  assert.equal(stemPairRelation("乙","庚")?.traditionalTransformationElement, "金");
  assert.equal(stemPairRelation("丙","辛")?.traditionalTransformationElement, "水");
  assert.equal(stemPairRelation("丁","壬")?.traditionalTransformationElement, "木");
  assert.equal(stemPairRelation("戊","癸")?.traditionalTransformationElement, "火");
  assert.equal(stemPairRelation("甲","己")?.transformed, false);
  assert.equal(stemPairRelation("甲","乙"), null);
});
