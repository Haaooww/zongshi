import { controls, generates, type Element } from "./five-elements";
import type { LiuYaoChart, SixKin } from "./liuyao";

export type UsefulGodRole = "用神" | "用神候选" | "原神" | "忌神" | "仇神" | "其他";
export interface UsefulGodEntry {
  source: "明爻" | "伏神";
  position: number;
  kin: SixKin;
  branch: string;
  element: Element;
  role: UsefulGodRole;
  changing: boolean;
}
export interface UsefulGodReport {
  selectedKin: SixKin;
  usefulElement: Element | null;
  originalElement: Element | null;
  tabooElement: Element | null;
  enemyElement: Element | null;
  status: "READY" | "MISSING_USEFUL_GOD" | "MULTIPLE_USEFUL_GOD";
  usefulCandidates: Array<{ source: "明爻" | "伏神"; position: number; branch: string; element: Element; changing: boolean }>;
  entries: UsefulGodEntry[];
  ruleVersion: "liuyao-useful-god-relations-v1";
  notes: string[];
}

/**
 * Relationship layer only: selects a six-kin category and traces its
 * generating/controlling elements. It deliberately does not judge strength,
 * auspiciousness, or timing.
 */
export function analyzeUsefulGod(chart: Pick<LiuYaoChart, "lines" | "hiddenLines">, selectedKin: SixKin): UsefulGodReport {
  const visible = chart.lines.map(line => ({ source: "明爻" as const, position: line.position, kin: line.kin, branch: line.branch, element: line.element, changing: line.changing }));
  const hidden = chart.hiddenLines.map(line => ({ source: "伏神" as const, position: line.position, kin: line.kin, branch: line.branch, element: line.element, changing: false }));
  const all = [...visible, ...hidden];
  const candidates = all.filter(line => line.kin === selectedKin);
  const usefulCandidates = candidates.map(({source,position,branch,element,changing})=>({source,position,branch,element,changing}));
  if (candidates.length > 1) {
    return {
      selectedKin, usefulElement:null, originalElement:null, tabooElement:null, enemyElement:null,
      status:"MULTIPLE_USEFUL_GOD", usefulCandidates,
      entries:all.map(line=>({...line,role:(line.kin===selectedKin?"用神候选":"其他") as UsefulGodRole})),
      ruleVersion:"liuyao-useful-god-relations-v1",
      notes:["发现多个同类六亲候选；系统不会擅自选择第一爻。","请结合占问事项、世应、动静、旺衰及所采用门派规则确认主用神；确认前不建立原神、忌神、仇神关系。"]
    };
  }
  const useful = candidates[0];
  if (!useful) {
    return {
      selectedKin, usefulElement: null, originalElement: null, tabooElement: null, enemyElement: null,
      status: "MISSING_USEFUL_GOD", usefulCandidates, entries: all.map(line => ({ ...line, role: "其他" })),
      ruleVersion: "liuyao-useful-god-relations-v1",
      notes: ["本卦明爻与当前伏神资料均未找到所选六亲；需检查伏神取法或重新确认用神。", "本模块不自动替用户决定事项用神。"]
    };
  }
  const usefulElement = useful.element;
  const originalElement = (["木","火","土","金","水"] as Element[]).find(element => generates(element, usefulElement))!;
  const tabooElement = (["木","火","土","金","水"] as Element[]).find(element => controls(element, usefulElement))!;
  const enemyElement = (["木","火","土","金","水"] as Element[]).find(element => controls(element, originalElement))!;
  const entries: UsefulGodEntry[] = all.map(line => {
    const role: UsefulGodRole = line.kin === selectedKin ? "用神"
      : line.element === originalElement ? "原神"
      : line.element === tabooElement ? "忌神"
      : line.element === enemyElement ? "仇神" : "其他";
    return { ...line, role };
  });
  return {
    selectedKin, usefulElement, originalElement, tabooElement, enemyElement, status: "READY", usefulCandidates, entries,
    ruleVersion: "liuyao-useful-god-relations-v1",
    notes: ["此处只按五行生克建立角色关系，不把关系直接等同旺衰或吉凶。", "用神由使用者按占问事项选择；多现、伏藏、动变及日月影响需结合后续规则复核。"]
  };
}
