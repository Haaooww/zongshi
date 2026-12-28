import { hexagramFromBits, type HexagramInfo } from "./hexagrams";
import type { TrigramName } from "./iching";
import { HEAVENLY_STEMS } from "./ganzhi";

export type FiveElement = "木" | "火" | "土" | "金" | "水";
export type SixKin = "父母" | "兄弟" | "子孙" | "妻财" | "官鬼";
export type SixGod = "青龙" | "朱雀" | "勾陈" | "螣蛇" | "白虎" | "玄武";
export interface NaJiaLine {
  position: number;
  stem: string;
  branch: string;
  element: FiveElement;
  kin: SixKin;
  shi: boolean;
  ying: boolean;
  changing: boolean;
  yang?: boolean;
  sixGod?: SixGod;
  void?: boolean;
  changedStem?: string;
  changedBranch?: string;
  changedElement?: FiveElement;
  changedKin?: SixKin;
}
export interface FuShenLine { position: number; kin: SixKin; stem: string; branch: string; element: FiveElement; }
export interface LiuYaoChart {
  hexagram: HexagramInfo;
  palace: TrigramName;
  palaceElement: FiveElement;
  palaceSequence: number;
  shiPosition: number;
  yingPosition: number;
  voidBranches: [string, string];
  hiddenLines: FuShenLine[];
  lines: NaJiaLine[];
}

type NajiaPair = { stem: string; branches: [string, string, string] };
const NAJIA: Record<TrigramName, { inner: NajiaPair; outer: NajiaPair }> = {
  "乾": { inner: { stem: "甲", branches: ["子","寅","辰"] }, outer: { stem: "壬", branches: ["午","申","戌"] } },
  "坤": { inner: { stem: "乙", branches: ["未","巳","卯"] }, outer: { stem: "癸", branches: ["丑","亥","酉"] } },
  "震": { inner: { stem: "庚", branches: ["子","寅","辰"] }, outer: { stem: "庚", branches: ["午","申","戌"] } },
  "巽": { inner: { stem: "辛", branches: ["丑","亥","酉"] }, outer: { stem: "辛", branches: ["未","巳","卯"] } },
  "坎": { inner: { stem: "戊", branches: ["寅","辰","午"] }, outer: { stem: "戊", branches: ["申","戌","子"] } },
  "离": { inner: { stem: "己", branches: ["卯","丑","亥"] }, outer: { stem: "己", branches: ["酉","未","巳"] } },
  "艮": { inner: { stem: "丙", branches: ["辰","午","申"] }, outer: { stem: "丙", branches: ["戌","子","寅"] } },
  "兑": { inner: { stem: "丁", branches: ["巳","卯","丑"] }, outer: { stem: "丁", branches: ["亥","酉","未"] } }
};
const TRIGRAM_BITS: Record<TrigramName, string> = { "乾":"111", "兑":"110", "离":"101", "震":"100", "巽":"011", "坎":"010", "艮":"001", "坤":"000" };
const TRIGRAM_ELEMENT: Record<TrigramName, FiveElement> = {
  "乾":"金", "兑":"金", "离":"火", "震":"木", "巽":"木", "坎":"水", "艮":"土", "坤":"土"
};
const EARTHLY_BRANCHES_FOR_LIUYAO = ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"] as const;
const BRANCH_ELEMENT: Record<string, FiveElement> = {
  "子":"水","丑":"土","寅":"木","卯":"木","辰":"土","巳":"火",
  "午":"火","未":"土","申":"金","酉":"金","戌":"土","亥":"水"
};
const PALACES: { trigram: TrigramName; names: string[] }[] = [
  { trigram:"乾", names:["乾为天","天风姤","天山遁","天地否","风地观","山地剥","火地晋","火天大有"] },
  { trigram:"坤", names:["坤为地","地雷复","地泽临","地天泰","雷天大壮","泽天夬","水天需","水地比"] },
  { trigram:"震", names:["震为雷","雷地豫","雷水解","雷风恒","地风升","水风井","泽风大过","泽雷随"] },
  { trigram:"巽", names:["巽为风","风天小畜","风火家人","风雷益","天雷无妄","火雷噬嗑","山雷颐","山风蛊"] },
  { trigram:"坎", names:["坎为水","水泽节","水雷屯","水火既济","泽火革","雷火丰","地火明夷","地水师"] },
  { trigram:"离", names:["离为火","火山旅","火风鼎","火水未济","山水蒙","风水涣","天水讼","天火同人"] },
  { trigram:"艮", names:["艮为山","山火贲","山天大畜","山泽损","火泽睽","天泽履","风泽中孚","风山渐"] },
  { trigram:"兑", names:["兑为泽","泽水困","泽地萃","泽山咸","水山蹇","地山谦","雷山小过","雷泽归妹"] }
];
const PALACE_BY_NAME = new Map(PALACES.flatMap(p => p.names.map((name, i) => [name, { trigram:p.trigram, sequence:i+1 }] as const)));

export function sixKin(palace: FiveElement, branchElement: FiveElement): SixKin {
  const generates: Record<FiveElement, FiveElement> = { "木":"火","火":"土","土":"金","金":"水","水":"木" };
  const controls: Record<FiveElement, FiveElement> = { "木":"土","土":"水","水":"火","火":"金","金":"木" };
  if (palace === branchElement) return "兄弟";
  if (generates[palace] === branchElement) return "子孙";
  if (generates[branchElement] === palace) return "父母";
  if (controls[palace] === branchElement) return "妻财";
  return "官鬼";
}

/** Jing-Fang palace, Na Jia, six kin and Shi/Ying. Positions are counted from the bottom (1..6). */
export function buildLiuYaoChart(bitsBottomToTop: string, changedBitsBottomToTop: string = bitsBottomToTop, dayStem?: string, dayCycleIndex?: number): LiuYaoChart {
  const hexagram = hexagramFromBits(bitsBottomToTop);
  const palaceInfo = PALACE_BY_NAME.get(hexagram.name);
  if (!palaceInfo) throw new Error("六十四卦宫位资料缺失：" + hexagram.name);
  const palaceElement = TRIGRAM_ELEMENT[palaceInfo.trigram];
  const shiPosition = palaceInfo.sequence === 1 ? 6 : palaceInfo.sequence <= 6 ? palaceInfo.sequence - 1 : palaceInfo.sequence === 7 ? 4 : 3;
  const yingPosition = ((shiPosition - 1 + 3) % 6) + 1;
  const lower = NAJIA[hexagram.lower].inner;
  const upper = NAJIA[hexagram.upper].outer;
  const changedHexagram = hexagramFromBits(changedBitsBottomToTop);
  const changedLower = NAJIA[changedHexagram.lower].inner;
  const changedUpper = NAJIA[changedHexagram.upper].outer;
  const sixGods: SixGod[] = ["青龙","朱雀","勾陈","螣蛇","白虎","玄武"];
  const godStart: Record<string, number> = { "甲":0,"乙":0,"丙":1,"丁":1,"戊":2,"己":3,"庚":4,"辛":4,"壬":5,"癸":5 };
  if (dayStem !== undefined && !Object.prototype.hasOwnProperty.call(godStart, dayStem)) throw new Error("日干必须是甲乙丙丁戊己庚辛壬癸之一");
  if (dayCycleIndex !== undefined && (!Number.isInteger(dayCycleIndex) || dayCycleIndex < 0 || dayCycleIndex > 59)) throw new Error("日干支循环序号必须是 0 至 59");
  if (dayStem !== undefined && dayCycleIndex !== undefined && dayStem !== HEAVENLY_STEMS[dayCycleIndex % 10]) throw new Error("日干与六十甲子循环序号不一致；请使用同一占日资料");
  const voidStart = dayCycleIndex === undefined ? -1 : (10 - Math.floor(dayCycleIndex / 10) * 2 + 12) % 12;
  const voidBranches: [string, string] = dayCycleIndex === undefined ? ["",""] : [EARTHLY_BRANCHES_FOR_LIUYAO[voidStart], EARTHLY_BRANCHES_FOR_LIUYAO[(voidStart + 1) % 12]];
  const lines = Array.from({ length: 6 }, (_, index) => {
    const pair = index < 3 ? lower : upper;
    const branch = pair.branches[index % 3];
    const element = BRANCH_ELEMENT[branch];
    const changedPair = index < 3 ? changedLower : changedUpper;
    const changedBranch = changedPair.branches[index % 3];
    const changedElement = BRANCH_ELEMENT[changedBranch];
    const changing = bitsBottomToTop[index] !== changedBitsBottomToTop[index];
    return {
      position: index + 1, stem: pair.stem, branch, element,
      kin: sixKin(palaceElement, element),
      ...(dayStem !== undefined ? { sixGod: sixGods[(godStart[dayStem] + index) % 6] } : {}),
      ...(dayCycleIndex !== undefined ? { void: voidBranches.includes(branch) } : {}),
      shi: index + 1 === shiPosition, ying: index + 1 === yingPosition,
      changing, yang: bitsBottomToTop[index] === "1",
      ...(changing ? { changedStem: changedPair.stem, changedBranch, changedElement, changedKin: sixKin(palaceElement, changedElement) } : {})
    };
  });
  const palacePureBits = TRIGRAM_BITS[palaceInfo.trigram].repeat(2);
  const palacePureHexagram = hexagramFromBits(palacePureBits);
  const palaceLower = NAJIA[palacePureHexagram.lower].inner;
  const palaceUpper = NAJIA[palacePureHexagram.upper].outer;
  const palaceLines = Array.from({length:6},(_,index)=>{
    const pair=index<3?palaceLower:palaceUpper;
    const branch=pair.branches[index%3];
    const element=BRANCH_ELEMENT[branch];
    return {position:index+1,kin:sixKin(palaceElement,element),stem:pair.stem,branch,element};
  });
  const presentKin = new Set(lines.map(line=>line.kin));
  const hiddenLines: FuShenLine[] = [];
  for (const kin of ["父母","兄弟","子孙","妻财","官鬼"] as SixKin[]) {
    if (presentKin.has(kin)) continue;
    const hidden = palaceLines.find(line=>line.kin===kin);
    if (hidden) hiddenLines.push(hidden);
  }
  return { hexagram, palace: palaceInfo.trigram, palaceElement, palaceSequence: palaceInfo.sequence, shiPosition, yingPosition, voidBranches, hiddenLines, lines };
}
