import type { BaziAnalysisReport } from "./bazi-analysis";
import { analyzeBazi } from "./bazi-analysis";
import type { BaziMasterReading } from "./bazi-master-engine";
import { buildBaziMasterReading } from "./bazi-master-engine";
import type { BaziInput } from "./bazi-four-pillars";
import type { Branch, Element } from "./five-elements";

export interface BaziBirthHourCandidate {
  id: string;
  branch: Branch;
  representativeTime: string;
  ziBoundarySide?: "子时前半段（23:00–23:59）" | "子时后半段（00:00–00:59）";
  analysis: BaziAnalysisReport;
  master: BaziMasterReading;
}
export interface BaziUnknownBirthTimeReport {
  engineId: "zongshi-bazi-unknown-birth-time";
  ruleVersion: "bazi-unknown-hour-range-v1";
  candidates: BaziBirthHourCandidate[];
  invariantPillars: { year: string | null; month: string | null; day: string | null };
  comparison: { strengthDistribution: Array<{ conclusion: string; count: number }>; commonUsefulElements: Element[]; usefulDirections: string[] };
  hourDependentSummary: string[];
  warnings: string[];
}

/**
 * Unknown birth time is represented as a range, never silently replaced by noon.
 * Zi hour is split into its two civil-time halves because day-boundary conventions
 * and the 23:00 day-change rule can produce a different day pillar.
 */
export function analyzeBaziUnknownBirthTime(
  baseInput: Omit<BaziInput, "time"> & { time?: string },
  options: { sex?: "男" | "女"; dayBoundary?: "midnight" | "zi-hour" } = {}
): BaziUnknownBirthTimeReport {
  const representatives: Array<{ branch: Branch; time: string; side?: "子时前半段（23:00–23:59）" | "子时后半段（00:00–00:59）" }> = [
    { branch: "子", time: "00:30", side: "子时后半段（00:00–00:59）" },
    { branch: "丑", time: "02:00" },
    { branch: "寅", time: "04:00" },
    { branch: "卯", time: "06:00" },
    { branch: "辰", time: "08:00" },
    { branch: "巳", time: "10:00" },
    { branch: "午", time: "12:00" },
    { branch: "未", time: "14:00" },
    { branch: "申", time: "16:00" },
    { branch: "酉", time: "18:00" },
    { branch: "戌", time: "20:00" },
    { branch: "亥", time: "22:00" },
    { branch: "子", time: "23:30", side: "子时前半段（23:00–23:59）" }
  ];
  const candidates = representatives.map((item): BaziBirthHourCandidate => {
    const input: BaziInput = {
      ...baseInput,
      time: item.time,
      // Each representative scenario must be compared against the actual Jie instant;
      // a noon anchor would silently freeze the month/year pillar on a boundary date.
      solarTermComparisonAt: baseInput.date + "T" + item.time,
      dayBoundary: options.dayBoundary ?? baseInput.dayBoundary ?? "midnight"
    };
    const analysis = analyzeBazi(input);
    const master = buildBaziMasterReading(analysis, options.sex ? { sex: options.sex } : {});
    return {
      id: item.branch + "-" + item.time,
      branch: item.branch,
      representativeTime: item.time,
      ...(item.side ? { ziBoundarySide: item.side } : {}),
      analysis,
      master
    };
  });
  const first = candidates[0].analysis.chart;
  const sameYear = candidates.every(x => x.analysis.chart.year.ganzhi === first.year.ganzhi);
  const sameMonth = candidates.every(x => x.analysis.chart.month.ganzhi === first.month.ganzhi);
  const dayValues = [...new Set(candidates.map(x => x.analysis.chart.day.ganzhi))];
  const sameDay = dayValues.length === 1;
  const edgeDates = new Set([baseInput.lichunAt.slice(0, 10), ...baseInput.jieBoundaries.map(x => x.at.slice(0, 10))]);
  const birthOnSolarBoundaryDate = edgeDates.has(baseInput.date);
  const strengthCounts = new Map<string, number>();
  for (const candidate of candidates) {
    const conclusion = candidate.master.strength.conclusion;
    strengthCounts.set(conclusion, (strengthCounts.get(conclusion) ?? 0) + 1);
  }
  const usefulSets = candidates.map(candidate => new Set(candidate.master.usefulElements.favourableCandidates));
  const commonUsefulElements = [...usefulSets[0]].filter(element => usefulSets.every(set => set.has(element)));
  const usefulDirections = [...new Set(candidates.map(candidate => candidate.master.usefulElements.primaryDirection))];
  const hourDependentSummary = [
    "时柱会随出生时辰变化，因此子女、晚年、行动表现及部分格局判断不能当作定论。",
    "时柱变化也可能改变通根、十神分布、特殊格局条件与喜用候选；应比较全部候选，不可挑选最顺眼的一盘。",
    "若出生日期接近立春或月令交节日，出生时刻未知还可能影响年柱或月柱，须先核对精确交节时刻。"
  ];
  const warnings = [
    "本报告列出 13 个时辰代表盘（子时拆为 00:30 与 23:30），用于展示不确定范围；代表时刻不是对真实出生分钟的推测。",
    "若采用真太阳时，应先将出生日期与时间统一修正到真太阳时，再进行时辰范围分析；本函数不擅自估算经度修正。",
    "起运交运时刻依赖准确出生时间；未知时辰时不输出单一精确起运时间或大运交接分钟。",
    "若出生日期恰逢立春或已提供的节气交接日，年柱或月柱的交节前后可能无法确定；本报告会把相应稳定柱标为需复核，必须使用权威天文历表与准确出生时刻。"
  ];
  return {
    engineId: "zongshi-bazi-unknown-birth-time",
    ruleVersion: "bazi-unknown-hour-range-v1",
    candidates,
    invariantPillars: {
      year: sameYear && !birthOnSolarBoundaryDate ? first.year.ganzhi : null,
      month: sameMonth && !birthOnSolarBoundaryDate ? first.month.ganzhi : null,
      day: sameDay ? first.day.ganzhi : null
    },
    comparison: {
      strengthDistribution: [...strengthCounts.entries()].map(([conclusion, count]) => ({ conclusion, count })),
      commonUsefulElements,
      usefulDirections
    },
    hourDependentSummary,
    warnings
  };
}
