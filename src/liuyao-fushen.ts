import { BRANCHES, BRANCH_ELEMENT, elementRelation, type Branch, type Element, type ElementRelation } from "./five-elements";
import type { LiuYaoChart, NaJiaLine, FuShenLine } from "./liuyao";

export type FuShenRelation = ElementRelation;
export interface FuShenAnalysisEntry {
  position: number;
  hidden: FuShenLine;
  flying: Pick<NaJiaLine, "position" | "branch" | "element" | "kin" | "changing">;
  relation: FuShenRelation;
  relationMeaning: string;
}
export interface FuShenAnalysisReport {
  status: "READY" | "NO_HIDDEN_LINES";
  ruleVersion: "liuyao-fushen-flying-relations-v1";
  entries: FuShenAnalysisEntry[];
  notes: string[];
}

/**
 * Compares each palace-derived hidden line with the visible line occupying
 * the same position. This is a five-element relationship layer only; it
 * does not decide whether a hidden spirit is usable or auspicious.
 */
export function analyzeFuShen(chart: Pick<LiuYaoChart, "lines" | "hiddenLines">): FuShenAnalysisReport {
  const visibleByPosition = new Map<number, NaJiaLine>();
  for (const line of chart.lines) {
    if (!Number.isInteger(line.position) || line.position < 1 || line.position > 6) {
      throw new Error("飞神爻位必须是 1 至 6");
    }
    if (visibleByPosition.has(line.position)) throw new Error("明爻爻位不可重复：" + line.position);
    if (!(BRANCHES as readonly string[]).includes(line.branch)) throw new Error("飞神地支无效");
    if (line.element !== BRANCH_ELEMENT[line.branch as Branch]) throw new Error("飞神地支与五行不一致");
    visibleByPosition.set(line.position, line);
  }
  if (visibleByPosition.size !== 6) throw new Error("明爻资料必须包含完整六个爻位");
  const hiddenPositions = new Set<number>();
  const entries = chart.hiddenLines.map(hidden => {
    if (!Number.isInteger(hidden.position) || hidden.position < 1 || hidden.position > 6) {
      throw new Error("伏神爻位必须是 1 至 6");
    }
    if (hiddenPositions.has(hidden.position)) throw new Error("伏神爻位不可重复：" + hidden.position);
    if (!(BRANCHES as readonly string[]).includes(hidden.branch)) throw new Error("伏神地支无效");
    if (hidden.element !== BRANCH_ELEMENT[hidden.branch as Branch]) throw new Error("伏神地支与五行不一致");
    hiddenPositions.add(hidden.position);
    const flying = visibleByPosition.get(hidden.position);
    if (!flying) throw new Error("找不到伏神对应位置的飞神：" + hidden.position);
    const relation = elementRelation(flying.element, hidden.element);
    const meanings: Record<FuShenRelation, string> = {
      "同我": "飞神与伏神同五行",
      "我生": "飞神五行生伏神",
      "生我": "伏神五行生飞神",
      "我克": "飞神五行克伏神",
      "克我": "伏神五行克飞神"
    };
    return {
      position: hidden.position,
      hidden: { ...hidden },
      flying: {
        position: flying.position, branch: flying.branch, element: flying.element,
        kin: flying.kin, changing: flying.changing
      },
      relation,
      relationMeaning: meanings[relation]
    };
  });
  return {
    status: entries.length ? "READY" : "NO_HIDDEN_LINES",
    ruleVersion: "liuyao-fushen-flying-relations-v1",
    entries,
    notes: [
      "飞神取伏神所在爻位的明爻；伏神来自本卦所属宫位的纯卦六亲。",
      "此模块只描述飞神与伏神的五行生克，不直接断定伏神得用、出伏或吉凶。",
      "伏神旺衰、日月冲合、飞神动变及出伏条件仍需结合独立规则判断。"
    ]
  };
}
