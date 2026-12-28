import type { LiuYaoChart, SixKin } from "./liuyao";
import type { Branch } from "./five-elements";
import { analyzeLiuYaoStrength, type LiuYaoStrengthReport } from "./liuyao-strength";
import { analyzeUsefulGod, type UsefulGodReport, type UsefulGodCandidateSelection } from "./liuyao-useful-god";
import { analyzeLiuYaoDynamics, type LiuYaoDynamicsReport } from "./liuyao-dynamics";
import { analyzeAdvanceRetreat, type AdvanceRetreatProfile, type AdvanceRetreatReport } from "./liuyao-advance-retreat";
import { analyzeFuShenStrength, type FuShenStrengthReport } from "./liuyao-fushen-strength";
import { analyzeLiuYaoBranchNetwork, type LiuYaoBranchNetworkReport } from "./liuyao-branch-network";
import { analyzeLiuYaoEnvironment, type LiuYaoEnvironmentReport } from "./liuyao-environment";
import { analyzeExtendedLiuYaoDynamics, type ExtendedDynamicsReport } from "./liuyao-extended-dynamics";
import { auditLiuYaoInteractions, type LiuYaoInteractionAudit } from "./liuyao-interactions";
import { auditLiuYaoTimingCandidates, type LiuYaoTimingAuditReport } from "./liuyao-timing-audit";
import { auditFuShenEmergenceCandidates, type FuShenEmergenceReport } from "./liuyao-fushen-emergence";
import { buildLiuYaoEvidenceDossier, type LiuYaoSynthesisReport } from "./liuyao-evidence-dossier";
import { auditLiuYaoBranchFormations, type LiuYaoFormationReport } from "./liuyao-branch-formations";
import { auditLiuYaoVoidAndTomb, type LiuYaoVoidTombReport } from "./liuyao-void-tomb-audit";
import { analyzeLiuYaoShiYing, type LiuYaoShiYingReport } from "./liuyao-shiying-analysis";
import { buildLiuYaoRoleEvidence, type LiuYaoRoleEvidenceReport } from "./liuyao-role-evidence";
import { analyzeLiuYaoMovingLineNetwork, type LiuYaoMovingNetworkReport } from "./liuyao-moving-line-network";
import { buildLiuYaoJudgementLedger, type LiuYaoJudgementLedgerReport } from "./liuyao-judgement-ledger";
import { analyzeLiuYaoHexagramStructure, type LiuYaoHexagramStructureReport } from "./liuyao-hexagram-structure";

export interface LiuYaoAnalysisInput {
  chart: Pick<LiuYaoChart, "lines" | "hiddenLines" | "voidBranches">;
  monthBranch: string;
  dayBranch: string;
  selectedKin?: SixKin;
  selectedCandidate?: UsefulGodCandidateSelection;
  advanceRetreatProfile?: AdvanceRetreatProfile;
  includeChangedBranches?: boolean;
}
export interface LiuYaoAnalysisReport {
  engineId: "zongshi-liuyao-analysis";
  engineVersion: "0.3.5";
  status: "READY" | "REQUIRES_USEFUL_GOD_SELECTION" | "USEFUL_GOD_NOT_FOUND" | "INVALID_USEFUL_GOD_SELECTION";
  input: {
    monthBranch: Branch;
    dayBranch: Branch;
    selectedKin?: SixKin;
    selectedCandidate?: UsefulGodCandidateSelection;
    advanceRetreatProfile: AdvanceRetreatProfile;
  };
  strength: LiuYaoStrengthReport;
  dynamics: LiuYaoDynamicsReport;
  advanceRetreat: AdvanceRetreatReport;
  fuShen: FuShenStrengthReport;
  branchNetwork: LiuYaoBranchNetworkReport;
  environment: LiuYaoEnvironmentReport;
  extendedDynamics: ExtendedDynamicsReport;
  interactions: LiuYaoInteractionAudit;
  timing?: LiuYaoTimingAuditReport;
  fuShenEmergence: FuShenEmergenceReport;
  synthesis: LiuYaoSynthesisReport;
  branchFormations: LiuYaoFormationReport;
  voidTomb: LiuYaoVoidTombReport;
  shiYing: LiuYaoShiYingReport;
  roleEvidence?: LiuYaoRoleEvidenceReport;
  movingNetwork: LiuYaoMovingNetworkReport;
  hexagramStructure: LiuYaoHexagramStructureReport;
  judgementLedger: LiuYaoJudgementLedgerReport;
  usefulGod?: UsefulGodReport;
  warnings: string[];
  judgementBoundary: string[];
}

/**
 * Orchestrates independently versioned Liuyao analysis layers into one
 * reproducible report. It deliberately does not collapse the layers into
 * a single 吉凶 score or fabricate an automatic prediction.
 */
export function analyzeLiuYao(input: LiuYaoAnalysisInput): LiuYaoAnalysisReport {
  const monthBranch = input.monthBranch as Branch;
  const dayBranch = input.dayBranch as Branch;
  const profile = input.advanceRetreatProfile ?? "zengshan-bu-yi-7-pair-v1";
  const strength = analyzeLiuYaoStrength(
    input.chart.lines.map(line => ({
      position: line.position,
      branch: line.branch as Branch,
      element: line.element
    })),
    input.monthBranch,
    input.dayBranch
  );
  const dynamics = analyzeLiuYaoDynamics(input.chart);
  const advanceRetreat = analyzeAdvanceRetreat(input.chart, profile);
  const fuShen = analyzeFuShenStrength(input.chart, input.monthBranch, input.dayBranch);
  const environment = analyzeLiuYaoEnvironment(input.chart, input.monthBranch, input.dayBranch);
  const extendedDynamics = analyzeExtendedLiuYaoDynamics(input.chart, input.monthBranch, input.dayBranch);
  const fuShenEmergence = auditFuShenEmergenceCandidates(input.chart, fuShen, input.monthBranch, input.dayBranch);
  const interactions = auditLiuYaoInteractions(input.chart, input.monthBranch, input.dayBranch);
  const branchNetwork = analyzeLiuYaoBranchNetwork(input.chart, {
    monthBranch: input.monthBranch,
    dayBranch: input.dayBranch,
    includeChangedLines: input.includeChangedBranches ?? true
  });
  const usefulGod = input.selectedKin ? analyzeUsefulGod(input.chart, input.selectedKin, input.selectedCandidate) : undefined;
  const selectedUseful = usefulGod?.entries.find(entry => entry.role === "用神");
  const validVoidBranches = input.chart.voidBranches.filter((value): value is Branch => ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"].includes(value));
  const timing = selectedUseful ? auditLiuYaoTimingCandidates({
    usefulGodBranch: selectedUseful.branch as Branch,
    monthBranch,
    dayBranch,
    voidBranches: validVoidBranches,
    movingLines: input.chart.lines.filter(line => line.changing).map(line => ({ position: line.position, branch: line.branch as Branch, ...(line.changedBranch ? { changedBranch: line.changedBranch as Branch } : {}) }))
  }) : undefined;
  const synthesis = buildLiuYaoEvidenceDossier({ chart: input.chart, strength, usefulGod, environment, interactions, dynamics, advanceRetreat, fuShen, extendedDynamics });
  const branchFormations = auditLiuYaoBranchFormations(input.chart, input.monthBranch, input.dayBranch, input.includeChangedBranches ?? true);
  const voidTomb = auditLiuYaoVoidAndTomb(input.chart, input.monthBranch, input.dayBranch);
  const shiYing = analyzeLiuYaoShiYing(input.chart);
  const roleEvidence = usefulGod ? buildLiuYaoRoleEvidence({ chart: input.chart, usefulGod, strength, environment, dynamics, voidTomb, fuShen }) : undefined;
  const movingNetwork = analyzeLiuYaoMovingLineNetwork(input.chart);
  const hexagramStructure = analyzeLiuYaoHexagramStructure(input.chart as LiuYaoChart);
  const judgementLedger = buildLiuYaoJudgementLedger({ chart: input.chart, strength, environment, voidTomb, interactions, dynamics, advanceRetreat, extendedDynamics, fuShenEmergence, branchFormations, ...(roleEvidence ? { roleEvidence } : {}) });
  const warnings: string[] = [];
  if (usefulGod?.status === "MULTIPLE_USEFUL_GOD") warnings.push("所选六亲多现：必须人工确认主用神，系统未擅自选取。");
  if (usefulGod?.status === "MISSING_USEFUL_GOD") warnings.push("当前明爻及伏神未找到所选六亲，需复核用神选择与伏神规则。");
  if (usefulGod?.status === "INVALID_USEFUL_GOD_SELECTION") warnings.push("指定的用神来源或爻位不属于当前候选，已拒绝错误选择。");
  if (!input.selectedKin) warnings.push("尚未指定事项用神；用神关系链未计算。");
  warnings.push("当前日辰/月建须由调用方按选定历法、时区和流派口径提供；本引擎不自行推算节气换月、子时换日或真太阳时。");
  warnings.push("报告为可追踪的规则分析层，不是自动吉凶断语或应期结论。");
  warnings.push("卦宫阶段、游魂归魂及本卦纳支六合六冲逐对结构已纳入审计；不替代合绊、冲散、整卦定性与卦身流派规则。");
  warnings.push("逐爻支持、受克、泄气与条件信号分层；六合、六冲、六害、六破、自刑及子卯刑已纳入统一关系账本，进退神、伏神出伏、暗动日破及地支成组关系同步展示。");
  return {
    engineId: "zongshi-liuyao-analysis",
    engineVersion: "0.3.5",
    status: usefulGod?.status === "MULTIPLE_USEFUL_GOD" ? "REQUIRES_USEFUL_GOD_SELECTION" : usefulGod?.status === "MISSING_USEFUL_GOD" ? "USEFUL_GOD_NOT_FOUND" : usefulGod?.status === "INVALID_USEFUL_GOD_SELECTION" ? "INVALID_USEFUL_GOD_SELECTION" : "READY",
    input: {
      monthBranch,
      dayBranch,
      ...(input.selectedKin ? { selectedKin: input.selectedKin } : {}),
      ...(input.selectedCandidate ? { selectedCandidate: input.selectedCandidate } : {}),
      advanceRetreatProfile: profile
    },
    strength,
    dynamics,
    advanceRetreat,
    fuShen,
    branchNetwork,
    environment,
    extendedDynamics,
    fuShenEmergence,
    synthesis,
    branchFormations,
    voidTomb,
    shiYing,
    ...(roleEvidence ? { roleEvidence } : {}),
    movingNetwork,
    hexagramStructure,
    judgementLedger,
    interactions,
    ...(timing ? { timing } : {}),
    ...(usefulGod ? { usefulGod } : {}),
    warnings,
    judgementBoundary: [
      "不得把旺相休囚、月日五行关系、地支冲合、动爻回头生克、进退神及伏神强弱简单相加成分数。",
      "完整断卦仍需卦身流派规则、合绊冲散与刑害破的条件裁定、入墓细判及可信历法日期映射；本报告中的暗动/日破/伏吟/反吟、伏神出伏、三合三会、旬空墓库、合绊冲散及应期信号均保留候选与反证。",
      "任何合化、成局、出伏、填实或应期判断都必须由对应专门规则和经过核验的盘例支持。"
    ]
  };
}
