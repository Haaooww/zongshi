export interface BaziBirthCountry { code:string; name:string; timeZone:string; }
export const BAZI_BIRTH_COUNTRIES:BaziBirthCountry[]=[
 {code:"MY",name:"马来西亚",timeZone:"Asia/Kuala_Lumpur"},
 {code:"SG",name:"新加坡",timeZone:"Asia/Singapore"},
 {code:"CN",name:"中国",timeZone:"Asia/Shanghai"},
 {code:"HK",name:"中国香港",timeZone:"Asia/Hong_Kong"},
 {code:"TW",name:"中国台湾",timeZone:"Asia/Taipei"},
 {code:"MO",name:"中国澳门",timeZone:"Asia/Macau"},
 {code:"ID",name:"印度尼西亚（雅加达）",timeZone:"Asia/Jakarta"},
 {code:"TH",name:"泰国",timeZone:"Asia/Bangkok"},
 {code:"VN",name:"越南",timeZone:"Asia/Ho_Chi_Minh"},
 {code:"PH",name:"菲律宾",timeZone:"Asia/Manila"},
 {code:"JP",name:"日本",timeZone:"Asia/Tokyo"},
 {code:"KR",name:"韩国",timeZone:"Asia/Seoul"},
 {code:"IN",name:"印度",timeZone:"Asia/Kolkata"},
 {code:"AU",name:"澳大利亚（悉尼）",timeZone:"Australia/Sydney"},
 {code:"NZ",name:"新西兰",timeZone:"Pacific/Auckland"},
 {code:"GB",name:"英国",timeZone:"Europe/London"},
 {code:"FR",name:"法国",timeZone:"Europe/Paris"},
 {code:"DE",name:"德国",timeZone:"Europe/Berlin"},
 {code:"RU",name:"俄罗斯（莫斯科）",timeZone:"Europe/Moscow"},
 {code:"TR",name:"土耳其",timeZone:"Europe/Istanbul"},
 {code:"AE",name:"阿联酋",timeZone:"Asia/Dubai"},
 {code:"SA",name:"沙特阿拉伯",timeZone:"Asia/Riyadh"},
 {code:"ZA",name:"南非",timeZone:"Africa/Johannesburg"},
 {code:"US",name:"美国（纽约）",timeZone:"America/New_York"},
 {code:"CA",name:"加拿大（多伦多）",timeZone:"America/Toronto"},
 {code:"MX",name:"墨西哥（墨西哥城）",timeZone:"America/Mexico_City"},
 {code:"BR",name:"巴西（圣保罗）",timeZone:"America/Sao_Paulo"},
 {code:"AR",name:"阿根廷",timeZone:"America/Argentina/Buenos_Aires"}
];
export function getBirthCountryTimeZone(countryName:string):string {
 return BAZI_BIRTH_COUNTRIES.find(x=>x.name===countryName)?.timeZone??"Asia/Kuala_Lumpur";
}
export function getCountryTimezoneOffsetMinutes(countryName:string,date:string,time:string):number {
 const zone=getBirthCountryTimeZone(countryName);
 const [y,m,d]=date.split("-").map(Number),[hh,mm]=time.split(":").map(Number);
 const utcGuess=Date.UTC(y,m-1,d,hh,mm);
 const parts=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(utcGuess));
 const v=Object.fromEntries(parts.map(p=>[p.type,p.value]));
 const represented=Date.UTC(Number(v.year),Number(v.month)-1,Number(v.day),Number(v.hour),Number(v.minute));
 let offset=(represented-utcGuess)/60000;
 if(offset>840||offset< -840||!Number.isFinite(offset)) throw new Error("无法识别出生国家的当地时区。");
 return offset;
}
export function getBirthCountryTimezoneNote(countryName:string):string {
 const multi=["美国（纽约）","加拿大（多伦多）","澳大利亚（悉尼）","印度尼西亚（雅加达）","俄罗斯（莫斯科）","巴西（圣保罗）","墨西哥（墨西哥城）"];
 return multi.includes(countryName)?"该国家横跨多个时区，当前按所列主要城市时区计算；若出生地不在该时区，结果可能有偏差。":"已按该国家常用时区及出生日期对应的夏令时规则换算。";
}
