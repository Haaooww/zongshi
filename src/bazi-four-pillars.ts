import { calculateDayGanzhi, type DayGanzhi } from "./ganzhi";
import { HEAVENLY_STEMS, EARTHLY_BRANCHES } from "./ganzhi";
import type { Branch, Stem } from "./five-elements";

export interface JieBoundary {
  /** Local civil date-time in YYYY-MM-DDTHH:mm format, without an implicit timezone conversion. */
  at: string;
  /** Month branch beginning at this Jie (立春=寅, 惊蛰=卯, ... 小寒=丑). */
  monthBranch: Branch;
}
export interface BaziInput {
  /** Local birth date, Gregorian YYYY-MM-DD. */
  date: string;
  /** Local wall-clock time, HH:mm. */
  time: string;
  /** Exact local civil date-time of the relevant year's 立春. */
  lichunAt: string;
  /** Exact Jie boundaries spanning the birth instant; supply from a verified almanac/ephemeris. */
  jieBoundaries: readonly JieBoundary[];
  /** Optional original civil timestamp used for solar-term and Lichun comparison when true-solar time adjusts date/time. */
  solarTermComparisonAt?: string;
  /** Traditional day-boundary convention. zi-hour changes the day at 23:00; midnight changes at 00:00. */
  dayBoundary?: "midnight" | "zi-hour";
}
export interface BaziPillar { stem: Stem; branch: Branch; ganzhi: string; }
export interface BaziChart {
  year: BaziPillar;
  month: BaziPillar;
  day: BaziPillar;
  hour: BaziPillar;
  dayGanzhi: DayGanzhi;
  effectiveDayDate: string;
  monthJie: JieBoundary;
  convention: { dayBoundary: "midnight" | "zi-hour"; solarTerms: "caller-supplied-verified-local-instants" };
  ruleVersion: "bazi-four-pillars-explicit-jie-v1";
}

function parseDate(date: string): {year:number;month:number;day:number} {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) throw new Error("日期必须为 YYYY-MM-DD");
  const year=Number(m[1]), month=Number(m[2]), day=Number(m[3]);
  // Reuse the day engine's strict Gregorian validation.
  calculateDayGanzhi(date);
  return {year,month,day};
}
function parseTime(time: string): {hour:number;minute:number} {
  const m=/^(\d{2}):(\d{2})$/.exec(time);
  if(!m) throw new Error("时间必须为 HH:mm");
  const hour=Number(m[1]), minute=Number(m[2]);
  if(hour>23||minute>59) throw new Error("时间超出有效范围");
  return {hour,minute};
}
function validLocalDateTime(value:string): boolean {
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false;
  const [date,time]=value.split("T");
  try { parseDate(date); parseTime(time); return true; } catch { return false; }
}
function pillar(stemIndex:number,branchIndex:number):BaziPillar {
  const stem=HEAVENLY_STEMS[((stemIndex%10)+10)%10] as Stem;
  const branch=EARTHLY_BRANCHES[((branchIndex%12)+12)%12] as Branch;
  return {stem,branch,ganzhi:stem+branch};
}
function addCivilDay(date:string):string {
  const {year,month,day}=parseDate(date);
  const leap=year%4===0&&(year%100!==0||year%400===0);
  const days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  if(day<days[month-1]) return date.slice(0,8)+String(day+1).padStart(2,"0");
  if(month<12) return String(year).padStart(4,"0")+"-"+String(month+1).padStart(2,"0")+"-01";
  return String(year+1).padStart(4,"0")+"-01-01";
}

/**
 * Four-pillar core. Solar-term instants are intentionally injected by the caller:
 * this module does not pretend Gregorian dates or rough calendar tables are exact
 * astronomical Jie boundaries. All date/time values are local wall time.
 */
export function calculateBaziFourPillars(input:BaziInput):BaziChart {
  if (!input || typeof input !== "object") throw new Error("八字输入必须是有效对象");
  const {year:effectivePillarYear}=parseDate(input.date);
  const {hour,minute}=parseTime(input.time);
  const boundary=input.dayBoundary??"midnight";
  if(boundary!=="midnight"&&boundary!=="zi-hour") throw new Error("日界规则只能是 midnight 或 zi-hour");
  if(!validLocalDateTime(input.lichunAt)) throw new Error("立春时间必须为有效的 YYYY-MM-DDTHH:mm");
  const solarTermComparisonAt=input.solarTermComparisonAt??(input.date+"T"+input.time);
  if(!validLocalDateTime(solarTermComparisonAt)) throw new Error("节气比较用民用出生时刻格式无效");
  const calendarYear=Number(solarTermComparisonAt.slice(0,4));
  if(input.lichunAt.slice(0,4)!==String(calendarYear)) throw new Error("立春时间必须对应出生民用年份；请提供该出生年份的立春交节时刻");
  if(!Array.isArray(input.jieBoundaries)) throw new Error("节气交节边界必须是数组");
  if(input.jieBoundaries.length===0) throw new Error("必须提供覆盖出生时刻的节（Jie）交节时间");
  for(const jie of input.jieBoundaries) {
    if(!jie || typeof jie!=="object" || !validLocalDateTime(jie.at)) throw new Error("节气交节时间格式无效");
    if(!EARTHLY_BRANCHES.includes(jie.monthBranch)) throw new Error("节月地支无效");
  }
  const birthAt=solarTermComparisonAt;
  const ordered=[...input.jieBoundaries].sort((a,b)=>a.at.localeCompare(b.at));
  for(let i=1;i<ordered.length;i++) {
    if(ordered[i-1].at===ordered[i].at) throw new Error("节气交节时间不能重复");
    const previous=EARTHLY_BRANCHES.indexOf(ordered[i-1].monthBranch);
    const expected=(previous+1)%12;
    if(EARTHLY_BRANCHES[expected]!==ordered[i].monthBranch) throw new Error("节月地支顺序不连续：相邻节应按寅卯辰巳午未申酉戌亥子丑推进");
  }
  const monthJie=[...ordered].reverse().find(j=>j.at<=birthAt);
  if(!monthJie) throw new Error("所提供的节气边界未覆盖出生时刻；需补充出生时刻之前最近一次交节");
  const yearNumber=calendarYear-(birthAt<input.lichunAt?1:0);
  const yearCycle=((yearNumber-4)%60+60)%60;
  const yearPillar=pillar(yearCycle%10,yearCycle%12);
  const monthBranchIndex=EARTHLY_BRANCHES.indexOf(monthJie.monthBranch);
  const monthOrdinal=(monthBranchIndex-2+12)%12;
  // 五虎遁: 甲己丙寅, 乙庚戊寅, 丙辛庚寅, 丁壬壬寅, 戊癸甲寅.
  const tigerStem=(yearCycle%10%5)*2+2;
  const monthPillar=pillar(tigerStem+monthOrdinal,monthBranchIndex);
  let effectiveDayDate=input.date;
  if(boundary==="zi-hour"&&hour===23) effectiveDayDate=addCivilDay(effectiveDayDate);
  const dayGanzhi=calculateDayGanzhi(effectiveDayDate);
  const dayCycle=dayGanzhi.cycleIndex;
  // 子时 23:00-00:59, 丑时 01:00-02:59, ... 亥时 21:00-22:59.
  const hourBranchIndex=Math.floor(((hour+1)%24)/2);
  // 五鼠遁: 甲己日起甲子, 乙庚日起丙子, 丙辛日起戊子, 丁壬日起庚子, 戊癸日起壬子.
  const hourStem=(dayCycle%10%5)*2+hourBranchIndex;
  return {
    year:yearPillar, month:monthPillar, day:pillar(dayCycle%10,dayCycle%12),
    hour:pillar(hourStem,hourBranchIndex), dayGanzhi, effectiveDayDate, monthJie,
    convention:{dayBoundary:boundary,solarTerms:"caller-supplied-verified-local-instants"},
    ruleVersion:"bazi-four-pillars-explicit-jie-v1"
  };
}
