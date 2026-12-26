import type { ZiweiPalaceName } from "./ziwei-palace-relationships";
import type { ZiweiMainStar } from "./ziwei-main-star-catalog";
import type { ZiweiAuxiliaryStar } from "./ziwei-auxiliary-star-catalog";

export interface ZiweiPalaceStarInput {
  palace: ZiweiPalaceName;
  branch: string;
  mainStars: ZiweiMainStar[];
  auxiliaryStars: ZiweiAuxiliaryStar[];
  transformations?: Array<"化禄" | "化权" | "化科" | "化忌">;
  brightness?: Record<string, "庙" | "旺" | "得" | "利" | "平" | "不" | "陷">;
}
export interface ZiweiPalaceStarSynthesis {
  palace: ZiweiPalaceName;
  branch: string;
  mainStarCount: number;
  auxiliaryStarCount: number;
  transformationSignals: string[];
  supportSignals: string[];
  pressureSignals: string[];
  evidence: string[];
  warnings: string[];
}

/** Summarizes a supplied star layout; it does not calculate star placements or infer brightness. */
export function synthesizeZiweiPalaceStars(input: ZiweiPalaceStarInput): ZiweiPalaceStarSynthesis {
  const supportSet = new Set<ZiweiAuxiliaryStar>(["左辅", "右弼", "文昌", "文曲", "天魁", "天钺", "禄存"]);
  const pressureSet = new Set<ZiweiAuxiliaryStar>(["擎羊", "陀罗", "火星", "铃星", "地空", "地劫", "天刑"]);
  const supportSignals = input.auxiliaryStars.filter(star => supportSet.has(star));
  const pressureSignals = input.auxiliaryStars.filter(star => pressureSet.has(star));
  const evidence = [
    ...input.mainStars.map(star => "主星：" + star),
    ...input.auxiliaryStars.map(star => "辅煞曜：" + star),
    ...(input.transformations ?? []).map(item => "四化标记：" + item),
    ...Object.entries(input.brightness ?? {}).map(([star, state]) => star + "亮度：" + state)
  ];
  return {
    palace: input.palace,
    branch: input.branch,
    mainStarCount: input.mainStars.length,
    auxiliaryStarCount: input.auxiliaryStars.length,
    transformationSignals: [...(input.transformations ?? [])],
    supportSignals,
    pressureSignals,
    evidence,
    warnings: [
      "输入星曜位置必须来自独立、可追溯的安星算法；本层不负责安星。",
      "辅佐曜与刑煞曜仅作为证据分类，不可简单相加成吉凶分数。",
      "四化须明确是生年、大限、流年或其他层级；本输入只保存标签，不推断来源。",
      "亮度资料未提供时保持未知，不以主观规则补值。"
    ]
  };
}

export interface ZiweiThree方四正Synthesis {
  target: ZiweiPalaceName;
  palaceReports: ZiweiPalaceStarSynthesis[];
  coverage: { expected: number; supplied: number; complete: boolean };
  warnings: string[];
}

/** Combines target palace and its supplied opposite/trine reports without inventing missing palaces. */
export function synthesizeZiweiThree方四正(
  target: ZiweiPalaceName,
  reports: readonly ZiweiPalaceStarSynthesis[],
  relatedPalaces: readonly ZiweiPalaceName[]
): ZiweiThree方四正Synthesis {
  const required = [target, ...relatedPalaces];
  const selected = required.map(name => reports.find(report => report.palace === name)).filter((item): item is ZiweiPalaceStarSynthesis => Boolean(item));
  return {
    target,
    palaceReports: selected,
    coverage: { expected: required.length, supplied: selected.length, complete: selected.length === required.length },
    warnings: selected.length === required.length ? ["本报告仅汇总已输入宫位的星曜证据，不输出自动吉凶结论。"] : ["三方四正资料不完整；缺失宫位不得视为无星或无作用。"]
  };
}

export const ZIWEI_STAR_SYNTHESIS_VERSION = "ziwei-palace-star-evidence-synthesis-v1";
