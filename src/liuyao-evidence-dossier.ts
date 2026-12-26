import type { LiuYaoChart, NaJiaLine } from "./liuyao";
import type { LiuYaoStrengthReport } from "./liuyao-strength";
import type { UsefulGodReport } from "./liuyao-useful-god";
import type { LiuYaoEnvironmentReport } from "./liuyao-environment";
import type { LiuYaoInteractionAudit } from "./liuyao-interactions";
import type { LiuYaoDynamicsReport } from "./liuyao-dynamics";
import type { AdvanceRetreatReport } from "./liuyao-advance-retreat";
import type { FuShenStrengthReport } from "./liuyao-fushen-strength";
import type { ExtendedDynamicsReport } from "./liuyao-extended-dynamics";

export interface LiuYaoLineEvidenceDossier {
  position: number;
  branch: string;
  kin: string;
  isShi: boolean;
  isYing: boolean;
  isMoving: boolean;
  usefulRole?: string;
  seasonalStrength: string;
  monthRelations: string[];
  dayRelations: string[];
  environmentFlags: string[];
  movingEffect?: string;
  advanceRetreat?: string;
  interactionCandidates: string[];
  evidence: string[];
  unresolved: string[];
}
export interface LiuYaoSynthesisReport {
  ruleVersion: "liuyao-evidence-dossier-v1";
  lines: LiuYaoLineEvidenceDossier[];
  usefulGodOverview: {
    status: string;
    usefulBranch?: string;
    originalElement?: string;
    tabooElement?: string;
    enemyElement?: string;
  };
  hiddenSpiritOverview: {
    count: number;
    entries: Array<{ position: number; kin: string; seasonalStrength: string; flyingStrength: string; relation: string }>;
  };
  globalSignals: string[];
  unresolvedQuestions: string[];
  judgementPolicy: string[];
}

/**
 * Builds a line-by-line evidence dossier from independently computed reports.
 * No additive score or automatic 吉凶 label is produced.
 */
export function buildLiuYaoEvidenceDossier(input: {
  chart: Pick<LiuYaoChart, "lines" | "hiddenLines">;
  strength: LiuYaoStrengthReport;
  usefulGod?: UsefulGodReport;
  environment: LiuYaoEnvironmentReport;
  interactions: LiuYaoInteractionAudit;
  dynamics: LiuYaoDynamicsReport;
  advanceRetreat: AdvanceRetreatReport;
  fuShen: FuShenStrengthReport;
  extendedDynamics: ExtendedDynamicsReport;
}): LiuYaoSynthesisReport {
  const strengthByPosition = new Map(input.strength.lines.map(item => [item.position, item]));
  const environmentByPosition = new Map(input.environment.lines.map(item => [item.position, item]));
  const usefulByPosition = new Map((input.usefulGod?.entries ?? []).filter(item => item.source === "明爻").map(item => [item.position, item]));
  const movingByPosition = new Map(input.dynamics.lines.map(item => [item.position, item]));
  const advanceByPosition = new Map(input.advanceRetreat.entries.map(item => [item.position, item]));
  const interactionByPosition = new Map<number, string[]>();
  for (const candidate of input.interactions.candidates) {
    for (const position of candidate.positions) {
      const list = interactionByPosition.get(position) ?? [];
      list.push(candidate.kind + "（" + candidate.source + "）");
      interactionByPosition.set(position, list);
    }
  }
  const lines = [...input.chart.lines].sort((a,b)=>a.position-b.position).map((line: NaJiaLine) => {
    const strength = strengthByPosition.get(line.position);
    const environment = environmentByPosition.get(line.position);
    const useful = usefulByPosition.get(line.position);
    const moving = movingByPosition.get(line.position);
    const advance = advanceByPosition.get(line.position);
    const evidence: string[] = [];
    const unresolved: string[] = [];
    if (line.shi) evidence.push("世爻：代表占问主体/自身视角的核心位置，具体取象依事项而定。");
    if (line.ying) evidence.push("应爻：记录对方、外部或所应位置，须依占事取象。");
    if (strength) evidence.push("月令旺相休囚死：" + strength.seasonalStrength);
    if (strength?.monthElementRelation) evidence.push("月令五行关系：" + strength.monthElementRelation);
    if (strength?.dayElementRelation) evidence.push("日辰五行关系：" + strength.dayElementRelation);
    if (useful) evidence.push("六亲角色：" + useful.role);
    if (moving) evidence.push("动变：" + moving.effect + "；变支" + moving.changedBranch);
    if (advance) evidence.push("进退神：" + advance.kind);
    if (environment?.flags.length) evidence.push("环境标记：" + environment.flags.join("、"));
    if (!strength) unresolved.push("缺少月日旺衰报告。");
    if (!environment) unresolved.push("缺少月日环境报告。");
    if (line.changing && !moving) unresolved.push("动爻缺少回头生克分析。");
    if (line.changing && !advance) unresolved.push("动爻未命中已配置的进退神表；须保留原支与变支复核。");
    if (line.void === undefined) unresolved.push("未提供旬空标记，不能把未标记视为确定不空。");
    return {
      position: line.position, branch: line.branch, kin: line.kin,
      isShi: line.shi, isYing: line.ying, isMoving: line.changing,
      ...(useful ? { usefulRole: useful.role } : {}),
      seasonalStrength: strength?.seasonalStrength ?? "未知",
      monthRelations: strength?.monthBranchRelations.map(String) ?? [],
      dayRelations: strength?.dayBranchRelations.map(String) ?? [],
      environmentFlags: environment?.flags.map(String) ?? [],
      ...(moving ? { movingEffect: moving.effect } : {}),
      ...(advance ? { advanceRetreat: advance.kind } : {}),
      interactionCandidates: interactionByPosition.get(line.position) ?? [],
      evidence,
      unresolved
    };
  });
  const hiddenSpiritOverview = {
    count: input.fuShen.entries.length,
    entries: input.fuShen.entries.map(entry => ({
      position: entry.position, kin: entry.kin,
      seasonalStrength: entry.hidden.seasonalStrength,
      flyingStrength: entry.flying.seasonalStrength,
      relation: entry.relation
    }))
  };
  const globalSignals: string[] = [];
  if (input.chart.lines.some(line => line.changing)) globalSignals.push("本卦存在动爻，须联合本变卦、回头生克、进退神及动变爻间关系判断。");
  if (input.chart.lines.some(line => line.shi)) globalSignals.push("已识别世爻；世爻强弱仍须与用神及应爻关系合参。");
  if (input.fuShen.entries.length) globalSignals.push("本卦存在伏神，已生成飞伏五行与旺衰资料。");
  if (input.interactions.candidates.length) globalSignals.push("发现" + input.interactions.candidates.length + "项地支冲合刑害破候选，尚未完成条件裁定。");
  const unresolvedQuestions = [
    ...(!input.usefulGod ? ["尚未选定事项用神，无法形成用神—原神—忌神—仇神关系链。"] : []),
    ...(input.usefulGod?.status === "MULTIPLE_USEFUL_GOD" ? ["用神多现，必须由占断者指定主用神。"] : []),
    ...(!input.chart.lines.some(line => line.void !== undefined) ? ["旬空资料未完整提供。"] : []),
    "事项类别取用 profile 与世应分析已建立；具体事件映射仍须由占断者结合问题内容确认。",
    "合绊、冲散、三合局、三刑、入墓、冲墓、出墓及伏神出伏仍需逐项条件裁定。",
    "应期已具备地支信号与候选日期排序接口；公历候选日期必须由可信历法数据源提供月日干支。",
    "卦身尚未自动计算；须由用户选定流派规则或明确输入卦身爻位，避免把争议口诀固化为唯一算法。"
  ];
  return {
    ruleVersion: "liuyao-evidence-dossier-v1",
    lines,
    usefulGodOverview: {
      status: input.usefulGod?.status ?? "未选择用神",
      ...(input.usefulGod?.usefulCandidates.length === 1 ? { usefulBranch: input.usefulGod.usefulCandidates[0].branch } : {}),
      ...(input.usefulGod?.originalElement ? { originalElement: input.usefulGod.originalElement } : {}),
      ...(input.usefulGod?.tabooElement ? { tabooElement: input.usefulGod.tabooElement } : {}),
      ...(input.usefulGod?.enemyElement ? { enemyElement: input.usefulGod.enemyElement } : {})
    },
    hiddenSpiritOverview, globalSignals, unresolvedQuestions,
    judgementPolicy: [
      "所有结论必须能回溯到具体爻位、地支、五行关系、月日作用或明确的流派规则。",
      "不以简单加权总分取代传统条件判断，不将单一吉凶标签当作完整断卦。",
      "缺失资料标记为未知，不把未知解释成无作用。",
      "必须先确定占事类别、用神与多现取舍，再分析原神、忌神、仇神及世应。",
      "应期必须同时说明触发地支、原始证据、竞争候选及不确定性。"
    ]
  };
}

export const LIUYAO_EVIDENCE_DOSSIER_VERSION = "liuyao-evidence-dossier-v1";
