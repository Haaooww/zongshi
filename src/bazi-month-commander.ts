import { BRANCHES, STEMS, type Branch, type Stem } from "./five-elements";
import { HIDDEN_STEMS, tenGod, type HiddenStemRole, type TenGod } from "./bazi-foundation";
import type { BaziChart } from "./bazi-four-pillars";

export interface BaziMonthCommanderInput {
 chart:Pick<BaziChart,"day"|"month"|"year"|"hour">;
 /** Commander stem is supplied from a separately verified seasonal day-count table. */
 commanderStem:Stem;
 sourceLabel:string;
}
export interface BaziMonthCommanderReport {
 dayMaster:Stem;
 monthBranch:Branch;
 commanderStem:Stem;
 commanderRole:HiddenStemRole;
 commanderTenGod:TenGod;
 commanderVisible:boolean;
 visibleOccurrences:Array<{pillar:"年柱"|"月柱"|"日柱"|"时柱";stem:Stem;tenGod:TenGod}>;
 sourceLabel:string;
 ruleVersion:"bazi-month-commander-explicit-stem-v1";
 trace:string[];
 warnings:string[];
}
/**
 * Audits an explicitly supplied 月令司令藏干 and whether that stem is透干.
 * It does not derive the commander by elapsed days because the 分日司令 tables
 * and boundary conventions need a separately selected, verified school profile.
 */
export function analyzeBaziMonthCommander(input:BaziMonthCommanderInput):BaziMonthCommanderReport {
 const monthBranch=input.chart.month.branch as Branch;
 if(!(BRANCHES as readonly string[]).includes(monthBranch)) throw new Error("月支无效");
 if(!(STEMS as readonly string[]).includes(input.commanderStem)) throw new Error("司令天干无效");
 if(typeof input.sourceLabel!=="string"||!input.sourceLabel.trim()) throw new Error("必须注明司令资料来源或流派");
 const commander=HIDDEN_STEMS[monthBranch].find(item=>item.stem===input.commanderStem);
 if(!commander) throw new Error(`司令天干${input.commanderStem}不属于月支${monthBranch}的藏干`);
 const dayMaster=input.chart.day.stem as Stem;
 const labels={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as const;
 const visibleOccurrences=(["year","month","day","hour"] as const)
  .filter(key=>input.chart[key].stem===input.commanderStem)
  .map(key=>({pillar:labels[key],stem:input.commanderStem,tenGod:tenGod(dayMaster,input.commanderStem)}));
 return {
  dayMaster,monthBranch,commanderStem:input.commanderStem,commanderRole:commander.role,
  commanderTenGod:tenGod(dayMaster,input.commanderStem),commanderVisible:visibleOccurrences.length>0,
  visibleOccurrences,sourceLabel:input.sourceLabel,
  ruleVersion:"bazi-month-commander-explicit-stem-v1",
  trace:[
   `月支${monthBranch}所藏司令指定为${input.commanderStem}（${commander.role}）。`,
   `以日主${dayMaster}计算，司令十神为${tenGod(dayMaster,input.commanderStem)}。`,
   visibleOccurrences.length?`司令天干透于：${visibleOccurrences.map(item=>item.pillar).join("、")}。`:"四柱天干未见司令透出。"
  ],
  warnings:[
   "司令天干由调用方按注明的分日司令表提供；本函数不根据出生日期猜测司令深浅。",
   "司令透干只是一项格局证据，不等于格局已经成立；仍需月令、透干、根气、制化与流派条件。",
   "此报告不自动判定正格、变格、从格或专旺格。"
  ]
 };
}
