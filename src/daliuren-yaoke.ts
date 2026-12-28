import type { DaLiuRenFourLessonsReport, DaLiuRenLesson } from "./daliuren-foundation";
import { BRANCH_ELEMENT, BRANCH_POLARITY, STEM_ELEMENT, STEM_POLARITY, controls, type Branch, type Stem } from "./five-elements";

export type DaLiuRenYaoKeKind = "蒿矢" | "弹射";
export interface DaLiuRenYaoKeCandidate {
  lesson: DaLiuRenLesson["name"];
  branch: Branch;
  kind: DaLiuRenYaoKeKind;
  polarity: "阳" | "阴";
  matchesDayPolarity: boolean;
}
export interface DaLiuRenYaoKeReport {
  status: "RESOLVED" | "MULTIPLE_AFTER_BIYONG" | "MIXED_YAOKE_TYPES" | "NO_YAOKE" | "NOT_APPLICABLE";
  method: DaLiuRenYaoKeKind | null;
  initialBranch: Branch | null;
  dayStem: Stem;
  candidates: DaLiuRenYaoKeCandidate[];
  trace: string[];
  warnings: string[];
  ruleVersion: "daliuren-yaoke-screen-v1";
}

/**
 * Screens the common 遥克 route only when the four lessons contain no direct
 * 上克下 / 下贼上. A lesson's upper deity is compared with the day stem:
 * upper deity controls day stem => 蒿矢; day stem controls upper deity => 弹射.
 * When several candidates of one type remain, same-polarity 比用 is applied.
 * Mixed types and unresolved ties are deliberately not forced.
 */
export function resolveDaLiuRenYaoKe(report: DaLiuRenFourLessonsReport): DaLiuRenYaoKeReport {
  const dayStem = report.dayStem;
  if (report.keCandidates.length || report.zeiCandidates.length) {
    return {
      status: "NOT_APPLICABLE", method: null, initialBranch: null, dayStem, candidates: [],
      trace: ["四课已有直接克贼候选；遥克不越过直接克贼优先层。"],
      warnings: ["遥克只在四课无直接克贼时进入；应先完成贼克、比用及涉害等前置判断。"],
      ruleVersion: "daliuren-yaoke-screen-v1"
    };
  }
  const dayElement = STEM_ELEMENT[dayStem];
  const candidates: DaLiuRenYaoKeCandidate[] = report.lessons.flatMap(lesson => {
    const upperElement = BRANCH_ELEMENT[lesson.upper];
    const kind: DaLiuRenYaoKeKind | null = controls(upperElement, dayElement)
      ? "蒿矢"
      : controls(dayElement, upperElement) ? "弹射" : null;
    if (!kind) return [];
    return [{
      lesson: lesson.name,
      branch: lesson.upper,
      kind,
      polarity: BRANCH_POLARITY[lesson.upper],
      matchesDayPolarity: BRANCH_POLARITY[lesson.upper] === STEM_POLARITY[dayStem]
    }];
  });
  const trace = [
    "四课没有直接上克下或下贼上，进入遥克候选筛查。",
    ...candidates.map(item => `${item.lesson}上神${item.branch}（${BRANCH_ELEMENT[item.branch]}）对日干${dayStem}：${item.kind}，${item.polarity}性，${item.matchesDayPolarity ? "与日干比" : "与日干不比"}。`)
  ];
  if (!candidates.length) {
    return {
      status: "NO_YAOKE", method: null, initialBranch: null, dayStem, candidates, trace,
      warnings: ["未发现上神与日干构成遥克；需继续核查昴星、别责、八专及伏吟反吟等课式。"],
      ruleVersion: "daliuren-yaoke-screen-v1"
    };
  }
  const kinds = [...new Set(candidates.map(item => item.kind))];
  if (kinds.length > 1) {
    return {
      status: "MIXED_YAOKE_TYPES", method: null, initialBranch: null, dayStem, candidates, trace,
      warnings: ["同时出现蒿矢与弹射候选；本筛查器不擅自跨类型定优先级，须按指定门派规则复核。"],
      ruleVersion: "daliuren-yaoke-screen-v1"
    };
  }
  const matching = candidates.filter(item => item.matchesDayPolarity);
  const selected = matching.length === 1 ? matching[0] : candidates.length === 1 ? candidates[0] : null;
  if (selected) {
    return {
      status: "RESOLVED", method: selected.kind, initialBranch: selected.branch, dayStem, candidates, trace: [
        ...trace,
        matching.length === 1
          ? `同类遥克候选中，仅${selected.branch}与日干阴阳相同，按比用筛选。`
          : "只有一处同类遥克候选，暂取其上神作为初传候选。"
      ],
      warnings: ["这是遥克规则的自动候选，不等同完整九宗门裁定；仍须与课体、旬遁、昼夜贵神及流派盘例交叉核验。"],
      ruleVersion: "daliuren-yaoke-screen-v1"
    };
  }
  return {
    status: "MULTIPLE_AFTER_BIYONG", method: null, initialBranch: null, dayStem, candidates, trace,
    warnings: [matching.length > 1
      ? "多处遥克候选均与日干阴阳相同，比用后仍不唯一；不自动取传。"
      : "多处遥克候选均不与日干阴阳相同；须进入所选流派的后续裁定，不强行选择。"],
    ruleVersion: "daliuren-yaoke-screen-v1"
  };
}
