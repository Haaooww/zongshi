export const HEAVENLY_STEMS = ["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"] as const;
export const EARTHLY_BRANCHES = ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"] as const;

export interface DayGanzhi {
  date: string;
  julianDayNumber: number;
  cycleIndex: number;
  stem: typeof HEAVENLY_STEMS[number];
  branch: typeof EARTHLY_BRANCHES[number];
  ganzhi: string;
  xunIndex: number;
  xunHead: string;
  voidBranches: [string, string];
  ruleVersion: "gregorian-day-ganzhi-jdn-v1";
}

/** Gregorian civil date to integer Julian Day Number (no time-of-day component). */
export function gregorianJulianDayNumber(year: number, month: number, day: number): number {
  if (![year, month, day].every(Number.isInteger) || year < 1 || month < 1 || month > 12) {
    throw new Error("日期必须是有效的公历年月日");
  }
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day < 1 || day > monthDays[month - 1]) throw new Error("公历日期不存在");
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4)
    - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

/**
 * Civil-day ganzhi using the conventional 60-day cycle anchored at 2000-01-07 = 甲子.
 * This is a civil-date helper only: it does not apply local Zi-hour rollover or true-solar-time rules.
 */
export function calculateDayGanzhi(isoDate: string): DayGanzhi {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) throw new Error("日期格式必须为 YYYY-MM-DD");
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const julianDayNumber = gregorianJulianDayNumber(year, month, day);
  const cycleIndex = ((julianDayNumber + 49) % 60 + 60) % 60;
  const stem = HEAVENLY_STEMS[cycleIndex % 10];
  const branch = EARTHLY_BRANCHES[cycleIndex % 12];
  const xunIndex = Math.floor(cycleIndex / 10);
  const xunHead = HEAVENLY_STEMS[0] + EARTHLY_BRANCHES[(cycleIndex - (cycleIndex % 10) + 12) % 12];
  const voidStart = (10 - xunIndex * 2 + 12) % 12;
  const voidBranches: [string, string] = [EARTHLY_BRANCHES[voidStart], EARTHLY_BRANCHES[(voidStart + 1) % 12]];
  return { date: isoDate, julianDayNumber, cycleIndex, stem, branch, ganzhi: stem + branch, xunIndex, xunHead, voidBranches, ruleVersion: "gregorian-day-ganzhi-jdn-v1" };
}
