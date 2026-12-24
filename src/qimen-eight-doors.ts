import type { DunType } from "./qimen-earth-plate";
export type QiMenDoor="休门"|"生门"|"伤门"|"杜门"|"景门"|"死门"|"惊门"|"开门";
export type QiMenPalace=1|2|3|4|5|6|7|8|9;
export interface QiMenEightDoorsInput { dunType:DunType; chiefDoor:QiMenDoor; chiefDoorPalace:QiMenPalace; center寄Palace?:Exclude<QiMenPalace,5>; }
export interface QiMenDoorPosition { palace:QiMenPalace; door:QiMenDoor; sequence:number; }
const RING:readonly Exclude<QiMenPalace,5>[]=[1,8,3,4,9,2,7,6];
const DOORS:readonly QiMenDoor[]=["休门","生门","伤门","杜门","景门","死门","惊门","开门"];
/** Arranges 八门 from an explicitly supplied 值使门落宫; it does not infer 值使. */
export function arrangeQiMenEightDoors(input:QiMenEightDoorsInput):{input:QiMenEightDoorsInput;positions:QiMenDoorPosition[];ruleVersion:"qimen-eight-doors-explicit-duty-door-v1";trace:string[];warnings:string[]}{
 if(input.dunType!=="阳遁"&&input.dunType!=="阴遁")throw new Error("遁局无效");
 if(!DOORS.includes(input.chiefDoor))throw new Error("值使门无效");
 if(!Number.isInteger(input.chiefDoorPalace)||input.chiefDoorPalace<1||input.chiefDoorPalace>9)throw new Error("值使门宫位无效");
 let start=input.chiefDoorPalace;if(start===5){if(!input.center寄Palace||input.center寄Palace===5)throw new Error("值使门落中五宫须明确寄宫");start=input.center寄Palace;}
 const startIndex=RING.indexOf(start as Exclude<QiMenPalace,5>),doorIndex=DOORS.indexOf(input.chiefDoor),direction=input.dunType==="阳遁"?1:-1;
 const positions=DOORS.map((_,i)=>({palace:RING[(startIndex+direction*i+RING.length*2)%RING.length],door:DOORS[(doorIndex+i)%DOORS.length],sequence:i+1}));
 return {input,positions,ruleVersion:"qimen-eight-doors-explicit-duty-door-v1",trace:[`值使门${input.chiefDoor}落${input.chiefDoorPalace}宫。`,`按${input.dunType}${direction===1?"顺":"逆"}宫布列八门。`],warnings:["值使门及其落宫必须先由时干、值符值使规则和局数计算得出；本层不自动定值使。","八门落宫转布存在转盘/飞盘及寄宫流派细节，需使用选定门派的盘例校准。","本层未处理门迫、击刑、入墓、伏吟反吟、空亡及门星神组合格局。"]};
}
