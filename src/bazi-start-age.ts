import { determineLuckCycleDirection, type LuckCycleSex, type LuckCycleDirection } from "./bazi-luck-cycles";
import type { Stem } from "./five-elements";

export interface BaziStartAgeInput {
  birthAt: string;
  previousJieAt: string;
  nextJieAt: string;
  yearStem: Stem;
  sex: LuckCycleSex;
  convention?: "three-days-one-year-v1";
}
export interface BaziStartAgeReport {
  direction: LuckCycleDirection;
  referenceJieAt: string;
  distanceMilliseconds: number;
  distanceDays: number;
  startAgeYears: number;
  startAgeDisplay: string;
  startAtLocal: string;
  ruleVersion: "bazi-start-age-three-days-one-year-v1";
  trace: string[];
  warnings: string[];
}
function parseLocal(value:string):number {
  const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if(!m) throw new Error("日期时间必须为 YYYY-MM-DDTHH:mm");
  const [y,mo,d,h,mi]=m.slice(1).map(Number);
  const leap=y%4===0&&(y%100!==0||y%400===0);
  const days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  if(mo<1||mo>12||d<1||d>days[mo-1]||h>23||mi>59) throw new Error("出生或节气日期时间无效");
  return Date.UTC(y,mo-1,d,h,mi);
}
/** Three solar days to one year; one solar day equals four traditional months. */
export function calculateBaziStartAge(input:BaziStartAgeInput):BaziStartAgeReport {
  const birth=parseLocal(input.birthAt), previous=parseLocal(input.previousJieAt), next=parseLocal(input.nextJieAt);
  if(!(previous<=birth&&birth<=next)) throw new Error("前一节与后一节必须夹住出生时刻");
  if(previous===birth||next===birth) {
    // Exact Jie boundary belongs to the new month; zero distance is valid for that side.
  }
  const direction=determineLuckCycleDirection(input.yearStem,input.sex);
  const referenceJieAt=direction==="顺行"?input.nextJieAt:input.previousJieAt;
  const distanceMilliseconds=Math.abs((direction==="顺行"?next:previous)-birth);
  const distanceDays=distanceMilliseconds/86400000;
  const startAgeYears=distanceDays/3;
  const startAtMs=birth+startAgeYears*365.2425*86400000;
  const startDate=new Date(startAtMs);
  const pad=(n:number)=>String(n).padStart(2,"0");
  const startAtLocal=startDate.getUTCFullYear()+"-"+pad(startDate.getUTCMonth()+1)+"-"+pad(startDate.getUTCDate())+"T"+pad(startDate.getUTCHours())+":"+pad(startDate.getUTCMinutes());
  const totalMonths=Math.floor(startAgeYears*12+1e-9);
  const years=Math.floor(totalMonths/12), months=totalMonths%12;
  const remainingDays=Math.round((startAgeYears*365.2425-years*365.2425-months*30.436875));
  return {
    direction,referenceJieAt,distanceMilliseconds,distanceDays,startAgeYears,startAtLocal,
    startAgeDisplay:years+"年"+months+"个月"+Math.max(0,remainingDays)+"天（约）",
    ruleVersion:"bazi-start-age-three-days-one-year-v1",
    trace:[
      "按年干阴阳与性别判为"+direction+"行。",
      "出生时刻："+input.birthAt+"；采用"+(direction==="顺行"?"下一节":"上一节")+"："+referenceJieAt+"。",
      "出生与交节相距约"+distanceDays.toFixed(3)+"天。",
      "按三日折一岁，起运年龄约"+startAgeYears.toFixed(4)+"岁，推算交运时刻约为"+startAtLocal+"（当地民用时间）。"
    ],
    warnings:[
      "本算法采用常见三日折一岁口径，并以 365.2425 日折算一年生成交运时刻近似值；各派对交节、时刻精度和起运日期细化存在差异。",
      "输入必须是同一出生地点当地民用时间；此处不自动换时区、夏令时或真太阳时。",
      "节气时刻必须来自可信天文历表；若交节时间有误，起运年龄会随之偏差。"
    ]
  };
}
