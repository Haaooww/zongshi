import type { DunType } from "./qimen-earth-plate";

export type QiMenSpirit = "值符"|"螣蛇"|"太阴"|"六合"|"白虎"|"玄武"|"九地"|"九天";
export type QiMenPalaceNo = 1|2|3|4|5|6|7|8|9;
export interface QiMenEightSpiritsInput {
 dunType:DunType;
 chiefPalace:QiMenPalaceNo;
 /** Required when the chief palace is center 5; school-specific 寄宫 must be explicit. */
 center寄Palace?:Exclude<QiMenPalaceNo,5>;
}
export interface QiMenSpiritPosition {
 palace:QiMenPalaceNo;
 spirit:QiMenSpirit;
 sequence:number;
}
export interface QiMenEightSpiritsReport {
 input:QiMenEightSpiritsInput;
 positions:QiMenSpiritPosition[];
 ruleVersion:"qimen-eight-spirits-explicit-chief-palace-v1";
 trace:string[];
 warnings:string[];
}
const PALACE_RING:readonly Exclude<QiMenPalaceNo,5>[]=[1,8,3,4,9,2,7,6];
const SPIRITS:readonly QiMenSpirit[]=["值符","螣蛇","太阴","六合","白虎","玄武","九地","九天"];
/** Places the eight spirits from an explicitly supplied 值符宫 using a selected dun direction. */
export function arrangeQiMenEightSpirits(input:QiMenEightSpiritsInput):QiMenEightSpiritsReport {
 if(input.dunType!=="阳遁"&&input.dunType!=="阴遁") throw new Error("遁局类型无效");
 if(!Number.isInteger(input.chiefPalace)||input.chiefPalace<1||input.chiefPalace>9) throw new Error("值符宫必须为一至九宫");
 let start=input.chiefPalace;
 if(start===5) {
  if(!input.center寄Palace||input.center寄Palace===5) throw new Error("值符落中五宫时必须明确指定寄宫");
  start=input.center寄Palace;
 }
 const startIndex=PALACE_RING.indexOf(start as Exclude<QiMenPalaceNo,5>);
 if(startIndex<0) throw new Error("值符寄宫无效");
 const direction=input.dunType==="阳遁"?1:-1;
 const positions=SPIRITS.map((spirit,index)=>({
  palace:PALACE_RING[(startIndex+direction*index+PALACE_RING.length*2)%PALACE_RING.length],
  spirit,sequence:index+1
 }));
 return {
  input,positions,ruleVersion:"qimen-eight-spirits-explicit-chief-palace-v1",
  trace:[
   `采用${input.dunType}，值符起宫为${input.chiefPalace}。`,
   ...(input.chiefPalace===5?[`中五宫按调用方指定寄${input.center寄Palace}宫处理。`]:[]),
   `八神按值符、螣蛇、太阴、六合、白虎、玄武、九地、九天次序${direction===1?"顺布":"逆布"}。`
  ],
  warnings:[
   "值符宫必须由完整九星盘及值符规则先行确定；本函数不会自行寻找值符。",
   "本层只处理八神布列；不同阴阳遁、转盘/飞盘及门派布神口径须以指定流派盘例复核。",
   "中五寄宫必须由调用方明确提供，禁止默认假定寄宫。"
  ]
 };
}
