import { XIAO_LIU_REN_PALACES, type XiaoLiuRenPalace } from "./xiaoliuren";

export type XiaoLiuRenStartPalace = XiaoLiuRenPalace;
export type XiaoLiuRenDirection = "顺数" | "逆数";
export interface XiaoLiuRenProfile {
  id: string;
  label: string;
  startPalace: XiaoLiuRenStartPalace;
  direction: XiaoLiuRenDirection;
  monthStartsAt: 1 | 0;
  ruleVersion: string;
}
export interface XiaoLiuRenProfileResult {
  profile: XiaoLiuRenProfile;
  monthIndex: number;
  dayIndex: number;
  hourIndex: number;
  finalIndex: number;
  monthPalace: XiaoLiuRenPalace;
  dayPalace: XiaoLiuRenPalace;
  finalPalace: XiaoLiuRenPalace;
  trace: string[];
}
const PALACES = XIAO_LIU_REN_PALACES.map(item => item.name);
const HOUR_BRANCHES = ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"] as const;
function mod6(value: number): number { return ((value % 6) + 6) % 6; }

/** Generalized, explicit counting profile; no silent assumption about disputed starts/directions. */
export function calculateXiaoLiuRenWithProfile(
  lunarMonth: number, lunarDay: number, hourBranch: string, profile: XiaoLiuRenProfile
): XiaoLiuRenProfileResult {
  if (!Number.isInteger(lunarMonth) || lunarMonth < 1 || lunarMonth > 12) throw new Error("农历月份必须为 1 至 12");
  if (!Number.isInteger(lunarDay) || lunarDay < 1 || lunarDay > 30) throw new Error("农历日期必须为 1 至 30");
  const hour = HOUR_BRANCHES.indexOf(hourBranch as typeof HOUR_BRANCHES[number]);
  if (hour < 0) throw new Error("无效时辰地支");
  if (!profile || !profile.id || !profile.ruleVersion) throw new Error("必须提供具名且有版本的起课规则");
  const start = PALACES.indexOf(profile.startPalace);
  if (start < 0) throw new Error("起始宫位无效");
  if (profile.direction !== "顺数" && profile.direction !== "逆数") throw new Error("计数方向无效");
  if (profile.monthStartsAt !== 0 && profile.monthStartsAt !== 1) throw new Error("月份起数必须明确为 0 或 1");
  const step = profile.direction === "顺数" ? 1 : -1;
  const monthIndex = mod6(start + step * (lunarMonth - profile.monthStartsAt));
  const dayIndex = mod6(monthIndex + step * (lunarDay - 1));
  const hourIndex = mod6(dayIndex + step * hour);
  const name = (index: number) => PALACES[mod6(index)];
  return {
    profile, monthIndex, dayIndex, hourIndex, finalIndex: hourIndex,
    monthPalace: name(monthIndex), dayPalace: name(dayIndex), finalPalace: name(hourIndex),
    trace: [
      `规则「${profile.label}」：${profile.direction}，起点「${profile.startPalace}」。`,
      `农历月数后落「${name(monthIndex)}」。`,
      `从月宫按初一为起点，数农历第${lunarDay}日落「${name(dayIndex)}」。`,
      `从日宫起子时，数至${hourBranch}时落「${name(hourIndex)}」。`
    ]
  };
}
export const XIAO_LIU_REN_COMMON_PROFILE: XiaoLiuRenProfile = {
  id: "common-month1-daan-forward-v1", label: "常见月日时顺数法",
  startPalace: "大安", direction: "顺数", monthStartsAt: 1, ruleVersion: "xiaoliuren-profile-v1"
};
