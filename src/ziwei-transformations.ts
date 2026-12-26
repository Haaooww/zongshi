import type { Stem } from "./five-elements";

export type ZiweiTransformation = "化禄" | "化权" | "化科" | "化忌";
export type ZiweiMajorStar =
  | "紫微" | "天机" | "太阳" | "武曲" | "天同" | "廉贞" | "天府"
  | "太阴" | "贪狼" | "巨门" | "天相" | "天梁" | "七杀" | "破军"
  | "文昌" | "文曲" | "左辅" | "右弼";
export interface ZiweiTransformationEntry {
  transformation: ZiweiTransformation;
  star: ZiweiMajorStar;
}
export interface ZiweiTransformationReport {
  yearStem: Stem;
  entries: ZiweiTransformationEntry[];
  ruleVersion: "ziwei-year-stem-four-transformations-v1";
  schoolProfile: "traditional-common-table-v1";
  trace: string[];
  warnings: string[];
}
const TABLE: Readonly<Record<Stem, readonly [ZiweiMajorStar, ZiweiMajorStar, ZiweiMajorStar, ZiweiMajorStar]>> = {
  甲:["廉贞","破军","武曲","太阳"],
  乙:["天机","天梁","紫微","太阴"],
  丙:["天同","天机","文昌","廉贞"],
  丁:["太阴","天同","天机","巨门"],
  戊:["贪狼","太阴","右弼","天机"],
  己:["武曲","贪狼","天梁","文曲"],
  庚:["太阳","武曲","太阴","天同"],
  辛:["巨门","太阳","文曲","文昌"],
  壬:["天梁","紫微","左辅","武曲"],
  癸:["破军","巨门","太阴","贪狼"]
};
const LABELS: readonly ZiweiTransformation[] = ["化禄","化权","化科","化忌"];
/** Resolve only the commonly used year-stem 四化 table; star palace placement is a separate calculation. */
export function resolveZiweiYearTransformations(yearStem: Stem): ZiweiTransformationReport {
  const stars = TABLE[yearStem];
  if (!stars) throw new Error("年干无效");
  const entries = stars.map((star, index) => ({ transformation: LABELS[index], star }));
  return {
    yearStem, entries,
    ruleVersion: "ziwei-year-stem-four-transformations-v1",
    schoolProfile: "traditional-common-table-v1",
    trace: entries.map(item => `${yearStem}干：${item.star}${item.transformation}`),
    warnings: [
      "本表仅处理生年天干四化，不代表已完成十四主星、辅星或四化星落宫。",
      "四化表存在流派差异；此处采用常见表，须允许用户切换经核验的流派配置。",
      "大限、流年、流月四化须使用对应层级的天干重新计算，不可直接沿用生年四化。"
    ]
  };
}
