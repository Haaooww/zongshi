import { BRANCHES, STEMS, STEM_POLARITY, type Branch, type Stem } from "./five-elements";

export type LuckCycleSex = "男" | "女";
export type LuckCycleDirection = "顺行" | "逆行";
export interface BaZiLuckCycleInput {
  monthPillar: { stem: Stem; branch: Branch };
  yearStem: Stem;
  sex: LuckCycleSex;
  /** Derived from the selected school and exact solar-term distance by the caller. */
  startAgeYears: number;
  /** Optional precise starting instant; caller must supply timezone-aware ISO text. */
  startAt?: string;
  count?: number;
}
export interface BaZiLuckCycle {
  index: number;
  stem: Stem;
  branch: Branch;
  startAgeYears: number;
  endAgeYears: number;
  startAt?: string;
  endAt?: string;
}
export interface BaZiLuckCycleReport {
  direction: LuckCycleDirection;
  cycles: BaZiLuckCycle[];
  ruleVersion: "bazi-luck-cycle-directional-sequence-v1";
  warnings: string[];
}
export function determineLuckCycleDirection(yearStem: Stem, sex: LuckCycleSex): LuckCycleDirection {
  if (!(STEMS as readonly string[]).includes(yearStem)) throw new Error("年干无效");
  if (sex !== "男" && sex !== "女") throw new Error("性别参数必须明确为男或女");
  const yang = STEM_POLARITY[yearStem] === "阳";
  return (yang && sex === "男") || (!yang && sex === "女") ? "顺行" : "逆行";
}
/** Generates the ten-year pillar sequence; start age/time must be calculated externally. */
export function calculateBaZiLuckCycles(input: BaZiLuckCycleInput): BaZiLuckCycleReport {
  if (!(STEMS as readonly string[]).includes(input.monthPillar.stem) ||
      !(BRANCHES as readonly string[]).includes(input.monthPillar.branch)) throw new Error("月柱无效");
  if (!Number.isFinite(input.startAgeYears) || input.startAgeYears < 0 || input.startAgeYears > 120) throw new Error("起运年龄必须在 0 至 120 岁之间");
  const count = input.count ?? 8;
  if (!Number.isInteger(count) || count < 1 || count > 12) throw new Error("大运数量必须为 1 至 12");
  if (input.startAt !== undefined && Number.isNaN(Date.parse(input.startAt))) throw new Error("起运时刻必须是有效 ISO 日期时间");
  const direction = determineLuckCycleDirection(input.yearStem, input.sex);
  const step = direction === "顺行" ? 1 : -1;
  const stemIndex = STEMS.indexOf(input.monthPillar.stem);
  const branchIndex = BRANCHES.indexOf(input.monthPillar.branch);
  const addCalendarYears=(instant:string,years:number):string=>{
    const d=new Date(Date.parse(instant));
    const month=d.getUTCMonth(),day=d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCFullYear(d.getUTCFullYear()+years);
    d.setUTCMonth(month);
    const lastDay=new Date(Date.UTC(d.getUTCFullYear(),month+1,0)).getUTCDate();
    d.setUTCDate(Math.min(day,lastDay));
    return d.toISOString();
  };
  const cycles = Array.from({length:count}, (_,i) => {
    const offset = step * (i + 1);
    const cycleStartAt=input.startAt?addCalendarYears(input.startAt,i*10):undefined;
    const cycleEndAt=input.startAt?addCalendarYears(input.startAt,(i+1)*10):undefined;
    return {
      index:i+1,
      stem:STEMS[(stemIndex + offset + 10) % 10],
      branch:BRANCHES[(branchIndex + offset + 12) % 12],
      startAgeYears:input.startAgeYears + i*10,
      endAgeYears:input.startAgeYears + (i+1)*10,
      ...(cycleStartAt ? {startAt:cycleStartAt} : {}),
      ...(cycleEndAt ? {endAt:cycleEndAt} : {})
    };
  });
  return {
    direction, cycles,
    ruleVersion:"bazi-luck-cycle-directional-sequence-v1",
    warnings:[
      "顺逆按年干阴阳与男女规则计算；若采用其他流派，请建立独立规则版本。",
      "起运年龄与首步交运时刻必须由节气精确时刻、出生时刻、时区及流派换算规则提供；后续大运交界按公历十年周年递推。",
      "如输入含时区偏移，递推以该时刻换算后的 UTC 绝对时刻计算；本函数不管理 IANA 地区时区的历史夏令时切换。",
      "大运序列仅是干支推排，不等于大运吉凶或流年应事判断。"
    ]
  };
}
