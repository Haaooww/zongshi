import { BRANCHES, type Branch } from "./five-elements";
import type { LiuYaoChart } from "./liuyao";

export type AdvanceRetreatKind = "进神" | "退神";
export type AdvanceRetreatProfile = "zengshan-bu-yi-7-pair-v1" | "zengshan-bu-yi-8-pair-v1";

export interface AdvanceRetreatEntry {
  position: number;
  originalBranch: Branch;
  changedBranch: Branch;
  kind: AdvanceRetreatKind;
}
export interface AdvanceRetreatReport {
  profile: AdvanceRetreatProfile;
  ruleVersion: "liuyao-advance-retreat-v1";
  movingLineCount: number;
  entries: AdvanceRetreatEntry[];
  notes: string[];
}

// The seven-pair table is the default transcription profile. Some modern
// compilations add 戌→丑 / 丑→戌; that variant is opt-in and never mixed in.
const SEVEN_PAIR: Readonly<Record<string, AdvanceRetreatKind>> = {
  "亥子":"进神", "寅卯":"进神", "巳午":"进神", "申酉":"进神",
  "丑辰":"进神", "辰未":"进神", "未戌":"进神",
  "子亥":"退神", "卯寅":"退神", "午巳":"退神", "酉申":"退神",
  "辰丑":"退神", "未辰":"退神", "戌未":"退神"
};
const EIGHT_PAIR: Readonly<Record<string, AdvanceRetreatKind>> = {
  ...SEVEN_PAIR, "戌丑":"进神", "丑戌":"退神"
};

/** Identifies only explicit moving-line branch transformations; never infers auspiciousness. */
export function analyzeAdvanceRetreat(
  chart: Pick<LiuYaoChart, "lines">,
  profile: AdvanceRetreatProfile = "zengshan-bu-yi-7-pair-v1"
): AdvanceRetreatReport {
  if (profile !== "zengshan-bu-yi-7-pair-v1" && profile !== "zengshan-bu-yi-8-pair-v1") {
    throw new Error("进退神规则版本无效");
  }
  const positions = new Set<number>();
  for (const line of chart.lines) {
    if (!Number.isInteger(line.position) || line.position < 1 || line.position > 6) {
      throw new Error("爻位必须是 1 至 6");
    }
    if (positions.has(line.position)) throw new Error("爻位不可重复：" + line.position);
    positions.add(line.position);
    if (!(BRANCHES as readonly string[]).includes(line.branch)) throw new Error("原爻地支无效");
    if (line.changing) {
      if (!line.changedBranch) throw new Error("动爻缺少变出地支");
      if (!(BRANCHES as readonly string[]).includes(line.changedBranch)) throw new Error("变爻地支无效");
    }
  }
  if (positions.size !== 6) throw new Error("六爻资料必须包含完整六个爻位");
  const table = profile === "zengshan-bu-yi-7-pair-v1" ? SEVEN_PAIR : EIGHT_PAIR;
  const entries = chart.lines.filter(line => line.changing).flatMap(line => {
    const changedBranch = line.changedBranch as Branch;
    const kind = table[line.branch + changedBranch];
    return kind ? [{ position: line.position, originalBranch: line.branch as Branch, changedBranch, kind }] : [];
  });
  return {
    profile,
    ruleVersion: "liuyao-advance-retreat-v1",
    movingLineCount: chart.lines.filter(line => line.changing).length,
    entries,
    notes: [
      "仅按指定版本的动爻原支→变支表识别进神、退神；静爻不参与。",
      "未列入表中的动变组合不标记为进神或退神。",
      "进退神标签不是吉凶结论；仍须结合用神、月日旺衰、空破冲合及所问事项判断。",
      profile === "zengshan-bu-yi-7-pair-v1"
        ? "当前采用七组底本配置；戌化丑、丑化戌不纳入此版本。"
        : "当前采用八组扩展配置；额外纳入戌化丑进神、丑化戌退神，须留意底本差异。"
    ]
  };
}
