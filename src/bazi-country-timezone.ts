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
 {code:"PK",name:"巴基斯坦",timeZone:"Asia/Karachi"},
 {code:"BD",name:"孟加拉国",timeZone:"Asia/Dhaka"},
 {code:"NP",name:"尼泊尔",timeZone:"Asia/Kathmandu"},
 {code:"LK",name:"斯里兰卡",timeZone:"Asia/Colombo"},
 {code:"MM",name:"缅甸",timeZone:"Asia/Yangon"},
 {code:"KH",name:"柬埔寨",timeZone:"Asia/Phnom_Penh"},
 {code:"LA",name:"老挝",timeZone:"Asia/Vientiane"},
 {code:"BN",name:"文莱",timeZone:"Asia/Brunei"},
 {code:"MN",name:"蒙古国",timeZone:"Asia/Ulaanbaatar"},
 {code:"AF",name:"阿富汗",timeZone:"Asia/Kabul"},
 {code:"KZ",name:"哈萨克斯坦（阿拉木图）",timeZone:"Asia/Almaty"},
 {code:"UZ",name:"乌兹别克斯坦",timeZone:"Asia/Tashkent"},
 {code:"IL",name:"以色列",timeZone:"Asia/Jerusalem"},
 {code:"IR",name:"伊朗",timeZone:"Asia/Tehran"},
 {code:"IQ",name:"伊拉克",timeZone:"Asia/Baghdad"},
 {code:"AU",name:"澳大利亚（悉尼）",timeZone:"Australia/Sydney"},
 {code:"NZ",name:"新西兰",timeZone:"Pacific/Auckland"},
 {code:"GB",name:"英国",timeZone:"Europe/London"},
 {code:"FR",name:"法国",timeZone:"Europe/Paris"},
 {code:"DE",name:"德国",timeZone:"Europe/Berlin"},
 {code:"NL",name:"荷兰",timeZone:"Europe/Amsterdam"},
 {code:"IT",name:"意大利",timeZone:"Europe/Rome"},
 {code:"ES",name:"西班牙",timeZone:"Europe/Madrid"},
 {code:"SE",name:"瑞典",timeZone:"Europe/Stockholm"},
 {code:"NO",name:"挪威",timeZone:"Europe/Oslo"},
 {code:"FI",name:"芬兰",timeZone:"Europe/Helsinki"},
 {code:"DK",name:"丹麦",timeZone:"Europe/Copenhagen"},
 {code:"IE",name:"爱尔兰",timeZone:"Europe/Dublin"},
 {code:"CH",name:"瑞士",timeZone:"Europe/Zurich"},
 {code:"BE",name:"比利时",timeZone:"Europe/Brussels"},
 {code:"PL",name:"波兰",timeZone:"Europe/Warsaw"},
 {code:"GR",name:"希腊",timeZone:"Europe/Athens"},
 {code:"UA",name:"乌克兰（基辅）",timeZone:"Europe/Kyiv"},
 {code:"RU",name:"俄罗斯（莫斯科）",timeZone:"Europe/Moscow"},
 {code:"TR",name:"土耳其",timeZone:"Europe/Istanbul"},
 {code:"AE",name:"阿联酋",timeZone:"Asia/Dubai"},
 {code:"SA",name:"沙特阿拉伯",timeZone:"Asia/Riyadh"},
 {code:"QA",name:"卡塔尔",timeZone:"Asia/Qatar"},
 {code:"KW",name:"科威特",timeZone:"Asia/Kuwait"},
 {code:"OM",name:"阿曼",timeZone:"Asia/Muscat"},
 {code:"ZA",name:"南非",timeZone:"Africa/Johannesburg"},
 {code:"EG",name:"埃及",timeZone:"Africa/Cairo"},
 {code:"NG",name:"尼日利亚",timeZone:"Africa/Lagos"},
 {code:"KE",name:"肯尼亚",timeZone:"Africa/Nairobi"},
 {code:"US",name:"美国（纽约）",timeZone:"America/New_York"},
 {code:"CA",name:"加拿大（多伦多）",timeZone:"America/Toronto"},
 {code:"MX",name:"墨西哥（墨西哥城）",timeZone:"America/Mexico_City"},
 {code:"BR",name:"巴西（圣保罗）",timeZone:"America/Sao_Paulo"},
 {code:"CL",name:"智利（圣地亚哥）",timeZone:"America/Santiago"},
 {code:"AR",name:"阿根廷",timeZone:"America/Argentina/Buenos_Aires"}
];
export function getBirthCountryTimeZone(countryName:string):string {
 return BAZI_BIRTH_COUNTRIES.find(x=>x.name===countryName)?.timeZone??"Asia/Kuala_Lumpur";
}
export function getCountryTimezoneOffsetMinutes(countryName:string,date:string,time:string):number {
 const zone=getBirthCountryTimeZone(countryName);
 const [y,m,d]=date.split("-").map(Number),[hh,mm]=time.split(":").map(Number);
 const utcGuess=Date.UTC(y,m-1,d,hh,mm);
 const offsetAt=(instant:number)=>{
  const parts=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(instant));
  const v=Object.fromEntries(parts.map(p=>[p.type,p.value]));
  const represented=Date.UTC(Number(v.year),Number(v.month)-1,Number(v.day),Number(v.hour),Number(v.minute));
  return (represented-instant)/60000;
 };
 try {
  let offset=offsetAt(utcGuess);
  // Re-evaluate at the UTC instant implied by the first offset, covering DST changes.
  offset=offsetAt(utcGuess-offset*60000);
  if(offset>840||offset< -840||!Number.isFinite(offset)) throw new Error("Invalid timezone offset");
  return offset;
 } catch {
  const fallback:Record<string,number>={"Asia/Kuala_Lumpur":480,"Asia/Singapore":480,"Asia/Shanghai":480,"Asia/Hong_Kong":480,"Asia/Taipei":480,"Asia/Macau":480,"Asia/Jakarta":420,"Asia/Bangkok":420,"Asia/Ho_Chi_Minh":420,"Asia/Manila":480,"Asia/Tokyo":540,"Asia/Seoul":540,"Asia/Kolkata":330,"Asia/Karachi":300,"Asia/Dhaka":360,"Asia/Kathmandu":345,"Asia/Colombo":330,"Asia/Yangon":390,"Asia/Phnom_Penh":420,"Asia/Vientiane":420,"Asia/Brunei":480,"Asia/Ulaanbaatar":480,"Asia/Kabul":270,"Asia/Almaty":300,"Asia/Tashkent":300,"Asia/Jerusalem":120,"Asia/Tehran":210,"Asia/Baghdad":180,"Australia/Sydney":600,"Pacific/Auckland":720,"Europe/London":0,"Europe/Paris":60,"Europe/Berlin":60,"Europe/Amsterdam":60,"Europe/Rome":60,"Europe/Madrid":60,"Europe/Stockholm":60,"Europe/Oslo":60,"Europe/Helsinki":120,"Europe/Copenhagen":60,"Europe/Dublin":0,"Europe/Zurich":60,"Europe/Brussels":60,"Europe/Warsaw":60,"Europe/Athens":120,"Europe/Kyiv":120,"Europe/Moscow":180,"Europe/Istanbul":180,"Asia/Dubai":240,"Asia/Riyadh":180,"Asia/Qatar":180,"Asia/Kuwait":180,"Asia/Muscat":240,"Africa/Johannesburg":120,"Africa/Cairo":120,"Africa/Lagos":60,"Africa/Nairobi":180,"America/New_York":-300,"America/Toronto":-300,"America/Mexico_City":-360,"America/Sao_Paulo":-180,"America/Argentina/Buenos_Aires":-180,"America/Santiago":-240};
  return fallback[zone]??480;
 }
}
export function getBirthCountryTimezoneNote(countryName:string):string {
 const multi=["美国（纽约）","加拿大（多伦多）","澳大利亚（悉尼）","印度尼西亚（雅加达）","俄罗斯（莫斯科）","巴西（圣保罗）","墨西哥（墨西哥城）","哈萨克斯坦（阿拉木图）","乌克兰（基辅）"];
 return multi.includes(countryName)?"该国家横跨多个时区，当前按所列主要城市时区计算；若出生地不在该时区，结果可能有偏差。":"系统按该国家常用时区及出生日期对应的时区规则换算；若出生地位于特殊地区，仍需核对当地历史时区。";
}
