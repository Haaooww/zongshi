import { BRANCH_ELEMENT, type Branch, type Element } from "./five-elements";
import type { LiuYaoChart } from "./liuyao";
import type { LiuYaoStrengthReport } from "./liuyao-strength";
import type { LiuYaoEnvironmentReport } from "./liuyao-environment";
import type { LiuYaoVoidTombReport } from "./liuyao-void-tomb-audit";
import type { LiuYaoInteractionAudit } from "./liuyao-interactions";
import type { LiuYaoDynamicsReport } from "./liuyao-dynamics";
import type { LiuYaoRoleEvidenceReport } from "./liuyao-role-evidence";
import type { AdvanceRetreatReport } from "./liuyao-advance-retreat";
import type { ExtendedDynamicsReport } from "./liuyao-extended-dynamics";
import type { FuShenEmergenceReport } from "./liuyao-fushen-emergence";
import type { LiuYaoFormationReport } from "./liuyao-branch-formations";

export interface LiuYaoLineJudgementLedgerEntry {
  position: number;
  branch: Branch;
  element: Element;
  kin: string;
  moving: boolean;
  changedBranch?: Branch;
  usefulRole?: string;
  seasonalStrength: string;
  monthElementRelation: string;
  dayElementRelation: string;
  monthBranchRelations: string[];
  dayBranchRelations: string[];
  voidState: "动空" | "静空" | "不空" | "未知";
  tombBranch: Branch;
  tombSignals: string[];
  movementSignals: string[];
  supportSignals: string[];
  pressureSignals: string[];
  drainSignals: string[];
  conditionalSignals: string[];
  unresolved: string[];
}
export interface LiuYaoInteractionAdjudication {
  source: string;
  relation: "六合" | "六冲" | "六害" | "六破" | "自刑" | "三刑";
  positions: number[];
  branches: Branch[];
  candidate: "合绊候选" | "冲散候选" | "刑害破候选";
  conditionSignals: string[];
  counterSignals: string[];
  drainSignals: string[];
  conditionalSignals: string[];
  unresolved: string[];
  verdict: "待人工/流派规则裁定";
}
export interface LiuYaoJudgementLedgerReport {
  ruleVersion: "liuyao-judgement-ledger-v1";
  lines: LiuYaoLineJudgementLedgerEntry[];
  interactions: LiuYaoInteractionAdjudication[];
  advancedMovement: Array<{position:number;kind:string;originalBranch:string;changedBranch:string}>;
  extendedLineDynamics: Array<{position:number;staticDayClash:string;transformation?:string;notes:string[]}>;
  hiddenEmergence: Array<{position:number;hiddenBranch:string;flyingBranch:string;status:string;signals:string[];evidence:string[]}>;
  formations: Array<{frame:"本卦层"|"变卦层";kind:string;branches:string[];status:string;members:string[]}>;
  globalEvidence: string[];
  unresolved: string[];
  policy: string[];
}
const validBranch = (value: string): value is Branch => Object.prototype.hasOwnProperty.call(BRANCH_ELEMENT, value);
const TOMB_BY_ELEMENT: Readonly<Record<Element,Branch>> = { 木:"未",火:"戌",土:"辰",金:"丑",水:"辰" };

/**
 * Consolidates evidence into a judgement ledger. This is deliberately not a
 * deterministic 吉凶 engine: every interaction retains supporting and opposing
 * conditions, and lineage-dependent decisions remain explicitly unresolved.
 */
export function buildLiuYaoJudgementLedger(input: {
  chart: Pick<LiuYaoChart, "lines">;
  strength: LiuYaoStrengthReport;
  environment: LiuYaoEnvironmentReport;
  voidTomb: LiuYaoVoidTombReport;
  interactions: LiuYaoInteractionAudit;
  dynamics: LiuYaoDynamicsReport;
  advanceRetreat: AdvanceRetreatReport;
  extendedDynamics: ExtendedDynamicsReport;
  fuShenEmergence: FuShenEmergenceReport;
  branchFormations: LiuYaoFormationReport;
  roleEvidence?: LiuYaoRoleEvidenceReport;
}): LiuYaoJudgementLedgerReport {
  const strength = new Map(input.strength.lines.map(x => [x.position, x]));
  const environment = new Map(input.environment.lines.map(x => [x.position, x]));
  const tomb = new Map(input.voidTomb.entries.map(x => [x.position, x]));
  const movement = new Map(input.dynamics.lines.map(x => [x.position, x]));
  const roles = new Map((input.roleEvidence?.entries ?? []).filter(x => x.source === "明爻").map(x => [x.position, x]));
  const lines = [...input.chart.lines].sort((a,b) => a.position-b.position).map(line => {
    const s = strength.get(line.position);
    const e = environment.get(line.position);
    const t = tomb.get(line.position);
    const m = movement.get(line.position);
    const r = roles.get(line.position);
    const monthRelations = s?.monthBranchRelations.map(String) ?? [];
    const dayRelations = s?.dayBranchRelations.map(String) ?? [];
    const supportSignals: string[] = [];
    const pressureSignals: string[] = [];
    const drainSignals: string[] = [];
    const conditionalSignals: string[] = [];
    const unresolved: string[] = [];
    if (s?.seasonalStrength === "旺" || s?.seasonalStrength === "相") supportSignals.push("月令季节强度 " + s.seasonalStrength);
    if (s?.seasonalStrength === "休") drainSignals.push("月令季节强度休：泄气线索");
    if (s?.seasonalStrength === "囚" || s?.seasonalStrength === "死") pressureSignals.push("月令季节强度 " + s.seasonalStrength);
    if (s?.monthElementRelation === "我生" || s?.monthElementRelation === "同我") supportSignals.push("月令五行 " + s.monthElementRelation);
    if (s?.monthElementRelation === "我克") pressureSignals.push("月令五行克爻");
    if (s?.monthElementRelation === "生我") drainSignals.push("爻五行生月令，泄气线索");
    if (s?.monthElementRelation === "克我") conditionalSignals.push("爻五行克月令：此为爻对月令的作用，须按流派与旺衰综合解释");
    if (s?.dayElementRelation === "我生" || s?.dayElementRelation === "同我") supportSignals.push("日辰五行 " + s.dayElementRelation);
    if (s?.dayElementRelation === "我克") pressureSignals.push("日辰五行克爻");
    if (s?.dayElementRelation === "生我") drainSignals.push("爻五行生日辰，泄气线索");
    if (s?.dayElementRelation === "克我") conditionalSignals.push("爻五行克日辰：此为爻对日辰的作用，须按流派与旺衰综合解释");
    if (monthRelations.length) conditionalSignals.push("月建地支关系：" + monthRelations.join("、"));
    if (dayRelations.length) conditionalSignals.push("日辰地支关系：" + dayRelations.join("、"));
    if (t?.voidKind === "未知") conditionalSignals.push("旬空资料缺失：当前不能确认空亡状态");
    else if (t?.void) conditionalSignals.push(t.voidKind + "：旬空条件待辨");
    if (t?.monthBreak) conditionalSignals.push("月破候选：须结合旺衰与动静");
    if (t?.dayClash) conditionalSignals.push("日冲候选：须辨暗动、日破或冲开");
    if (t?.tombedByMonth || t?.tombedByDay) conditionalSignals.push("月日临墓库支候选：入墓/冲墓待裁定");
    if (m?.effect === "回头生") supportSignals.push("动变回头生");
    if (m?.effect === "回头克") pressureSignals.push("动变化回头克");
    if (m?.effect === "化泄") pressureSignals.push("动变化泄");
    if (m?.effect === "化制") pressureSignals.push("动变化制");
    if (!s) unresolved.push("缺少旺衰资料");
    if (!e) unresolved.push("缺少月日环境资料");
    if (!t) unresolved.push("缺少旬空/月破/日冲/墓库资料");
    else if (t.voidKind === "未知") unresolved.push("未提供有效日柱旬空资料");
    if (line.changing && !m) unresolved.push("动爻变支资料不足");
    if (!r) unresolved.push("未建立或未选定六亲角色");
    return {
      position: line.position, branch: line.branch as Branch, element: line.element as Element,
      kin: line.kin, moving: line.changing,
      ...(line.changedBranch && validBranch(line.changedBranch) ? { changedBranch: line.changedBranch } : {}),
      ...(r ? { usefulRole: r.role } : {}),
      seasonalStrength: s?.seasonalStrength ?? "未知",
      monthElementRelation: s?.monthElementRelation ?? "未知",
      dayElementRelation: s?.dayElementRelation ?? "未知",
      monthBranchRelations: monthRelations, dayBranchRelations: dayRelations,
      voidState: t?.voidKind ?? (line.void === undefined ? "未知" : line.void ? (line.changing ? "动空" : "静空") : "不空"),
      tombBranch: t?.tombBranch ?? TOMB_BY_ELEMENT[line.element as Element],
      tombSignals: t?.signals ?? [],
      movementSignals: m ? [m.effect, ...m.branchRelations] : [],
      supportSignals, pressureSignals, drainSignals, conditionalSignals, unresolved
    };
  });
  const adjudicated = input.interactions.candidates.map(candidate => {
    const conditionSignals: string[] = [];
    const counterSignals: string[] = [];
    const drainSignals: string[] = [];
    const conditionalSignals: string[] = [];
    const unresolved: string[] = [];
    for (const position of candidate.positions) {
      const line = lines.find(x => x.position === position);
      if (!line) { unresolved.push("关联爻位缺失：" + position); continue; }
      conditionSignals.push(...line.supportSignals.map(x => position + "爻：" + x));
      counterSignals.push(...line.pressureSignals.map(x => position + "爻：" + x));
      drainSignals.push(...line.drainSignals.map(x => position + "爻：" + x));
      conditionalSignals.push(...line.conditionalSignals.map(x => position + "爻：" + x));
      if (line.voidState !== "不空" && line.voidState !== "未知") unresolved.push(position + "爻旬空状态需裁定");
      if (line.unresolved.length) unresolved.push(position + "爻：" + line.unresolved.join("、"));
    }
    if (candidate.movingPositions.length) conditionSignals.push("涉及动爻：" + candidate.movingPositions.join("、"));
    if (candidate.voidPositions.length) counterSignals.push("涉及旬空爻：" + candidate.voidPositions.join("、"));
    unresolved.push("须按指定流派裁定合绊/冲散、冲开/合起及多重作用优先级");
    return {
      source: candidate.source, relation: candidate.relation, positions: candidate.positions,
      branches: candidate.branches, candidate: candidate.kind,
      conditionSignals: [...new Set(conditionSignals)], counterSignals: [...new Set(counterSignals)], drainSignals: [...new Set(drainSignals)], conditionalSignals: [...new Set(conditionalSignals)],
      unresolved: [...new Set(unresolved)], verdict: "待人工/流派规则裁定" as const
    };
  });
  const advancedMovement = input.advanceRetreat.entries.map(x => ({position:x.position,kind:x.kind,originalBranch:x.originalBranch,changedBranch:x.changedBranch}));
  const extendedLineDynamics = input.extendedDynamics.lines.map(x => ({position:x.position,staticDayClash:x.staticDayClash,...(x.transformation?{transformation:x.transformation}:{}),notes:x.notes}));
  const hiddenEmergence = input.fuShenEmergence.entries.map(x => ({position:x.position,hiddenBranch:x.hiddenBranch,flyingBranch:x.flyingBranch,status:x.status,signals:x.signals,evidence:x.evidence}));
  const formations = input.branchFormations.formations.map(x => ({frame:x.frame,kind:x.kind,branches:x.branches.map(String),status:x.status,members:x.members.map(m=>m.branch+(m.position?"（"+m.position+"爻）":"（"+m.source+"）"))}));
  const globalEvidence: string[] = [];
  if (lines.some(x => x.supportSignals.length)) globalEvidence.push("盘内存在生扶、旺相或回头生等支持性证据，须确认是否作用于主用神。");
  if (lines.some(x => x.pressureSignals.length)) globalEvidence.push("盘内存在五行克制或动变化制等压力性证据，须区分作用对象及是否成立。");
  if (lines.some(x => x.drainSignals.length)) globalEvidence.push("盘内存在爻生月日的泄气线索；泄气与受克分开记录，不混为一谈。");
  if (adjudicated.length) globalEvidence.push("已把 " + adjudicated.length + " 项冲合刑害破候选拆成支持、反向与待裁定证据。");
  if (advancedMovement.length) globalEvidence.push("已识别 " + advancedMovement.length + " 条进退神候选，需与用神旺衰和空破合看。");
  if (hiddenEmergence.length) globalEvidence.push("已为 " + hiddenEmergence.length + " 条伏神建立飞伏出伏条件账本。");
  if (formations.length) globalEvidence.push("已识别 " + formations.length + " 组地支三合/半合/三会/三刑结构候选。");
  return {
    ruleVersion: "liuyao-judgement-ledger-v1", lines, interactions: adjudicated, advancedMovement, extendedLineDynamics, hiddenEmergence, formations, globalEvidence,
    unresolved: [
      "旺衰、空破、墓库与动变不可简单相加；必须以用神、原神、忌神、仇神为中心解释。",
      "三合、三会、三刑及伏神出伏仍须依完整成局/出伏条件与流派口径审查。",
      "此报告是可追溯证据账本，不自动输出吉凶、疾病诊断、法律结果或确定事件。"
    ],
    policy: [
      "每条判断必须指向具体爻位、六亲、地支、月日或动变证据。",
      "支持与压力证据同时存在时必须并列展示，不得挑选单一信号制造确定性。",
      "未知资料必须保留为未知，不可默认为无作用。",
      "最终断语必须说明占问事项、主用神、竞争用神、主要证据、反证与应期条件。"
    ]
  };
}
