import { branchPairRelations, BRANCHES, type Branch } from "./five-elements";
import { calculateDayGanzhi } from "./ganzhi";

export interface LiuYaoCalendarCandidate {
  date: string;
  monthBranch: Branch;
  dayBranch: Branch;
  yearBranch?: Branch;
  calendarSource: string;
  dayGanzhi?: string;
  voidBranches?: [Branch, Branch];
}
export interface LiuYaoRankedTimingDate extends LiuYaoCalendarCandidate {
  rank: number;
  tier: "优先复核" | "次级复核" | "观察窗口" | "未命中主要信号";
  matchedSignals: string[];
  competingSignals: string[];
  rationale: string[];
}

/** Builds dated candidates using the app's Gregorian day-pillar engine and an explicitly supplied solar-term month-branch map. */
export function buildLiuYaoCalendarCandidates(input: {
  dates: readonly string[];
  monthBranchByDate: Readonly<Record<string, Branch>>;
  calendarSource: string;
}): LiuYaoCalendarCandidate[] {
  if (!input.calendarSource.trim()) throw new Error("必须注明月建数据来源");
  return input.dates.map(date => {
    const day = calculateDayGanzhi(date);
    const monthBranch = input.monthBranchByDate[date];
    if (!monthBranch || !(BRANCHES as readonly string[]).includes(monthBranch)) {
      throw new Error("缺少该日期的节气月建地支：" + date);
    }
    return {
      date, monthBranch, dayBranch: day.branch,
      dayGanzhi: day.ganzhi,
      voidBranches: day.voidBranches as [Branch, Branch],
      calendarSource: input.calendarSource.trim()
    };
  });
}

export interface LiuYaoTimingCalendarReport {
  ruleVersion: "liuyao-timing-calendar-ranking-v1";
  dates: LiuYaoRankedTimingDate[];
  rankingPolicy: string[];
  limitations: string[];
}

/**
 * Ranks dates supplied by a trusted calendar/almanac adapter. It intentionally
 * does not derive sexagenary month/day pillars from Gregorian dates.
 */
export function rankLiuYaoTimingDates(input: {
  usefulGodBranch: Branch;
  voidBranches: readonly Branch[];
  movingBranches?: readonly Branch[];
  candidates: readonly LiuYaoCalendarCandidate[];
}): LiuYaoTimingCalendarReport {
  const clash = (branch: Branch) => branchPairRelations(input.usefulGodBranch, branch).includes("六冲");
  const ranked = input.candidates.map(candidate => {
    const matchedSignals: string[] = [];
    const competingSignals: string[] = [];
    const rationale: string[] = [];
    if (candidate.dayBranch === input.usefulGodBranch) {
      matchedSignals.push("用神值日");
      rationale.push("候选日支与用神同支。");
    }
    if (candidate.monthBranch === input.usefulGodBranch) {
      matchedSignals.push("用神值月");
      rationale.push("候选月支与用神同支。");
    }
    if (input.voidBranches.includes(input.usefulGodBranch) && candidate.dayBranch === input.usefulGodBranch) {
      matchedSignals.push("旬空填实候选");
      rationale.push("用神原处旬空，候选日支同支，列填实复核。");
    }
    if (input.voidBranches.includes(input.usefulGodBranch) && clash(candidate.dayBranch)) {
      matchedSignals.push("旬空冲空候选");
      rationale.push("候选日支冲用神，列冲空复核。");
    }
    if ((input.movingBranches ?? []).includes(candidate.dayBranch)) {
      matchedSignals.push("动爻地支值日");
      rationale.push("候选日支与动爻地支相同。");
    }
    if (clash(candidate.monthBranch) || clash(candidate.dayBranch)) {
      competingSignals.push("用神逢冲");
      rationale.push("月支或日支冲用神，可能有冲动、冲开或冲散等不同解释，不能单向视为吉应。");
    }
    if (branchPairRelations(input.usefulGodBranch, candidate.dayBranch).includes("六合") ||
        branchPairRelations(input.usefulGodBranch, candidate.monthBranch).includes("六合")) {
      competingSignals.push("用神逢合");
      rationale.push("月支或日支合用神，须辨合起、合住或合绊。");
    }
    const rank = matchedSignals.includes("用神值日") ? 0 :
      matchedSignals.includes("旬空填实候选") || matchedSignals.includes("旬空冲空候选") ? 1 :
      matchedSignals.includes("用神值月") ? 2 :
      matchedSignals.length ? 3 : 4;
    const tier: LiuYaoRankedTimingDate["tier"] = rank === 0 ? "优先复核" : rank === 1 ? "次级复核" : rank === 2 ? "观察窗口" : rank === 3 ? "观察窗口" : "未命中主要信号";
    if (!rationale.length) rationale.push("未命中当前已配置的主要应期地支信号。");
    return { ...candidate, rank, tier, matchedSignals, competingSignals, rationale };
  }).sort((a,b) => a.rank-b.rank || a.date.localeCompare(b.date));
  return {
    ruleVersion: "liuyao-timing-calendar-ranking-v1",
    dates: ranked.map((item,index) => ({ ...item, rank: index+1 })),
    rankingPolicy: [
      "先比较明示的用神值日，再比较旬空填实/冲空，再比较用神值月与动爻值日；不使用隐藏加权总分。",
      "用神逢冲与逢合列为竞争信号，不自动视为应验或凶应。",
      "同级候选按日期先后展示，不代表越早必然发生。"
    ],
    limitations: [
      "必须由可信万年历/历法适配器提供年月日地支；本函数不从公历日期自行推算干支。",
      "应期受旺衰、空破、墓库、动变、原神忌神及问事期限影响；本排序只用于缩小复核范围。",
      "候选日期不构成事件保证，也不应用于医疗、法律、投资或安全决策。"
    ]
  };
}
