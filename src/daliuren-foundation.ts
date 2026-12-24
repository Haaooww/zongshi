import { BRANCHES, STEMS, type Branch, type Stem } from "./five-elements";

export type GeneralName = "贵人" | "螣蛇" | "朱雀" | "六合" | "勾陈" | "青龙" | "天空" | "白虎" | "太常" | "玄武" | "太阴" | "天后";
export type GeneralDirection = "顺布" | "逆布";
export interface DaLiuRenInput {
  /** Month general is supplied from a verified solar-term/month-general table. */
  monthGeneral: Branch;
  /** Occupation time branch. */
  hourBranch: Branch;
  /** Nobleman branch is supplied explicitly after day/night and school resolution. */
  noblemanBranch: Branch;
  generalDirection: GeneralDirection;
  dayStem?: Stem;
}
export interface DaLiuRenPlatePosition {
  earthBranch: Branch;
  heavenBranch: Branch;
  general?: GeneralName;
}
export interface DaLiuRenFoundationReport {
  engineId: "zongshi-daliuren-foundation";
  engineVersion: "0.1.0";
  ruleVersion: "daliuren-month-general-plate-v1";
  input: DaLiuRenInput;
  positions: DaLiuRenPlatePosition[];
  monthGeneralPosition: number;
  noblemanPosition: number;
  trace: string[];
  warnings: string[];
  unsupported: string[];
}
const GENERALS: readonly GeneralName[] = ["贵人","螣蛇","朱雀","六合","勾陈","青龙","天空","白虎","太常","玄武","太阴","天后"];
function indexOfBranch(branch: string): number {
  const index = (BRANCHES as readonly string[]).indexOf(branch);
  if (index < 0) throw new Error("地支必须是子丑寅卯辰巳午未申酉戌亥之一");
  return index;
}

/**
 * Builds the twelve-branch heaven plate by placing the supplied 月将 over the
 * supplied 占时, then lays the twelve generals from an explicitly resolved
 * 贵人 branch and direction. This is a plate foundation only: it does not
 * calculate 月将, 贵人昼夜, 四课 or 三传.
 */
export function buildDaLiuRenFoundation(input: DaLiuRenInput): DaLiuRenFoundationReport {
  const monthIndex = indexOfBranch(input.monthGeneral);
  const hourIndex = indexOfBranch(input.hourBranch);
  const nobleIndex = indexOfBranch(input.noblemanBranch);
  if (input.generalDirection !== "顺布" && input.generalDirection !== "逆布") throw new Error("天将布法必须明确为顺布或逆布");
  if (input.dayStem !== undefined && !(STEMS as readonly string[]).includes(input.dayStem)) throw new Error("日干无效");
  // Earth plate is fixed 子至亥. Heaven plate rotates so 月将加占时.
  const rotation = (monthIndex - hourIndex + 12) % 12;
  const generalStep = input.generalDirection === "顺布" ? 1 : -1;
  const positions = BRANCHES.map((earthBranch, earthIndex) => {
    const heavenBranch = BRANCHES[(earthIndex + rotation) % 12];
    const distance = (earthIndex - nobleIndex + 12) % 12;
    const generalIndex = ((distance * generalStep) % 12 + 12) % 12;
    return { earthBranch, heavenBranch, general: GENERALS[generalIndex] };
  });
  return {
    engineId: "zongshi-daliuren-foundation",
    engineVersion: "0.1.0",
    ruleVersion: "daliuren-month-general-plate-v1",
    input,
    positions,
    monthGeneralPosition: hourIndex,
    noblemanPosition: nobleIndex,
    trace: [
      `月将「${input.monthGeneral}」加占时「${input.hourBranch}」，天地盘相对旋转 ${rotation} 位。`,
      `贵人落地盘「${input.noblemanBranch}」，十二天将按「${input.generalDirection}」布列。`,
      "地盘固定子丑寅卯辰巳午未申酉戌亥；天盘按月将加时建立。"
    ],
    warnings: [
      "月将与贵人落支必须由外部经核验的历法、昼夜和流派规则提供；本模块不会自行猜测。",
      "天地盘旋转方向与天将布列口径必须以对应流派黄金盘例复核。"
    ],
    unsupported: [
      "四课取法与寄宫细节",
      "贼克、比用、涉害、遥克、昴星、别责、八专等三传取法及优先级",
      "昼夜贵人、月将交接时刻、旬遁、旬空、驿马与课体",
      "完整断课、类神与应期"
    ]
  };
}
export const DALIUREN_FOUNDATION_RULE_VERSION = "daliuren-month-general-plate-v1";

export type DayNight = "昼占" | "夜占";
export interface NoblemanResolution {
  dayStem: Stem;
  dayNight: DayNight;
  branch: Branch;
  ruleVersion: "daliuren-nobleman-day-night-v1";
}
/** Common 甲戊庚牛羊、乙己鼠猴乡、丙丁猪鸡位、壬癸蛇兔藏、六辛逢马虎 mapping. */
const NOBLEMAN: Readonly<Record<Stem, readonly [Branch, Branch]>> = {
  甲:["丑","未"], 乙:["子","申"], 丙:["亥","酉"], 丁:["亥","酉"], 戊:["丑","未"],
  己:["子","申"], 庚:["丑","未"], 辛:["午","寅"], 壬:["巳","卯"], 癸:["巳","卯"]
};
export function resolveDaLiuRenNobleman(dayStem: Stem, dayNight: DayNight): NoblemanResolution {
  if (!(STEMS as readonly string[]).includes(dayStem)) throw new Error("日干无效");
  if (dayNight !== "昼占" && dayNight !== "夜占") throw new Error("昼夜占必须明确");
  const pair = NOBLEMAN[dayStem];
  return { dayStem, dayNight, branch: pair[dayNight === "昼占" ? 0 : 1], ruleVersion: "daliuren-nobleman-day-night-v1" };
}
