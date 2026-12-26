import test from "node:test";
import assert from "node:assert/strict";
import { resolveZiweiYearTransformations } from "./ziwei-transformations";

test("resolves all ten year-stem four-transformation rows", () => {
 const expected = {
  甲:["廉贞","破军","武曲","太阳"],乙:["天机","天梁","紫微","太阴"],
  丙:["天同","天机","文昌","廉贞"],丁:["太阴","天同","天机","巨门"],
  戊:["贪狼","太阴","右弼","天机"],己:["武曲","贪狼","天梁","文曲"],
  庚:["太阳","武曲","太阴","天同"],辛:["巨门","太阳","文曲","文昌"],
  壬:["天梁","紫微","左辅","武曲"],癸:["破军","巨门","太阴","贪狼"]
 } as const;
 for (const [stem, stars] of Object.entries(expected)) {
  const report = resolveZiweiYearTransformations(stem as keyof typeof expected);
  assert.deepEqual(report.entries.map(item => item.star), stars);
  assert.deepEqual(report.entries.map(item => item.transformation), ["化禄","化权","化科","化忌"]);
 }
});
test("keeps birth-year transformations distinct from palace placement", () => {
 const report = resolveZiweiYearTransformations("甲");
 assert.equal(report.entries.length,4);
 assert.ok(report.warnings.some(item => item.includes("落宫")));
});
