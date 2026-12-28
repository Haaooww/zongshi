import { calculateDayGanzhi, type DayGanzhi } from "./ganzhi";

export type DayRolloverConvention = "midnight" | "zi-hour";
export interface DayGanzhiAtLocalTime {
  inputDate: string;
  inputTime: string;
  effectiveDate: string;
  dayBoundary: DayRolloverConvention;
  dayGanzhi: DayGanzhi;
}

function nextCivilDate(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error("日期格式必须为 YYYY-MM-DD");
  let year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day < monthDays[month - 1]) day++;
  else if (month < 12) { month++; day = 1; }
  else { year++; month = 1; day = 1; }
  return String(year).padStart(4, "0") + "-" + String(month).padStart(2, "0") + "-" + String(day).padStart(2, "0");
}

/**
 * Calculates a day pillar from an explicit local wall-clock time and day
 * rollover convention. It does not apply timezone conversion or true solar time.
 */
export function calculateDayGanzhiAtLocalTime(
  date: string,
  time: string,
  dayBoundary: DayRolloverConvention = "midnight"
): DayGanzhiAtLocalTime {
  calculateDayGanzhi(date); // strict Gregorian validation
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) throw new Error("时间格式必须为 HH:mm");
  const hour = Number(match[1]), minute = Number(match[2]);
  if (hour > 23 || minute > 59) throw new Error("时间超出有效范围");
  if (dayBoundary !== "midnight" && dayBoundary !== "zi-hour") throw new Error("日界规则只能是 midnight 或 zi-hour");
  const effectiveDate = dayBoundary === "zi-hour" && hour === 23 ? nextCivilDate(date) : date;
  return {
    inputDate: date,
    inputTime: time,
    effectiveDate,
    dayBoundary,
    dayGanzhi: calculateDayGanzhi(effectiveDate)
  };
}
