export const XIAO_LIU_REN_PALACES = [
  { name: "大安", element: "木", meaning: "平稳、守成、安定", detail: "传统象意偏向平稳与按部就班。" },
  { name: "留连", element: "土", meaning: "迟滞、牵连、等待", detail: "传统象意偏向过程延长、反复或牵连。" },
  { name: "速喜", element: "火", meaning: "迅速、喜讯、进展", detail: "传统象意偏向较快出现消息或进展。" },
  { name: "赤口", element: "金", meaning: "口舌、争执、分歧", detail: "传统象意提醒沟通摩擦与言语冲突。" },
  { name: "小吉", element: "水", meaning: "小成、助力、渐进", detail: "传统象意偏向小幅收获或得到帮助。" },
  { name: "空亡", element: "土", meaning: "落空、变化、待定", detail: "传统象意偏向结果未定或计划落空。" }
] as const;

export type XiaoLiuRenPalace = typeof XIAO_LIU_REN_PALACES[number]["name"];
export interface XiaoLiuRenResult {
  lunarMonth: number;
  lunarDay: number;
  hourBranch: string;
  hourIndex: number;
  monthPalace: XiaoLiuRenPalace;
  dayPalace: XiaoLiuRenPalace;
  finalPalace: typeof XIAO_LIU_REN_PALACES[number];
  ruleVersion: "xiaoliuren-month-day-hour-v1";
  steps: string[];
}

const HOUR_BRANCHES = ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"] as const;

function palaceAt(index: number) {
  return XIAO_LIU_REN_PALACES[((index % 6) + 6) % 6];
}

/** Traditional month -> day -> double-hour counting. Month 1 starts at Da'an; Zi hour is index 0. */
export function calculateXiaoLiuRen(lunarMonth: number, lunarDay: number, hourBranch: string): XiaoLiuRenResult {
  if (!Number.isInteger(lunarMonth) || lunarMonth < 1 || lunarMonth > 12) throw new Error("农历月份必须是 1 至 12 的整数");
  if (!Number.isInteger(lunarDay) || lunarDay < 1 || lunarDay > 30) throw new Error("农历日期必须是 1 至 30 的整数");
  const hourIndex = HOUR_BRANCHES.indexOf(hourBranch as typeof HOUR_BRANCHES[number]);
  if (hourIndex < 0) throw new Error("时辰必须是子、丑、寅、卯、辰、巳、午、未、申、酉、戌、亥之一");
  const monthIndex = (lunarMonth - 1) % 6;
  const dayIndex = (monthIndex + lunarDay - 1) % 6;
  const finalIndex = (dayIndex + hourIndex) % 6;
  const monthPalace = palaceAt(monthIndex).name;
  const dayPalace = palaceAt(dayIndex).name;
  const finalPalace = palaceAt(finalIndex);
  return {
    lunarMonth, lunarDay, hourBranch, hourIndex,
    monthPalace, dayPalace, finalPalace,
    ruleVersion: "xiaoliuren-month-day-hour-v1",
    steps: [
      `农历第${lunarMonth}月，从大安起月，落在「${monthPalace}」。`,
      `从月宫起初一，数至农历${lunarDay}日，落在「${dayPalace}」。`,
      `从日宫起子时，顺数至${hourBranch}时，落在「${finalPalace.name}」。`
    ]
  };
}

export function xiaoLiuRenHourBranches(): readonly string[] {
  return HOUR_BRANCHES;
}
