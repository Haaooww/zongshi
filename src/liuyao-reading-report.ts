import type { LiuYaoChart, SixKin } from "./liuyao";
import { getLiuYaoQuestionProfile, type LiuYaoQuestionCategory } from "./liuyao-question-profiles";
import type { LiuYaoAnalysisReport } from "./liuyao-analysis";
import { getLiuYaoSixGodProfile } from "./liuyao-six-gods";
import type { LiuYaoGuaShenReport } from "./liuyao-gua-shen";

export interface LiuYaoReadingReport {
  version: "liuyao-reading-report-v1";
  title: string;
  questionCategory: LiuYaoQuestionCategory;
  selectedKin?: SixKin;
  hexagram: string;
  palace: string;
  palaceStage: string;
  guaShen: LiuYaoGuaShenReport;
  shiYing: string[];
  usefulGodSection: string[];
  questionFocus: string[];
  questionCautions: string[];
  lineReadings: Array<{
    position: number;
    label: string;
    evidence: string[];
    counterEvidence: string[];
    drainEvidence: string[];
    conditionalEvidence: string[];
    sixGodImagery: string[];
    sixGodPrompts: string[];
    sixGodCaution?: string;
    unresolved: string[];
  }>;
  interactionSection: string[];
  timingSection: string[];
  conclusionDraft: string[];
  cautions: string[];
}

/** Builds a transparent, editable reading draft from the engine evidence. */
export function buildLiuYaoReadingReport(input: {
  chart: Pick<LiuYaoChart, "hexagram" | "palace" | "palaceSequence" | "shiPosition" | "yingPosition" | "lines">;
  analysis: LiuYaoAnalysisReport;
  questionCategory: LiuYaoQuestionCategory;
  selectedKin?: SixKin;
  guaShen: LiuYaoGuaShenReport;
}): LiuYaoReadingReport {
  const analysis = input.analysis;
  const questionProfile = getLiuYaoQuestionProfile(input.questionCategory);
  const roleByPosition = new Map((analysis.roleEvidence?.entries ?? []).filter(x => x.source === "明爻").map(x => [x.position,x]));
  const chartLineByPosition = new Map(input.chart.lines.map(line => [line.position,line]));
  const lineReadings = analysis.judgementLedger.lines.map(line => ({
    position: line.position,
    label: "第" + line.position + "爻 " + line.kin + " " + line.branch + (line.position===input.chart.shiPosition?"（世）":line.position===input.chart.yingPosition?"（应）":"") + (line.moving?"（动）":""),
    evidence: [...line.supportSignals, ...line.movementSignals, ...(roleByPosition.get(line.position)?.monthDayEvidence ?? [])],
    counterEvidence: [...line.pressureSignals, ...(roleByPosition.get(line.position)?.movementEvidence ?? [])],
    drainEvidence: line.drainSignals,
    conditionalEvidence: line.conditionalSignals,
    sixGodImagery: chartLineByPosition.get(line.position)?.sixGod ? getLiuYaoSixGodProfile(chartLineByPosition.get(line.position)!.sixGod!).traditionalImagery : [],
    sixGodPrompts: chartLineByPosition.get(line.position)?.sixGod ? getLiuYaoSixGodProfile(chartLineByPosition.get(line.position)!.sixGod!).readingPrompts : [],
    ...(chartLineByPosition.get(line.position)?.sixGod ? { sixGodCaution: getLiuYaoSixGodProfile(chartLineByPosition.get(line.position)!.sixGod!).caution } : {}),
    unresolved: [...line.unresolved, ...(roleByPosition.get(line.position)?.unresolved ?? [])]
  }));
  const usefulGodSection = [
    "事项类别：" + input.questionCategory,
    "主用神六亲：" + (input.selectedKin ?? "尚未选择"),
    "用神状态：" + (analysis.usefulGod?.status ?? "未运行用神分析"),
    "原神五行：" + (analysis.synthesis.usefulGodOverview.originalElement ?? "待定"),
    "忌神五行：" + (analysis.synthesis.usefulGodOverview.tabooElement ?? "待定"),
    "仇神五行：" + (analysis.synthesis.usefulGodOverview.enemyElement ?? "待定")
  ];
  const shiYing = [
    "世爻：" + analysis.shiYing.shi.position + "爻 " + analysis.shiYing.shi.branch + " " + analysis.shiYing.shi.element + "（" + analysis.shiYing.shi.kin + "）",
    "应爻：" + analysis.shiYing.ying.position + "爻 " + analysis.shiYing.ying.branch + " " + analysis.shiYing.ying.element + "（" + analysis.shiYing.ying.kin + "）",
    "世应五行：" + analysis.shiYing.elementRelation + "；地支关系：" + (analysis.shiYing.branchRelations.join("、") || "无直接关系")
  ];
  const interactionSection = analysis.judgementLedger.interactions.map(item =>
    item.source + " " + item.relation + "（" + item.positions.join("、") + "爻）：" +
    "支持线索[" + (item.conditionSignals.join("；") || "无") + "]；反向线索[" +
    (item.counterSignals.join("；") || "无") + "]；泄气[" + (item.drainSignals.join("；") || "无") + "]；条件[" + (item.conditionalSignals.join("；") || "无") + "]；状态[" + item.verdict + "]"
  );
  const timingSection = analysis.timing?.signals.map(item =>
    item.signal + "：" + item.evidence.join("；") + "（" + item.status + "）"
  ) ?? ["未选定唯一用神，暂不生成应期候选。"];
  const unresolved = [
    ...analysis.warnings,
    ...analysis.synthesis.unresolvedQuestions,
    ...analysis.judgementLedger.unresolved
  ];
  return {
    version: "liuyao-reading-report-v1",
    title: input.chart.hexagram.name + " · 六爻断卦证据报告",
    questionCategory: input.questionCategory,
    ...(input.selectedKin ? { selectedKin: input.selectedKin } : {}),
    hexagram: input.chart.hexagram.name,
    palace: input.chart.palace,
    palaceStage: analysis.hexagramStructure.palaceStage,
    guaShen: input.guaShen,
    shiYing,
    usefulGodSection,
    questionFocus: questionProfile.readingFocus,
    questionCautions: questionProfile.cautions,
    lineReadings,
    interactionSection: interactionSection.length ? interactionSection : ["当前未发现已编码的地支冲合刑害破候选。"],
    timingSection,
    conclusionDraft: [
      "卦象：" + input.chart.hexagram.name + "，" + input.chart.palace + "宫，" + analysis.hexagramStructure.palaceStage + "。",
      input.guaShen.judgement,
      "先以事项类别和人工确认的用神为中心，比较用神旺衰、月日作用、动变、原神/忌神/仇神及世应关系。",
      "支持证据与反向证据必须并列；若用神多现、伏神待出或合冲条件未裁定，结论应保留条件句。",
      "应期只报告候选信号；若需日期窗口，必须另接可信历法数据并人工复核。"
    ],
    cautions: [
      "本报告是可编辑的断卦草稿，不是自动断言；占问内容、起卦时间、历法与流派配置错误会影响全部结果。",
      "疾病、孕育、诉讼、投资、失踪及安全问题不得以卦象替代医疗、法律、专业尽调或现实求助。",
      ...unresolved
    ]
  };
}
