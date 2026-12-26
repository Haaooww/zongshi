import type { Element } from "./five-elements";

export type BaziSeason = "春" | "夏" | "秋" | "冬";
export type ClimateNeed = "调候偏暖" | "调候偏寒" | "润燥" | "扶燥" | "待综合判断";
export interface BaziSeasonalClimateInput {
  season: BaziSeason;
  monthBranch: string;
  dayMasterElement: Element;
  chartElements: Partial<Record<Element, number>>;
  climateProfile: "traditional-seasonal-evidence-v1";
}
export interface BaziSeasonalClimateReport {
  season: BaziSeason;
  monthBranch: string;
  seasonalTendency: string[];
  observedElementEvidence: Array<{ element: Element; suppliedCount: number }>;
  climateSignals: ClimateNeed[];
  evidence: string[];
  warnings: string[];
}

/** A transparent seasonal evidence layer, not a substitute for school-specific 调候用神 tables. */
export function auditBaziSeasonalClimate(input: BaziSeasonalClimateInput): BaziSeasonalClimateReport {
  const seasonNotes: Record<BaziSeason, string[]> = {
    春: ["春令木气渐升；须结合具体月支、节气深浅与全局寒暖燥湿。"],
    夏: ["夏令火气渐旺；须检查燥热程度及水润条件。"],
    秋: ["秋令金气渐旺；须检查肃杀、燥气及水木配置。"],
    冬: ["冬令寒水之气较显；须检查寒湿与火暖条件。"]
  };
  const counts = (["木", "火", "土", "金", "水"] as Element[]).map(element => ({
    element, suppliedCount: Math.max(0, input.chartElements[element] ?? 0)
  }));
  const climateSignals: ClimateNeed[] = [];
  if (input.season === "冬" && (input.chartElements["火"] ?? 0) === 0) climateSignals.push("调候偏暖");
  if (input.season === "夏" && (input.chartElements["水"] ?? 0) === 0) climateSignals.push("调候偏寒");
  if (input.season === "秋" && (input.chartElements["水"] ?? 0) === 0) climateSignals.push("润燥");
  if (input.season === "春" && (input.chartElements["水"] ?? 0) === 0) climateSignals.push("润燥");
  if (climateSignals.length === 0) climateSignals.push("待综合判断");
  return {
    season: input.season, monthBranch: input.monthBranch,
    seasonalTendency: seasonNotes[input.season],
    observedElementEvidence: counts,
    climateSignals,
    evidence: [
      "日主五行：" + input.dayMasterElement,
      ...counts.map(item => item.element + "计数：" + item.suppliedCount),
      "月支：" + input.monthBranch
    ],
    warnings: [
      "五行计数只是调用方提供的原始统计，不等同旺衰、透藏权重或寒暖燥湿强度。",
      "季节提示是审计线索，不自动指定调候用神；必须补充节气、月令司令、干支位置及流派表。",
      "当前未实现精确节气换月、出生地真太阳时或调候用神优先级裁定。"
    ]
  };
}

export const BAZI_SEASONAL_CLIMATE_AUDIT_VERSION = "bazi-seasonal-climate-evidence-v1";
