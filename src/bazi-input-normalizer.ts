/**
 * Normalizes beginner-friendly birth date/time input into the engine's canonical
 * local civil formats. It never guesses invalid dates or silently changes timezone.
 */
export type NormalizedBirthInput = { value: string; valid: boolean; message?: string };

function validDate(year:number,month:number,day:number):boolean {
  if(!Number.isInteger(year)||year<1||year>9999||month<1||month>12) return false;
  const leap=year%4===0&&(year%100!==0||year%400===0);
  const days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  return day>=1&&day<=days[month-1];
}
function pad(n:number):string { return String(n).padStart(2,"0"); }

export function normalizeBirthDateInput(raw:string):NormalizedBirthInput {
  const value=raw.trim();
  if(!value) return {value:"",valid:false,message:"请输入出生日期。"};
  let y=0,m=0,d=0;
  let match=/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?$/.exec(value);
  if(match){y=Number(match[1]);m=Number(match[2]);d=Number(match[3]);}
  else {
    match=/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(value);
    if(match){d=Number(match[1]);m=Number(match[2]);y=Number(match[3]);}
    else {
      const digits=value.replace(/\D/g,"");
      if(digits.length!==8) return {value,valid:false,message:"日期格式无法识别。可输入 1990-01-25、25/01/1990 或 19900125。"};
      if(/^(17|18|19|20|21)\d{6}$/.test(digits)){y=Number(digits.slice(0,4));m=Number(digits.slice(4,6));d=Number(digits.slice(6,8));}
      else {d=Number(digits.slice(0,2));m=Number(digits.slice(2,4));y=Number(digits.slice(4,8));}
    }
  }
  if(!validDate(y,m,d)) return {value,valid:false,message:"这个公历日期不存在，请检查年月日及闰年。"};
  return {value:String(y).padStart(4,"0")+"-"+pad(m)+"-"+pad(d),valid:true};
}

export function normalizeBirthTimeInput(raw:string):NormalizedBirthInput {
  const original=raw.trim();
  if(!original) return {value:"",valid:false,message:"请输入出生时间；不确定时请使用“不知道出生时辰”模式。"};
  const lower=original.toLowerCase().replace(/\s+/g,"");
  if(["午夜","半夜","midnight"].includes(lower)) return {value:"00:00",valid:true};
  if(["中午","noon"].includes(lower)) return {value:"12:00",valid:true};
  let value=lower;
  const isPm=/(下午|傍晚|晚上|pm)$/.test(value);
  const isAm=/(凌晨|半夜|早上|上午|am)$/.test(value);
  const isLateNight=/^(晚上|半夜)12/.test(value);
  value=value.replace(/凌晨|半夜|早上|上午|下午|傍晚|晚上|am|pm/g,"").replace(/点半|时半/g,":30").replace(/点钟|点|时/g,":").replace(/分/g,"").replace(/:$/,"");
  value=value.replace(/[.：]/g,":");
  let hour:number,minute=0;
  let match=/^(\d{1,2}):(\d{1,2})$/.exec(value);
  if(match){hour=Number(match[1]);minute=Number(match[2]);}
  else if(/^\d{3,4}$/.test(value)){const digits=value.padStart(4,"0");hour=Number(digits.slice(0,2));minute=Number(digits.slice(2));}
  else if(/^\d{1,2}$/.test(value)){hour=Number(value);}
  else return {value:original,valid:false,message:"时间格式无法识别。可输入 08:30、0830、早上8点半或晚上8:30。"};
  if(minute>59) return {value:original,valid:false,message:"分钟必须在 00 至 59 之间。"};
  if(isLateNight&&hour===12){hour=0;}
  else if(isAm||isPm){
    if(hour<1||hour>12) return {value:original,valid:false,message:"使用上午/下午或 AM/PM 时，小时请填写 1 至 12。"};
    if(isPm&&hour!==12) hour+=12;
    if(isAm&&hour===12) hour=0;
  }
  if(hour>23) return {value:original,valid:false,message:"小时必须在 00 至 23 之间。"};
  return {value:pad(hour)+":"+pad(minute),valid:true};
}
