import { BRANCHES, type Branch } from "./five-elements";

export interface LiuYaoGuaShenOverride {
  position: number;
  branch: Branch;
  methodLabel: string;
  source: "人工确认" | "流派规则";
}
export interface LiuYaoGuaShenReport {
  version: "liuyao-gua-shen-explicit-profile-v1";
  status: "已确认" | "待指定";
  position?: number;
  branch?: Branch;
  methodLabel?: string;
  source?: "人工确认" | "流派规则";
  explanation: string[];
}

/**
 * Gua-shen rules vary by lineage and formula. This resolver intentionally
 * requires an explicit, named profile or confirmed manual override; it never
 * invents a branch/line from an undocumented default.
 */
export function resolveLiuYaoGuaShen(override?: LiuYaoGuaShenOverride): LiuYaoGuaShenReport {
  if (!override) {
    return {
      version: "liuyao-gua-shen-explicit-profile-v1",
      status: "待指定",
      explanation: [
        "尚未选择卦身算法或输入人工确认结果。",
        "不同六爻流派与传承的卦身起法存在差异；宗师不会在未选规则时擅自生成卦身。",
        "请按所采用的古籍/门派规则确认卦身爻位、地支及规则名称后录入。"
      ]
    };
  }
  if (!Number.isInteger(override.position) || override.position < 1 || override.position > 6) {
    throw new Error("卦身爻位必须为 1 至 6");
  }
  if (!(BRANCHES as readonly string[]).includes(override.branch)) {
    throw new Error("卦身地支无效");
  }
  if (!override.methodLabel.trim()) throw new Error("必须填写卦身规则名称或依据");
  return {
    version: "liuyao-gua-shen-explicit-profile-v1",
    status: "已确认",
    position: override.position,
    branch: override.branch,
    methodLabel: override.methodLabel.trim(),
    source: override.source,
    explanation: [
      "卦身资料由" + override.source + "确认，规则依据：" + override.methodLabel.trim() + "。",
      "此处保存明确输入，不代表系统已验证该流派公式；应以对应规则盘例复核。"
    ]
  };
}
