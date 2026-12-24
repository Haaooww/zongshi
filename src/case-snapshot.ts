import { BRANCHES } from "./five-elements";

export interface CaseSnapshotBase {
  originalBits: string; changedBits: string; lineValues: number[]; movingLines: number[];
  dayGanzhi?: string; castTime?: string; dayBoundary?: "midnight" | "zi-hour"; engineVersion: "three-coin-0.2.0"; naJiaVersion: "na-jia-0.1.0";
}
export interface CaseSnapshotV1 extends CaseSnapshotBase { schemaVersion: 1; }
export interface CaseSnapshotV2 extends CaseSnapshotBase {
  schemaVersion: 2; castDate: string; monthBranch?: string; dayBranch?: string;
  strengthRuleVersion: string; calendarRuleVersion?: string;
}
export type CaseSnapshot = CaseSnapshotV1 | CaseSnapshotV2;
export interface CreateCaseSnapshotInput {
  originalBits: string; changedBits: string; lineValues: number[]; movingLines: number[];
  dayGanzhi?: string; castDate: string; castTime?: string; dayBoundary?: "midnight" | "zi-hour"; monthBranch?: string; dayBranch?: string;
  strengthRuleVersion: string; calendarRuleVersion?: string;
}
export function createCaseSnapshot(input: CreateCaseSnapshotInput): CaseSnapshotV2 {
  if (!/^[01]{6}$/.test(input.originalBits) || !/^[01]{6}$/.test(input.changedBits)) {
    throw new Error("案例快照必须包含有效的六位本卦与变卦");
  }
  if (input.lineValues.length !== 6 || input.lineValues.some(value => value !== 6 && value !== 7 && value !== 8 && value !== 9)) {
    throw new Error("案例快照必须包含六个有效爻值（6、7、8、9）");
  }
  if (input.movingLines.some(position => !Number.isInteger(position) || position < 1 || position > 6)) {
    throw new Error("案例快照动爻位置必须为 1 至 6");
  }
  if (new Set(input.movingLines).size !== input.movingLines.length) {
    throw new Error("案例快照动爻位置不可重复");
  }
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.castDate);
  if (!dateMatch) throw new Error("案例快照起卦日期必须为有效的 YYYY-MM-DD 公历日期");
  const year = Number(dateMatch[1]), month = Number(dateMatch[2]), day = Number(dateMatch[3]);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > monthDays[month - 1]) {
    throw new Error("案例快照起卦日期必须为有效的 YYYY-MM-DD 公历日期");
  }
  const expectedOriginal = input.lineValues.map(value => value === 7 || value === 9 ? "1" : "0").join("");
  const expectedChanged = input.lineValues.map(value => value === 6 ? "1" : value === 9 ? "0" : value === 7 ? "1" : "0").join("");
  const expectedMoving = input.lineValues.flatMap((value, index) => value === 6 || value === 9 ? [index + 1] : []);
  if (input.originalBits !== expectedOriginal || input.changedBits !== expectedChanged) {
    throw new Error("案例快照卦象位与六次爻值不一致");
  }
  if (input.movingLines.length !== expectedMoving.length || input.movingLines.some((position, index) => position !== expectedMoving[index])) {
    throw new Error("案例快照动爻位置与六次爻值不一致");
  }
  if (input.castTime !== undefined && !/^([01]\\d|2[0-3]):[0-5]\\d$/.test(input.castTime)) throw new Error("案例快照起卦时间必须为 HH:mm");\n  if (input.dayBoundary !== undefined && input.dayBoundary !== "midnight" && input.dayBoundary !== "zi-hour") throw new Error("案例快照日界规则无效");\n  if (input.monthBranch !== undefined && !BRANCHES.includes(input.monthBranch as any)) throw new Error("案例快照月建必须是有效地支");
  if (input.dayBranch !== undefined && !BRANCHES.includes(input.dayBranch as any)) throw new Error("案例快照日支必须是有效地支");
  if (input.dayGanzhi !== undefined) {
    if (!/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/.test(input.dayGanzhi)) throw new Error("案例快照日干支必须是有效的干支组合");
    if (input.dayBranch !== undefined && input.dayGanzhi[1] !== input.dayBranch) throw new Error("案例快照日干支与日支不一致");
  }
  if (!input.strengthRuleVersion.trim()) throw new Error("案例快照必须记录旺衰规则版本");
  return {
    schemaVersion: 2, originalBits: input.originalBits, changedBits: input.changedBits,
    lineValues: [...input.lineValues], movingLines: [...input.movingLines],
    ...(input.dayGanzhi ? { dayGanzhi: input.dayGanzhi } : {}),
    engineVersion: "three-coin-0.2.0", naJiaVersion: "na-jia-0.1.0",
    castDate: input.castDate,\n    ...(input.castTime ? { castTime: input.castTime } : {}),\n    ...(input.dayBoundary ? { dayBoundary: input.dayBoundary } : {}),
    ...(input.monthBranch ? { monthBranch: input.monthBranch } : {}),
    ...(input.dayBranch ? { dayBranch: input.dayBranch } : {}),
    strengthRuleVersion: input.strengthRuleVersion,
    ...(input.calendarRuleVersion ? { calendarRuleVersion: input.calendarRuleVersion } : {})
  };
}
