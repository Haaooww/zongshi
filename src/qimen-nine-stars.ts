import type { QiMenPalaceNo } from "./qimen-eight-spirits";
import type { DunType } from "./qimen-earth-plate";

export type QiMenNineStar = "天蓬" | "天芮" | "天冲" | "天辅" | "天禽" | "天心" | "天柱" | "天任" | "天英";
export interface QiMenNineStarInput {
  dunType: DunType;
  chiefStar: QiMenNineStar;
  chiefPalace: QiMenPalaceNo;
  center寄Palace?: Exclude<QiMenPalaceNo, 5>;
  /** Explicitly supplies the center-star placement when a school handles 天禽 separately. */
  centerStarPalace?: QiMenPalaceNo;
}
export interface QiMenNineStarPosition {
  palace: QiMenPalaceNo;
  star: QiMenNineStar;
  sequence: number;
  isCenter寄入: boolean;
}
export interface QiMenNineStarReport {
  input: QiMenNineStarInput;
  positions: QiMenNineStarPosition[];
  ruleVersion: "qimen-nine-stars-explicit-chief-star-v1";
  trace: string[];
  warnings: string[];
}
const RING: readonly Exclude<QiMenPalaceNo, 5>[] = [1, 8, 3, 4, 9, 2, 7, 6];
const STARS: readonly QiMenNineStar[] = ["天蓬", "天芮", "天冲", "天辅", "天禽", "天心", "天柱", "天任", "天英"];

/** Places stars from an explicitly supplied chief star and palace; it does not derive 值符 or 时干. */
export function arrangeQiMenNineStars(input: QiMenNineStarInput): QiMenNineStarReport {
  if (input.dunType !== "阳遁" && input.dunType !== "阴遁") throw new Error("遁局类型无效");
  if (!STARS.includes(input.chiefStar)) throw new Error("值符九星无效");
  if (!Number.isInteger(input.chiefPalace) || input.chiefPalace < 1 || input.chiefPalace > 9) throw new Error("值符星宫位无效");
  let start = input.chiefPalace;
  if (start === 5) {
    if (!input.center寄Palace) throw new Error("值符星落中五宫时必须明确指定寄宫");
    start = input.center寄Palace;
  }
  const startIndex = RING.indexOf(start as Exclude<QiMenPalaceNo, 5>);
  const chiefIndex = STARS.indexOf(input.chiefStar);
  const direction = input.dunType === "阳遁" ? 1 : -1;
  const positions: QiMenNineStarPosition[] = STARS.map((_, offset) => {
    const star = STARS[(chiefIndex + offset) % STARS.length];
    const palace = RING[(startIndex + direction * offset + RING.length * 2) % RING.length];
    return { palace, star, sequence: offset + 1, isCenter寄入: false };
  });
  if (input.centerStarPalace !== undefined) {
    if (!Number.isInteger(input.centerStarPalace) || input.centerStarPalace < 1 || input.centerStarPalace > 9) throw new Error("天禽星寄宫输入无效");
    const center = positions.find(item => item.star === "天禽");
    if (center) { center.palace = input.centerStarPalace; center.isCenter寄入 = input.centerStarPalace === 5; }
  }
  return {
    input, positions, ruleVersion: "qimen-nine-stars-explicit-chief-star-v1",
    trace: [
      "以调用方提供的值符星及其落宫为布列起点。",
      "九星序列按天蓬、天芮、天冲、天辅、天禽、天心、天柱、天任、天英处理。",
      "阳遁顺布、阴遁逆布；天禽寄宫如有指定则覆盖其宫位。"
    ],
    warnings: [
      "本层不计算节气定局、旬首、时干、值符星及其落宫；这些必须由上游历法与定局规则提供。",
      "九星转盘/飞盘、天禽寄宫与中五处理存在流派差异，必须选择门派 profile 并以盘例校准。",
      "本层不计算天盘干、门迫、击刑、入墓、空亡或格局。"
    ]
  };
}

export const QIMEN_NINE_STAR_ARRANGEMENT_VERSION = "qimen-nine-stars-explicit-chief-star-v1";
