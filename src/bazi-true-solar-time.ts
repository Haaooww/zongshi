export interface TrueSolarTimeReport {
  civilDate:string;
  civilTime:string;
  solarDate:string;
  solarTime:string;
  longitudeDegrees:number;
  timezoneOffsetMinutes:number;
  longitudeCorrectionMinutes:number;
  equationOfTimeMinutes:number;
  totalCorrectionMinutes:number;
  ruleVersion:"bazi-true-solar-time-noaa-v1";
  warnings:string[];
}
function validDateTime(date:string,time:string):{year:number;month:number;day:number;hour:number;minute:number} {
  const d=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date),t=/^(\d{2}):(\d{2})$/.exec(time);
  if(!d||!t) throw new Error("日期或时间格式无效");
  const [year,month,day]=d.slice(1).map(Number),[hour,minute]=t.slice(1).map(Number);
  const leap=year%4===0&&(year%100!==0||year%400===0);
  const days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  if(month<1||month>12||day<1||day>days[month-1]||hour>23||minute>59) throw new Error("日期或时间不存在");
  return {year,month,day,hour,minute};
}
function dayOfYear(y:number,m:number,d:number):number {
  return Math.floor((Date.UTC(y,m-1,d)-Date.UTC(y,0,0))/86400000);
}
/** NOAA equation-of-time approximation in minutes. */
export function equationOfTimeMinutes(year:number,month:number,day:number,hour:number,minute:number):number {
  const gamma=2*Math.PI/365*(dayOfYear(year,month,day)-1+(hour-12+minute/60)/24);
  return 229.18*(0.000075+0.001868*Math.cos(gamma)-0.032077*Math.sin(gamma)-0.014615*Math.cos(2*gamma)-0.040849*Math.sin(2*gamma));
}
/** Converts local civil clock time to local apparent solar time using longitude and UTC offset. */
export function calculateTrueSolarTime(input:{date:string;time:string;longitudeDegrees:number;timezoneOffsetMinutes:number}):TrueSolarTimeReport {
  const p=validDateTime(input.date,input.time);
  if(!Number.isFinite(input.longitudeDegrees)||input.longitudeDegrees < -180||input.longitudeDegrees>180) throw new Error("经度必须在 -180 至 +180 度之间");
  if(!Number.isInteger(input.timezoneOffsetMinutes)||Math.abs(input.timezoneOffsetMinutes)>840) throw new Error("时区偏移必须在 -840 至 +840 分钟之间");
  const longitudeCorrectionMinutes=4*(input.longitudeDegrees-input.timezoneOffsetMinutes/4);
  const equation=equationOfTimeMinutes(p.year,p.month,p.day,p.hour,p.minute);
  const totalCorrectionMinutes=longitudeCorrectionMinutes+equation;
  const civilUtc=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-input.timezoneOffsetMinutes*60000;
  const solarUtc=civilUtc+totalCorrectionMinutes*60000;
  const solarLocal=new Date(solarUtc+input.timezoneOffsetMinutes*60000);
  const pad=(x:number)=>String(x).padStart(2,"0");
  return {
    civilDate:input.date,civilTime:input.time,solarDate:solarLocal.getUTCFullYear()+"-"+pad(solarLocal.getUTCMonth()+1)+"-"+pad(solarLocal.getUTCDate()),
    solarTime:pad(solarLocal.getUTCHours())+":"+pad(solarLocal.getUTCMinutes()),
    longitudeDegrees:input.longitudeDegrees,timezoneOffsetMinutes:input.timezoneOffsetMinutes,
    longitudeCorrectionMinutes,equationOfTimeMinutes:equation,totalCorrectionMinutes,
    ruleVersion:"bazi-true-solar-time-noaa-v1",
    warnings:[
      "真太阳时由经度修正与均时差近似计算；经度、时区或历史夏令时输入错误会影响结果。",
      "出生时刻接近时辰或日界边界时，应同时查看民用时间与真太阳时两套命盘。",
      "该近似算法不替代专业天文历表与出生地历史时区数据库。"
    ]
  };
}
