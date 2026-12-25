import type { JieBoundary } from "./bazi-four-pillars";

export type JieName = "小寒"|"立春"|"惊蛰"|"清明"|"立夏"|"芒种"|"小暑"|"立秋"|"白露"|"寒露"|"立冬"|"大雪";
export interface SolarTermInstant extends JieBoundary { name:JieName; utcAt:string; targetLongitude:number; }
export interface AdjacentJieReport {
  previous:SolarTermInstant;
  next:SolarTermInstant;
  lichun:SolarTermInstant;
  monthBranch:"寅"|"卯"|"辰"|"巳"|"午"|"未"|"申"|"酉"|"戌"|"亥"|"子"|"丑";
  timezoneOffsetMinutes:number;
  ruleVersion:"zongshi-solar-jie-meeus-low-precision-v1";
  warnings:string[];
}
const TERMS:ReadonlyArray<{name:JieName;month:number;day:number;longitude:number;branch:AdjacentJieReport["monthBranch"]}>= [
  {name:"小寒",month:1,day:5,longitude:285,branch:"丑"},
  {name:"立春",month:2,day:4,longitude:315,branch:"寅"},
  {name:"惊蛰",month:3,day:6,longitude:345,branch:"卯"},
  {name:"清明",month:4,day:5,longitude:15,branch:"辰"},
  {name:"立夏",month:5,day:6,longitude:45,branch:"巳"},
  {name:"芒种",month:6,day:6,longitude:75,branch:"午"},
  {name:"小暑",month:7,day:7,longitude:105,branch:"未"},
  {name:"立秋",month:8,day:8,longitude:135,branch:"申"},
  {name:"白露",month:9,day:8,longitude:165,branch:"酉"},
  {name:"寒露",month:10,day:8,longitude:195,branch:"戌"},
  {name:"立冬",month:11,day:7,longitude:225,branch:"亥"},
  {name:"大雪",month:12,day:7,longitude:255,branch:"子"}
];
const DEG=Math.PI/180;
function normalize360(x:number):number { return ((x%360)+360)%360; }
function signedAngle(x:number):number { return ((x+540)%360)-180; }
/** Apparent geocentric solar longitude using a compact Meeus/NOAA approximation. */
export function apparentSolarLongitude(julianDay:number):number {
  const T=(julianDay-2451545)/36525;
  const L0=normalize360(280.46646+T*(36000.76983+0.0003032*T));
  const M=normalize360(357.52911+T*(35999.05029-0.0001537*T));
  const e=0.016708634-T*(0.000042037+0.0000001267*T);
  const C=(1.914602-T*(0.004817+0.000014*T))*Math.sin(M*DEG)
    +(0.019993-0.000101*T)*Math.sin(2*M*DEG)
    +0.000289*Math.sin(3*M*DEG);
  const trueLongitude=L0+C;
  const omega=125.04-1934.136*T;
  return normalize360(trueLongitude-0.00569-0.00478*Math.sin(omega*DEG));
}
function julianDayFromUnix(ms:number):number { return ms/86400000+2440587.5; }
function solveTermUtc(year:number,term:typeof TERMS[number]):number {
  let guess=Date.UTC(year,term.month-1,term.day,12,0,0);
  for(let i=0;i<12;i++) {
    const longitude=apparentSolarLongitude(julianDayFromUnix(guess));
    const error=signedAngle(longitude-term.longitude);
    guess-=error/0.98564736*86400000;
  }
  return guess;
}
function formatLocal(ms:number,offset:number):string {
  const d=new Date(ms+offset*60000);
  const p=(n:number)=>String(n).padStart(2,"0");
  return d.getUTCFullYear()+"-"+p(d.getUTCMonth()+1)+"-"+p(d.getUTCDate())+"T"+p(d.getUTCHours())+":"+p(d.getUTCMinutes());
}
function termForYear(year:number,term:typeof TERMS[number],offset:number):SolarTermInstant {
  const utc=solveTermUtc(year,term);
  return {name:term.name,at:formatLocal(utc,offset),utcAt:new Date(utc).toISOString(),monthBranch:term.branch,targetLongitude:term.longitude};
}
/**
 * Finds the exact adjacent Jie instants around a local birth time. The algorithm
 * is an offline low-precision ephemeris; it avoids a fixed Gregorian-date table.
 */
export function calculateAdjacentJieForBirth(input:{date:string;time:string;timezoneOffsetMinutes:number}):AdjacentJieReport {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(input.date)||!/^\d{2}:\d{2}$/.test(input.time)) throw new Error("出生日期或时间格式无效");
  if(!Number.isInteger(input.timezoneOffsetMinutes)||Math.abs(input.timezoneOffsetMinutes)>14*60) throw new Error("时区偏移必须是有效分钟数（-840 至 +840）");
  const [y,mo,d]=input.date.split("-").map(Number),[h,mi]=input.time.split(":").map(Number);
  const check=new Date(Date.UTC(y,mo-1,d,h,mi));
  if(check.getUTCFullYear()!==y||check.getUTCMonth()+1!==mo||check.getUTCDate()!==d||h>23||mi>59) throw new Error("出生日期或时间不存在");
  const birthUtc=Date.UTC(y,mo-1,d,h,mi)-input.timezoneOffsetMinutes*60000;
  const terms:SolarTermInstant[]=[];
  for(let year=y-1;year<=y+1;year++) for(const item of TERMS) terms.push(termForYear(year,item,input.timezoneOffsetMinutes));
  terms.sort((a,b)=>a.utcAt.localeCompare(b.utcAt));
  const previous=[...terms].reverse().find(x=>Date.parse(x.utcAt)<=birthUtc);
  const next=terms.find(x=>Date.parse(x.utcAt)>birthUtc);
  const lichun=terms.find(x=>x.name==="立春"&&x.at.startsWith(String(y)+"-"));
  if(!previous||!next||!lichun) throw new Error("无法覆盖出生时刻的节气范围");
  return {
    previous,next,lichun,monthBranch:previous.monthBranch,
    timezoneOffsetMinutes:input.timezoneOffsetMinutes,
    ruleVersion:"zongshi-solar-jie-meeus-low-precision-v1",
    warnings:[
      "节气采用离线低精度太阳视黄经近似算法，不等同国家授时中心或专业天文历表；临界时刻、历史日期及高精度排盘必须以权威历表复核。",
      "时区偏移由用户提供；本模块不自动识别出生地历史时区、夏令时或经度真太阳时。",
      "算法用于自动生成节气候选与简化体验，不应把交节临界分钟当成已验证的天文精确值。"
    ]
  };
}
