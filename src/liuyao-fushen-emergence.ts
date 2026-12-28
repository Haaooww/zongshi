import { BRANCHES, branchPairRelations, type Branch } from "./five-elements";
import type { LiuYaoChart } from "./liuyao";
import type { FuShenStrengthReport } from "./liuyao-fushen-strength";

export type FuShenEmergenceSignal =
  | "飞神生伏神" | "伏神得月令旺相" | "伏神逢日月冲飞"
  | "飞神发动" | "飞神克伏神" | "伏神休囚线索" | "资料不足";

export interface FuShenEmergenceEntry {
  position: number;
  hiddenBranch: Branch;
  flyingBranch: Branch;
  signals: FuShenEmergenceSignal[];
  status: "出伏条件待审" | "受压线索" | "未见明显信号";
  evidence: string[];
  warnings: string[];
}
export interface FuShenEmergenceReport {
  monthBranch: Branch;
  dayBranch: Branch;
  entries: FuShenEmergenceEntry[];
  ruleVersion: "liuyao-fushen-emergence-candidate-v1";
  limitations: string[];
}

/**
 * Audits commonly discussed 伏神出伏 clues without asserting a definitive
 * 出伏 result. It requires an independently calculated hidden/flying strength report.
 */
export function auditFuShenEmergenceCandidates(
  chart: Pick<LiuYaoChart, "lines" | "hiddenLines">,
  strength: FuShenStrengthReport,
  monthInput: string,
  dayInput: string
): FuShenEmergenceReport {
  if (!(BRANCHES as readonly string[]).includes(monthInput) || !(BRANCHES as readonly string[]).includes(dayInput)) {
    throw new Error("月建或日辰地支无效");
  }
  const monthBranch = monthInput as Branch;
  const dayBranch = dayInput as Branch;
  const visible = new Map(chart.lines.map(line => [line.position, line]));
  const strengthByPosition = new Map(strength.entries.map(entry => [entry.position, entry]));
  const entries = chart.hiddenLines.map(hidden => {
    const flying = visible.get(hidden.position);
    const measured = strengthByPosition.get(hidden.position);
    if (!flying || !measured) {
      return {
        position: hidden.position, hiddenBranch: hidden.branch as Branch,
        flyingBranch: (flying?.branch ?? hidden.branch) as Branch,
        signals: ["资料不足"] as FuShenEmergenceSignal[],
        status: "未见明显信号" as const,
        evidence: ["伏神、飞神或旺衰资料不完整。"],
        warnings: ["缺失资料不得推断为无伏神或伏神不能出。"]
      };
    }
    const signals: FuShenEmergenceSignal[] = [];
    const evidence: string[] = [];
    if (measured.relation === "生我") {
      signals.push("飞神生伏神");
      evidence.push("五行关系显示飞神生伏神。");
    }
    if (measured.hidden.seasonalStrength === "旺" || measured.hidden.seasonalStrength === "相") {
      signals.push("伏神得月令旺相");
      evidence.push("伏神月令季节强度为" + measured.hidden.seasonalStrength + "。");
    }
    if (branchPairRelations(flying.branch as Branch, monthBranch).includes("六冲") ||
        branchPairRelations(flying.branch as Branch, dayBranch).includes("六冲")) {
      signals.push("伏神逢日月冲飞");
      evidence.push("月建或日辰冲飞神，列为冲飞候选；不等于必然冲开。");
    }
    if (flying.changing) {
      signals.push("飞神发动");
      evidence.push("飞神为动爻，须进一步检查变爻生克、合绊与化退化进。");
    }
    if (measured.relation === "我克") {
      signals.push("飞神克伏神");
      evidence.push("五行关系显示飞神克伏神，列为受压线索。");
    }
    if (measured.hidden.seasonalStrength === "休" || measured.hidden.seasonalStrength === "囚" || measured.hidden.seasonalStrength === "死") {
      signals.push("伏神休囚线索");
      evidence.push("伏神季节强度偏弱，仍须结合日月生扶及旬空墓绝。");
    }
    const supportive = signals.some(signal => ["飞神生伏神", "伏神得月令旺相", "伏神逢日月冲飞", "飞神发动"].includes(signal));
    const status: FuShenEmergenceEntry["status"] = supportive ? "出伏条件待审" : signals.includes("飞神克伏神") || signals.includes("伏神休囚线索") ? "受压线索" : "未见明显信号";
    if (!evidence.length) evidence.push("当前输入未触发已编码的伏神出伏候选信号。");
    return {
      position: hidden.position, hiddenBranch: hidden.branch as Branch,
      flyingBranch: flying.branch as Branch, signals, status, evidence,
      warnings: ["多个条件必须综合审查；单一冲飞、飞神发动或旺相均不能单独证明伏神出伏。"]
    };
  });
  return {
    monthBranch, dayBranch, entries,
    ruleVersion: "liuyao-fushen-emergence-candidate-v1",
    limitations: [
      "本层是出伏线索审计，不是完整出伏判定；须结合事项用神、伏神来源、旬空、入墓、飞神变爻及日月制化。",
      "飞神生伏神、冲飞、飞神发动等规则存在流派差异；应以指定流派的已核验盘例校准。",
      "本模块不输出吉凶、应期或事件确定性结论。"
    ]
  };
}

export const LIUYAO_FUSHEN_EMERGENCE_VERSION = "liuyao-fushen-emergence-candidate-v1";
