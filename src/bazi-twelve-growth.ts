import { BRANCHES, STEMS, STEM_POLARITY, type Branch, type Stem } from "./five-elements";

export type TwelveGrowthStage = "长生" | "沐浴" | "冠带" | "临官" | "帝旺" | "衰" | "病" | "死" | "墓" | "绝" | "胎" | "养";
const STAGES: readonly TwelveGrowthStage[] = ["长生","沐浴","冠带","临官","帝旺","衰","病","死","墓","绝","胎","养"];
const LONG_LIFE_START: Readonly<Record<Stem, Branch>> = {
  甲:"亥", 乙:"午", 丙:"寅", 丁:"酉", 戊:"寅",
  己:"酉", 庚:"巳", 辛:"子", 壬:"申", 癸:"卯"
};

/** Twelve growth stages using the common yang-forward / yin-reverse convention. */
export function twelveGrowthStage(stem: Stem, branch: Branch): TwelveGrowthStage {
  if (!(STEMS as readonly string[]).includes(stem)) throw new Error("天干无效");
  if (!(BRANCHES as readonly string[]).includes(branch)) throw new Error("地支无效");
  const start = BRANCHES.indexOf(LONG_LIFE_START[stem]);
  const target = BRANCHES.indexOf(branch);
  const distance = STEM_POLARITY[stem] === "阳"
    ? (target - start + 12) % 12
    : (start - target + 12) % 12;
  return STAGES[distance];
}
export const BAZI_TWELVE_GROWTH_RULE_VERSION = "bazi-twelve-growth-yang-forward-yin-reverse-v1";
