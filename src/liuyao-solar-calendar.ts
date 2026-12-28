import { calculateDayGanzhi, type DayGanzhi } from "./ganzhi";
import type { Branch } from "./five-elements";

export const LIUYAO_CALENDAR_RULE_VERSION = "liuyao-solar-longitude-malaysia-noon-v2";
const MONTH_BRANCHES: readonly Branch[] = ["寅","卯","辰","巳","午","未","申","酉","戌","亥","子","丑"];

function julianDayFromUnixMs(ms: number): number {
  return ms / 86400000 + 2440587.5;
}

/** Meeus/NOAA low-order apparent solar longitude, adequate for civil-date month selection away from a Jie boundary. */
export function apparentSolarLongitude(dateUtcMs: number): number {
  const jd = julianDayFromUnixMs(dateUtcMs);
  const t = (jd - 2451545.0) / 36525;
  const l0 = (280.46646 + 36000.76983 * t + 0.0003032 * t * t) % 360;
  const m = (357.52911 + 35999.05029 * t - 0.0001537 * t * t) * Math.PI / 180;
  const c = (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(m)
    + (0.019993 - 0.000101 * t) * Math.sin(2 * m)
    + 0.000289 * Math.sin(3 * m);
  const omega = (125.04 - 1934.136 * t) * Math.PI / 180;
  const apparent = l0 + c - 0.00569 - 0.00478 * Math.sin(omega);
  return (apparent % 360 + 360) % 360;
}

export interface LiuYaoDateCalendar {
  date: string;
  referenceTime: "12:00";
  timezone: "Asia/Kuala_Lumpur";
  monthBranch: Branch;
  dayGanzhi: DayGanzhi;
  solarLongitude: number;
  nearJieBoundary: boolean;
  ruleVersion: typeof LIUYAO_CALENDAR_RULE_VERSION;
  note: string;
}

/**
 * Date-only calendar for Malaysia: uses local civil noon as the reference instant.
 * The solar longitude is divided at the twelve Jie (节), not Gregorian month boundaries.
 */
export function calculateLiuYaoDateCalendar(date: string): LiuYaoDateCalendar {
  const dayGanzhi = calculateDayGanzhi(date);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error("日期格式必须为 YYYY-MM-DD");
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  // Malaysia is UTC+8; local noon is 04:00 UTC. Date validation is already performed above.
  const referenceUtc = Date.UTC(year, month - 1, day, 4, 0, 0);
  const longitude = apparentSolarLongitude(referenceUtc);
  const offset = ((longitude - 315 + 360) % 360 + 360) % 360;
  const index = Math.floor(offset / 30) % 12;
  const distanceToJie = Math.min(...Array.from({length:12},(_,i)=>{
    const boundary = (315 + i * 30) % 360;
    const difference = Math.abs(longitude - boundary);
    return Math.min(difference,360-difference);
  }));
  const nearJieBoundary = distanceToJie <= 0.6;
  return {
    date, referenceTime: "12:00", timezone: "Asia/Kuala_Lumpur",
    monthBranch: MONTH_BRANCHES[index], dayGanzhi, solarLongitude: longitude, nearJieBoundary,
    ruleVersion: LIUYAO_CALENDAR_RULE_VERSION,
    note: nearJieBoundary
      ? "此日期接近节气交接点。由于你只输入日期，系统暂按马来西亚中午换算；若实际起卦在交节前后，月建可能不同，需用准确起卦时刻复核。"
      : "按马来西亚当地日期中午的太阳视黄经判定节气月；此为日期简化模式，不等同于精确起卦时刻换算。"
  };
}
