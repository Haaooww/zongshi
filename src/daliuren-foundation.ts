import { BRANCHES, STEMS, BRANCH_ELEMENT, controls, type Branch, type Stem } from "./five-elements";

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

export type FourLessonName = "一课" | "二课" | "三课" | "四课";
export interface DaLiuRenLesson {
  name: FourLessonName;
  lower: Branch;
  upper: Branch;
  relation: "上克下" | "下贼上" | "无直接克贼";
}
export interface DaLiuRenFourLessonsReport {
  dayStem: Stem;
  dayBranch: Branch;
  dayStemPalace: Branch;
  lessons: DaLiuRenLesson[];
  keCandidates: DaLiuRenLesson[];
  zeiCandidates: DaLiuRenLesson[];
  status: "NO_KE_ZEI" | "KE_CANDIDATES" | "ZEI_CANDIDATES" | "MIXED_CONFLICT";
  ruleVersion: "daliuren-four-lessons-foundation-v1";
  warnings: string[];
}
const STEM_PALACE: Readonly<Record<Stem, Branch>> = {
  甲:"寅", 乙:"辰", 丙:"巳", 丁:"未", 戊:"巳",
  己:"未", 庚:"申", 辛:"戌", 壬:"亥", 癸:"丑"
};

/** Builds four lessons from an already verified heaven/earth plate. */
export function buildDaLiuRenFourLessons(
  positions: readonly DaLiuRenPlatePosition[], dayStem: Stem, dayBranch: Branch
): DaLiuRenFourLessonsReport {
  if (!(STEMS as readonly string[]).includes(dayStem)) throw new Error("日干无效");
  if (!(BRANCHES as readonly string[]).includes(dayBranch)) throw new Error("日支无效");
  if (positions.length !== 12) throw new Error("天地盘必须完整包含十二个地盘位置");
  const byEarth = new Map<Branch, Branch>();
  for (const position of positions) {
    if (!(BRANCHES as readonly string[]).includes(position.earthBranch) ||
        !(BRANCHES as readonly string[]).includes(position.heavenBranch)) throw new Error("天地盘地支无效");
    if (byEarth.has(position.earthBranch)) throw new Error("天地盘地盘地支不可重复");
    byEarth.set(position.earthBranch, position.heavenBranch);
  }
  if (byEarth.size !== 12) throw new Error("天地盘地支必须齐全");
  const above = (lower: Branch) => {
    const value = byEarth.get(lower);
    if (!value) throw new Error("天地盘缺少地支：" + lower);
    return value;
  };
  const dayStemPalace = STEM_PALACE[dayStem];
  const firstLower = dayStemPalace;
  const firstUpper = above(firstLower);
  const thirdLower = dayBranch;
  const thirdUpper = above(thirdLower);
  const raw: Array<{ name: FourLessonName; lower: Branch; upper: Branch }> = [
    { name:"一课", lower:firstLower, upper:firstUpper },
    { name:"二课", lower:firstUpper, upper:above(firstUpper) },
    { name:"三课", lower:thirdLower, upper:thirdUpper },
    { name:"四课", lower:thirdUpper, upper:above(thirdUpper) }
  ];
  const lessons = raw.map(item => ({
    ...item,
    relation: controls(BRANCH_ELEMENT[item.upper], BRANCH_ELEMENT[item.lower]) ? "上克下" as const
      : controls(BRANCH_ELEMENT[item.lower], BRANCH_ELEMENT[item.upper]) ? "下贼上" as const
      : "无直接克贼" as const
  }));
  const keCandidates = lessons.filter(item => item.relation === "上克下");
  const zeiCandidates = lessons.filter(item => item.relation === "下贼上");
  const status = keCandidates.length && zeiCandidates.length ? "MIXED_CONFLICT" as const
    : keCandidates.length ? "KE_CANDIDATES" as const
    : zeiCandidates.length ? "ZEI_CANDIDATES" as const : "NO_KE_ZEI" as const;
  return {
    dayStem, dayBranch, dayStemPalace, lessons, keCandidates, zeiCandidates, status,
    ruleVersion: "daliuren-four-lessons-foundation-v1",
    warnings: [
      "本层按甲寅乙辰丙巳丁未戊巳己未庚申辛戌壬亥癸丑寄宫表起课；寄宫流派差异须另设规则配置。",
      "本层只列四课上克下/下贼上的候选，不执行比用、涉害、遥克、昴星、别责、八专等取传优先级。",
      "四课候选不能直接当作三传；未完成取传规则前不生成初传、中传、末传。"
    ]
  };
}

export type DaLiuRenMonthGeneralTerm =
  | "雨水" | "春分" | "谷雨" | "小满" | "夏至" | "大暑"
  | "处暑" | "秋分" | "霜降" | "小雪" | "冬至" | "大寒";
const MONTH_GENERAL_BY_TERM: Readonly<Record<DaLiuRenMonthGeneralTerm, Branch>> = {
  雨水:"亥", 春分:"戌", 谷雨:"酉", 小满:"申", 夏至:"未", 大暑:"午",
  处暑:"巳", 秋分:"辰", 霜降:"卯", 小雪:"寅", 冬至:"丑", 大寒:"子"
};
/** Resolves the traditional 月将 associated with an explicitly identified 中气 boundary. */
export function resolveDaLiuRenMonthGeneral(term: DaLiuRenMonthGeneralTerm): {
  solarTerm: DaLiuRenMonthGeneralTerm;
  monthGeneral: Branch;
  ruleVersion: "daliuren-month-general-zhongqi-v1";
} {
  if (!Object.prototype.hasOwnProperty.call(MONTH_GENERAL_BY_TERM, term)) throw new Error("中气名称无效");
  return { solarTerm: term, monthGeneral: MONTH_GENERAL_BY_TERM[term], ruleVersion: "daliuren-month-general-zhongqi-v1" };
}

export interface DaLiuRenTransmission {
  stage: "初传" | "中传" | "末传";
  branch: Branch;
  source: "人工选定初传" | "天盘传递";
}
export interface DaLiuRenThreeTransmissionsReport {
  initialBranch: Branch;
  transmissions: [DaLiuRenTransmission, DaLiuRenTransmission, DaLiuRenTransmission];
  ruleVersion: "daliuren-three-transmissions-explicit-chain-v1";
  trace: string[];
  warnings: string[];
}
/**
 * Builds the three-stage branch chain only after an initial branch has been
 * explicitly selected from a verified 取传 method. This does NOT decide 贼克、
 * 比用、涉害、遥克、昴星、别责 or 八专 priority.
 */
export function buildDaLiuRenThreeTransmissions(
  positions: readonly DaLiuRenPlatePosition[], initialBranch: Branch
): DaLiuRenThreeTransmissionsReport {
  if (!(BRANCHES as readonly string[]).includes(initialBranch)) throw new Error("初传地支无效");
  if (positions.length !== 12) throw new Error("天地盘必须完整包含十二个地盘位置");
  const byEarth = new Map<Branch, Branch>();
  for (const position of positions) {
    if (!(BRANCHES as readonly string[]).includes(position.earthBranch) ||
        !(BRANCHES as readonly string[]).includes(position.heavenBranch)) throw new Error("天地盘地支无效");
    if (byEarth.has(position.earthBranch)) throw new Error("天地盘地盘地支不可重复");
    byEarth.set(position.earthBranch, position.heavenBranch);
  }
  if (byEarth.size !== 12) throw new Error("天地盘地支必须齐全");
  const transmit = (branch: Branch): Branch => {
    const next = byEarth.get(branch);
    if (!next) throw new Error("天地盘缺少地支：" + branch);
    return next;
  };
  const middle = transmit(initialBranch);
  const ending = transmit(middle);
  return {
    initialBranch,
    transmissions: [
      { stage:"初传", branch:initialBranch, source:"人工选定初传" },
      { stage:"中传", branch:middle, source:"天盘传递" },
      { stage:"末传", branch:ending, source:"天盘传递" }
    ],
    ruleVersion:"daliuren-three-transmissions-explicit-chain-v1",
    trace:[
      `初传由操作者按已核验取传法选定：${initialBranch}。`,
      `以天盘映射地盘${initialBranch}，得中传${middle}。`,
      `再以天盘映射地盘${middle}，得末传${ending}。`
    ],
    warnings:[
      "本函数只计算给定初传后的天地盘传递链，不代表已完成大六壬自动取三传。",
      "初传必须由已核验的贼克、比用、涉害、遥克、昴星、别责、八专等规则决定；本模块不会自行选择。",
      "涉害深浅、四课重复、伏吟反吟及特殊课式须由完整流派规则另行处理。"
    ]
  };
}


export interface DaLiuRenInitialTransmissionDecision {
  status:"AUTO_REVIEW_REQUIRED"|"MULTIPLE_CANDIDATES_REQUIRE_SPECIAL_METHOD"|"MIXED_CONFLICT_REQUIRES_REVIEW"|"NO_KE_ZEI";
  method:"重审"|"元首"|null;
  initialBranch:Branch|null;
  candidateLessons:FourLessonName[];
  ruleVersion:"daliuren-single-ke-zei-initial-transmission-v1";
  warnings:string[];
}
/**
 * Resolves only the unambiguous single 贼克 cases:
 * one 下贼上 -> 重审; one 上克下 -> 元首.
 * Multiple candidates, mixed 克贼, and no 克贼 are explicitly deferred to
 * 比用/涉害/遥克/昴星/别责/八专 or manual school-specific resolution.
 */
export function resolveDaLiuRenInitialTransmission(
 report:DaLiuRenFourLessonsReport
):DaLiuRenInitialTransmissionDecision {
 if(report.zeiCandidates.length===1&&report.keCandidates.length===0) {
  return {
   status:"AUTO_REVIEW_REQUIRED",method:"重审",initialBranch:report.zeiCandidates[0].lower,
   candidateLessons:[report.zeiCandidates[0].name],
   ruleVersion:"daliuren-single-ke-zei-initial-transmission-v1",
   warnings:["仅处理唯一一处下贼上；初传结果仍须结合昼夜、旬遁、课体及流派盘例复核。"]
  };
 }
 if(report.keCandidates.length===1&&report.zeiCandidates.length===0) {
  return {
   status:"AUTO_REVIEW_REQUIRED",method:"元首",initialBranch:report.keCandidates[0].upper,
   candidateLessons:[report.keCandidates[0].name],
   ruleVersion:"daliuren-single-ke-zei-initial-transmission-v1",
   warnings:["仅处理唯一一处上克下；初传结果仍须结合昼夜、旬遁、课体及流派盘例复核。"]
  };
 }
 if(report.keCandidates.length&&report.zeiCandidates.length) {
  return {
   status:"MIXED_CONFLICT_REQUIRES_REVIEW",method:null,initialBranch:null,
   candidateLessons:[...report.zeiCandidates,...report.keCandidates].map(item=>item.name),
   ruleVersion:"daliuren-single-ke-zei-initial-transmission-v1",
   warnings:["四课同时出现克与贼候选；本函数不擅自决定优先级，需按指定流派处理。"]
  };
 }
 if(report.keCandidates.length>1||report.zeiCandidates.length>1) {
  return {
   status:"MULTIPLE_CANDIDATES_REQUIRE_SPECIAL_METHOD",method:null,initialBranch:null,
   candidateLessons:[...report.zeiCandidates,...report.keCandidates].map(item=>item.name),
   ruleVersion:"daliuren-single-ke-zei-initial-transmission-v1",
   warnings:["多处克贼需进入比用、涉害等后续取传法；当前没有足够规则依据自动选择。"]
  };
 }
 return {
  status:"NO_KE_ZEI",method:null,initialBranch:null,candidateLessons:[],
  ruleVersion:"daliuren-single-ke-zei-initial-transmission-v1",
  warnings:["四课未发现直接克贼；需继续判断遥克、昴星、别责、八专等法。"]
 };
}


export interface DaLiuRenVerifiedZhongqiInstant {
  term: DaLiuRenMonthGeneralTerm;
  timestampMs: number;
  /** Human-readable authoritative almanac / ephemeris source identifier. */
  source: string;
}
export interface DaLiuRenDateMonthGeneralResolution {
  occupancyTimeMs: number;
  effectiveZhongqi: DaLiuRenVerifiedZhongqiInstant;
  nextZhongqi?: DaLiuRenVerifiedZhongqiInstant;
  monthGeneral: Branch;
  ruleVersion: "daliuren-month-general-by-verified-zhongqi-v1";
  trace: string[];
  warnings: string[];
}
/**
 * Resolves 月将 from a verified 中气 instant table. The app supplies the
 * ephemeris data; this function never fabricates solar-term timestamps.
 * The latest 中气 at or before the occupation instant governs the 月将.
 */
export function resolveDaLiuRenMonthGeneralAt(
  occupancyTimeMs: number,
  verifiedZhongqi: readonly DaLiuRenVerifiedZhongqiInstant[]
): DaLiuRenDateMonthGeneralResolution {
  if (!Number.isFinite(occupancyTimeMs)) throw new Error("占测时间必须是有效时间戳");
  if (verifiedZhongqi.length < 2) throw new Error("至少需要两条相邻的已核验中气时刻，才能确认交接区间");
  const sorted = [...verifiedZhongqi].sort((a, b) => a.timestampMs - b.timestampMs);
  for (let i = 0; i < sorted.length; i++) {
    const item = sorted[i];
    if (!Number.isFinite(item.timestampMs)) throw new Error("中气时间戳无效");
    if (!item.source.trim()) throw new Error("每条中气记录必须注明历表来源");
    if (!Object.prototype.hasOwnProperty.call(MONTH_GENERAL_BY_TERM, item.term)) throw new Error("中气名称无效");
    if (i > 0 && sorted[i - 1].timestampMs === item.timestampMs) throw new Error("中气时间戳重复，无法判断交接顺序");
  }
  let effectiveIndex = -1;
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].timestampMs <= occupancyTimeMs) effectiveIndex = i;
    else break;
  }
  if (effectiveIndex < 0) throw new Error("提供的中气数据未覆盖占测时间之前的最近一次交节，请补充更早的历表记录");
  const effectiveZhongqi = sorted[effectiveIndex];
  const nextZhongqi = sorted[effectiveIndex + 1];
  const monthGeneral = MONTH_GENERAL_BY_TERM[effectiveZhongqi.term];
  return {
    occupancyTimeMs,
    effectiveZhongqi,
    ...(nextZhongqi ? { nextZhongqi } : {}),
    monthGeneral,
    ruleVersion: "daliuren-month-general-by-verified-zhongqi-v1",
    trace: [
      "占测时刻按传入的绝对时间戳比较，不使用设备当前时区猜测交节先后。",
      `最近一次已发生中气为${effectiveZhongqi.term}，历表来源：${effectiveZhongqi.source}。`,
      `按中气配月将规则，当前月将为${monthGeneral}。`,
      ...(nextZhongqi ? [`下一中气为${nextZhongqi.term}，来源：${nextZhongqi.source}。`] : [])
    ],
    warnings: [
      "本函数只负责按已核验中气时刻查表；历表数据的精度、时区标注与来源真实性由数据提供方负责。",
      "占测时刻恰逢中气交接前后时，应保留时间精度并核对原始历表，不得把日期级数据当成分钟级数据。",
      "月将配中气规则存在门派口径差异；当前采用雨水亥、春分戌、谷雨酉、小满申、夏至未、大暑午、处暑巳、秋分辰、霜降卯、小雪寅、冬至丑、大寒子的配置。"
    ]
  };
}
