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

import type { BaziAnalysisReport } from "./bazi-analysis";

export interface BaziMonthCommanderSegment {
  fromHour:number;
  toHour:number;
  stem:Stem;
  role:HiddenStemRole;
}
export interface BaziMonthCommanderProfile {
  id:string;
  name:string;
  source:string;
  byMonthBranch:Partial<Record<Branch,readonly BaziMonthCommanderSegment[]>>;
}
export interface BaziTimedMonthCommanderReport extends Omit<BaziMonthCommanderReport,"ruleVersion"> {
  elapsedHours:number;
  profileId:string;
  profileName:string;
  interval:{fromHour:number;toHour:number};
  ruleVersion:"bazi-month-commander-profile-v1";
}
/**
 * Resolves 分日司令 only from an explicitly supplied school-specific table.
 * No universal day-count table is embedded or silently assumed.
 */
export function resolveBaziMonthCommanderByElapsedTime(
 report:BaziAnalysisReport,
 elapsedMillisecondsAfterJie:number,
 profile:BaziMonthCommanderProfile
):BaziTimedMonthCommanderReport {
 if(!Number.isFinite(elapsedMillisecondsAfterJie)||elapsedMillisecondsAfterJie<0) throw new Error("交节后经过时长必须为非负毫秒数");
 if(!profile.id.trim()||!profile.name.trim()||!profile.source.trim()) throw new Error("司令规则必须注明编号、流派名称与来源");
 const monthBranch=report.chart.month.branch as Branch;
 const segments=profile.byMonthBranch[monthBranch];
 if(!segments?.length) throw new Error("当前流派未提供"+monthBranch+"月的分日司令表，不能自动猜测");
 const ordered=[...segments].sort((a,b)=>a.fromHour-b.fromHour);
 if(ordered[0].fromHour!==0) throw new Error("分日司令表必须从交节后 0 小时开始覆盖");
 for(let i=0;i<ordered.length;i++){
  const item=ordered[i];
  if(!Number.isFinite(item.fromHour)||!(Number.isFinite(item.toHour)||item.toHour===Infinity)||item.fromHour<0||item.toHour<=item.fromHour) throw new Error("分日司令区间无效");
  const hidden=HIDDEN_STEMS[monthBranch].find(x=>x.stem===item.stem&&x.role===item.role);
  if(!hidden) throw new Error("司令干"+item.stem+"（"+item.role+"）不属于月支"+monthBranch+"的藏干");
  if(i>0&&ordered[i-1].toHour!==item.fromHour) throw new Error("分日司令区间必须连续，不得重叠或留空");
 }
 const elapsedHours=elapsedMillisecondsAfterJie/3600000;
 const selectedIndex=ordered.findIndex(x=>elapsedHours>=x.fromHour&&elapsedHours<x.toHour);
 if(selectedIndex<0) throw new Error("当前交节后时长超出分日司令表覆盖范围");
 const selected=ordered[selectedIndex];
 const base=analyzeBaziMonthCommander({chart:report.chart,commanderStem:selected.stem,sourceLabel:profile.source});
 return {
  ...base,elapsedHours,profileId:profile.id,profileName:profile.name,
  interval:{fromHour:selected.fromHour,toHour:selected.toHour},
  ruleVersion:"bazi-month-commander-profile-v1",
  trace:[...base.trace,"出生时刻距交节 "+elapsedHours.toFixed(4)+" 小时，命中"+profile.name+"的 "+selected.fromHour+" 至 "+(selected.toHour===Infinity?"无上限":selected.toHour)+" 小时区间。"],
  warnings:[...base.warnings,"该结果仅代表所选司令表口径；不同门派分段可能不同。交节与出生时刻必须使用同一时区及时间校正口径。"]
 };
}

/** Local-wall-clock adapter for callers that already know the matching Jie instant. */
export function resolveBaziMonthCommanderForBirth(
 report:BaziAnalysisReport,
 birthAtLocal:string,
 jieAtLocal:string,
 profile:BaziMonthCommanderProfile
):BaziTimedMonthCommanderReport {
 const parse=(value:string):number=>{
  const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if(!m) throw new Error("出生与交节时间必须为 YYYY-MM-DDTHH:mm");
  const [y,mo,d,h,mi]=m.slice(1).map(Number);
  const leap=y%4===0&&(y%100!==0||y%400===0),days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  if(mo<1||mo>12||d<1||d>days[mo-1]||h>23||mi>59) throw new Error("出生或交节时间无效");
  return Date.UTC(y,mo-1,d,h,mi);
 };
 const birthMs=parse(birthAtLocal),jieMs=parse(jieAtLocal);
 if(birthMs<jieMs) throw new Error("所选交节时刻必须不晚于出生时刻");
 return resolveBaziMonthCommanderByElapsedTime(report,birthMs-jieMs,profile);
}
