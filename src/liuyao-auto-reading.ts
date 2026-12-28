import type { LiuYaoChart, SixKin } from "./liuyao";
import { analyzeLiuYao } from "./liuyao-analysis";
import { analyzeUsefulGod, type UsefulGodCandidateSelection } from "./liuyao-useful-god";
import { getLiuYaoQuestionProfile, type LiuYaoQuestionCategory } from "./liuyao-question-profiles";
import { interpretLiuYaoForUser, type LiuYaoMasterInterpretation } from "./liuyao-master-interpretation";

export interface AutomaticLiuYaoReading extends LiuYaoMasterInterpretation {
  resolution: "AUTO_SINGLE_CANDIDATE" | "PARALLEL_CANDIDATES" | "NO_PRIMARY_CANDIDATE" | "USER_CONFIRMED";
  candidateReadings: Array<{
    source: "明爻" | "伏神";
    position: number;
    branch: string;
    verdict: LiuYaoMasterInterpretation["verdict"];
    summary: string;
    support: string[];
    pressure: string[];
  }>;
}

/**
 * Beginner-first useful-god resolver.
 * A single conventional candidate is selected automatically. Multiple candidates
 * are all interpreted independently; none is silently preferred. If the primary
 * kin is absent, the engine still returns the whole-chart contextual reading.
 */
export function interpretLiuYaoAutomatically(input: {
  question: string;
  category: LiuYaoQuestionCategory;
  /** Explicit user-selected 六亲 overrides the topic default. */
  selectedKin?: SixKin;
  changedHexagramName?: string;
  chart: LiuYaoChart;
  monthBranch: string;
  dayBranch: string;
  selectedCandidate?: UsefulGodCandidateSelection;
}): AutomaticLiuYaoReading {
  const primaryKin: SixKin = input.selectedKin ?? getLiuYaoQuestionProfile(input.category).primaryKin;
  const candidates = analyzeUsefulGod(input.chart, primaryKin).usefulCandidates;
  const runCandidate = (candidate?: UsefulGodCandidateSelection) => {
    const analysis = analyzeLiuYao({
      chart: input.chart,
      monthBranch: input.monthBranch,
      dayBranch: input.dayBranch,
      selectedKin: primaryKin,
      ...(candidate ? { selectedCandidate: candidate } : {}),
      includeChangedBranches: true
    });
    return interpretLiuYaoForUser({ question: input.question, category: input.category, analysis, hexagramName: input.chart.hexagram.name, changedHexagramName: input.changedHexagramName });
  };

  if (input.selectedCandidate) {
    const reading = runCandidate(input.selectedCandidate);
    const selected = candidates.find(x => x.source === input.selectedCandidate!.source && x.position === input.selectedCandidate!.position);
    return {
      ...reading,
      resolution: "USER_CONFIRMED",
      candidateReadings: selected ? [{
        source: selected.source, position: selected.position, branch: selected.branch,
        verdict: reading.verdict, summary: reading.plainAnswer,
        support: reading.supportiveEvidence, pressure: reading.opposingEvidence
      }] : []
    };
  }

  if (candidates.length === 1) {
    const candidate = candidates[0];
    const reading = runCandidate({ source: candidate.source, position: candidate.position });
    return {
      ...reading,
      resolution: "AUTO_SINGLE_CANDIDATE",
      candidateReadings: [{
        source: candidate.source, position: candidate.position, branch: candidate.branch,
        verdict: reading.verdict, summary: reading.plainAnswer,
        support: reading.supportiveEvidence, pressure: reading.opposingEvidence
      }]
    };
  }

  if (candidates.length === 0) {
    const reading = runCandidate();
    return { ...reading, resolution: "NO_PRIMARY_CANDIDATE", candidateReadings: [] };
  }

  const readings = candidates.map(candidate => ({
    candidate,
    reading: runCandidate({ source: candidate.source, position: candidate.position })
  }));
  const verdicts = new Set(readings.map(x => x.reading.verdict));
  const hasFavourable = readings.some(x => x.reading.verdict === "偏向有利");
  const hasAdverse = readings.some(x => x.reading.verdict === "偏向受阻");
  const verdict: LiuYaoMasterInterpretation["verdict"] =
    hasFavourable && hasAdverse ? "吉凶参半" :
    verdicts.size === 1 ? readings[0].reading.verdict : "暂不能定";
  const candidateReadings = readings.map(({ candidate, reading }) => ({
    source: candidate.source,
    position: candidate.position,
    branch: candidate.branch,
    verdict: reading.verdict,
    summary: reading.plainAnswer,
    support: reading.supportiveEvidence,
    pressure: reading.opposingEvidence
  }));
  const hexagramContext = "本卦《" + input.chart.hexagram.name + "》" +
    (input.changedHexagramName && input.changedHexagramName !== input.chart.hexagram.name
      ? "变为《" + input.changedHexagramName + "》；"
      : "未变；");
  const verdictText = verdict === "偏向有利" ? "多个候选的判断方向暂时一致，整体偏向有利，但仍须逐项核实。" :
    verdict === "偏向受阻" ? "多个候选的判断方向暂时一致，整体偏向受阻，但不代表事情必然失败。" :
    verdict === "吉凶参半" ? "不同候选给出的方向并不一致，说明事情可能同时存在机会与阻力，不能只取其中有利的一面。" :
    "多个候选尚未形成足够一致的判断，暂时不定吉凶；但每个候选的具体线索仍可分别参考。";
  return {
    version: "liuyao-master-interpretation-v3",
    status: "NEEDS_MORE_EVIDENCE",
    resolution: "PARALLEL_CANDIDATES",
    question: input.question.trim() || "未填写具体问题",
    category: input.category,
    headline: "宗师已自动比较全部相关线索",
    verdict,
    plainAnswer: hexagramContext + "这件事在卦中出现了多个可能对应关键对象的线索。系统没有随便挑第一条，而是把每一条分别推演。 " +
      verdictText + " " +
      candidateReadings.map((x, i) => "候选" + (i + 1) + "（第" + x.position + "爻）：" + x.summary).join(" ") +
      "这些是并行条件分析，不代表现实中一定存在多个对象；你不需要选择，系统已保留所有可能性。",
    why: [
      hexagramContext,
      "事项类别自动采用常见主用神：" + primaryKin + "；这只是传统取象起点，不是单一吉凶依据。",
      ...candidateReadings.map((x, i) => "候选" + (i + 1) + "：第" + x.position + "爻，" + x.branch + "；独立判断为" + x.verdict + "。"),
      "候选之间的结论" + (verdicts.size === 1 ? "方向一致" : "存在分歧") + "，已保留分歧，没有强行合并成单一断语。"
    ],
    supportiveEvidence: candidateReadings.flatMap((x, i) => x.support.map(y => "候选" + (i + 1) + "：" + y)),
    opposingEvidence: candidateReadings.flatMap((x, i) => x.pressure.map(y => "候选" + (i + 1) + "：" + y)),
    movingLineMeaning: [...new Set(readings.flatMap(x => x.reading.movingLineMeaning))],
    practicalGuidance: [
      "无需手动选择用神；先按整体方向观察现实进展，再看哪一条线索与现实对象或环节吻合。",
      "若不同候选结论相反，先不要押注单一结果，优先核实对方实际行动、文件、资金或关键条件。",
      ...[...new Set(readings.flatMap(x => x.reading.practicalGuidance))].slice(0, 3)
    ],
    timingGuidance: [...new Set(readings.flatMap(x => x.reading.timingGuidance))].slice(0, 4),
    topicEvidence: [...new Set(readings.flatMap(x => x.reading.topicEvidence))],
    limitations: [
      "多个同类候选已分别推演，未自动指定其中一条为唯一主用神。",
      "候选方向一致只能说明当前规则证据趋同，不等于统计概率或现实保证。",
      ...[...new Set(readings.flatMap(x => x.reading.limitations))].slice(0, 3)
    ],
    candidateReadings
  };
}
