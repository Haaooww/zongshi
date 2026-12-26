import { controls, generates, type Element } from "./five-elements";
import type { LiuYaoChart, SixKin } from "./liuyao";

export type UsefulGodSource = "明爻" | "伏神";
export interface UsefulGodCandidateSelection { source: UsefulGodSource; position: number; }
export type UsefulGodRole = "用神" | "用神候选" | "原神" | "忌神" | "仇神" | "其他";
export interface UsefulGodEntry {
  source: UsefulGodSource;
  position: number;
  kin: SixKin;
  branch: string;
  element: Element;
  role: UsefulGodRole;
  changing: boolean;
}
export interface UsefulGodReport {
  selectedKin: SixKin;
  selectedCandidate?: UsefulGodCandidateSelection;
  usefulElement: Element | null;
  originalElement: Element | null;
  tabooElement: Element | null;
  enemyElement: Element | null;
  status: "READY" | "MISSING_USEFUL_GOD" | "MULTIPLE_USEFUL_GOD" | "INVALID_USEFUL_GOD_SELECTION";
  usefulCandidates: Array<{ source: UsefulGodSource; position: number; branch: string; element: Element; changing: boolean }>;
  entries: UsefulGodEntry[];
  ruleVersion: "liuyao-useful-god-relations-v2";
}

/** Resolves a six-kin candidate explicitly; multiple candidates are never silently reduced to the first. */
export function analyzeUsefulGod(
  chart: Pick<LiuYaoChart, "lines" | "hiddenLines">,
  selectedKin: SixKin,
  selectedCandidate?: UsefulGodCandidateSelection
): UsefulGodReport {
  const visible = chart.lines.map(line => ({ source: "明爻" as const, position: line.position, kin: line.kin, branch: line.branch, element: line.element, changing: line.changing }));
  const hidden = chart.hiddenLines.map(line => ({ source: "伏神" as const, position: line.position, kin: line.kin, branch: line.branch, element: line.element, changing: false }));
  const all = [...visible, ...hidden];
  const candidates = all.filter(line => line.kin === selectedKin);
  const usefulCandidates = candidates.map(({ source, position, branch, element, changing }) => ({ source, position, branch, element, changing }));
  const candidateEntries = () => all.map(line => ({ ...line, role: line.kin === selectedKin ? "用神候选" as const : "其他" as const }));

  if (!candidates.length) {
    return {
      selectedKin, usefulElement: null, originalElement: null, tabooElement: null, enemyElement: null,
      status: "MISSING_USEFUL_GOD", usefulCandidates, entries: all.map(line => ({ ...line, role: "其他" })),
      ruleVersion: "liuyao-useful-god-relations-v2"
    };
  }

  let useful = candidates[0];
  if (selectedCandidate) {
    const matches = candidates.filter(candidate =>
      candidate.source === selectedCandidate.source && candidate.position === selectedCandidate.position
    );
    if (matches.length !== 1) {
      return {
        selectedKin, usefulElement: null, originalElement: null, tabooElement: null, enemyElement: null,
        status: "INVALID_USEFUL_GOD_SELECTION", usefulCandidates, entries: candidateEntries(),
        ruleVersion: "liuyao-useful-god-relations-v2"
      };
    }
    useful = matches[0];
  } else if (candidates.length > 1) {
    return {
      selectedKin, usefulElement: null, originalElement: null, tabooElement: null, enemyElement: null,
      status: "MULTIPLE_USEFUL_GOD", usefulCandidates, entries: candidateEntries(),
      ruleVersion: "liuyao-useful-god-relations-v2"
    };
  }

  const usefulElement = useful.element;
  const originalElement = (["木", "火", "土", "金", "水"] as Element[]).find(element => generates(element, usefulElement))!;
  const tabooElement = (["木", "火", "土", "金", "水"] as Element[]).find(element => controls(element, usefulElement))!;
  const enemyElement = (["木", "火", "土", "金", "水"] as Element[]).find(element => controls(element, originalElement))!;
  const entries: UsefulGodEntry[] = all.map(line => {
    const isSelected = line.source === useful.source && line.position === useful.position && line.kin === selectedKin;
    const role: UsefulGodRole = isSelected ? "用神"
      : line.kin === selectedKin ? "用神候选"
      : line.element === originalElement ? "原神"
      : line.element === tabooElement ? "忌神"
      : line.element === enemyElement ? "仇神" : "其他";
    return { ...line, role };
  });
  return {
    selectedKin,
    selectedCandidate: { source: useful.source, position: useful.position },
    usefulElement, originalElement, tabooElement, enemyElement,
    status: "READY", usefulCandidates, entries,
    ruleVersion: "liuyao-useful-god-relations-v2"
  };
}
