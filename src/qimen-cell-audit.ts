import type { Element } from "./five-elements";
export type QiMenStar="天蓬"|"天芮"|"天冲"|"天辅"|"天禽"|"天心"|"天柱"|"天任"|"天英";
export type QiMenDoor="休门"|"生门"|"伤门"|"杜门"|"景门"|"死门"|"惊门"|"开门";
export type QiMenSpirit="值符"|"螣蛇"|"太阴"|"六合"|"白虎"|"玄武"|"九地"|"九天";
export type QiMenPalace=1|2|3|4|5|6|7|8|9;
const PALACE_ELEMENT:Readonly<Record<QiMenPalace,Element>>={1:"水",2:"土",3:"木",4:"木",5:"土",6:"金",7:"金",8:"土",9:"火"};
const STAR_ELEMENT:Readonly<Record<QiMenStar,Element>>={天蓬:"水",天芮:"土",天冲:"木",天辅:"木",天禽:"土",天心:"金",天柱:"金",天任:"土",天英:"火"};
const DOOR_ELEMENT:Readonly<Record<QiMenDoor,Element>>={休门:"水",生门:"土",伤门:"木",杜门:"木",景门:"火",死门:"土",惊门:"金",开门:"金"};
const GENERATES:Readonly<Record<Element,Element>>={木:"火",火:"土",土:"金",金:"水",水:"木"};
const CONTROLS:Readonly<Record<Element,Element>>={木:"土",土:"水",水:"火",火:"金",金:"木"};
export type ElementRelation="同宫同气"|"宫生星门"|"星门生宫"|"宫克星门"|"星门克宫";
function relation(palace:Element,other:Element):ElementRelation {
 if(palace===other)return "同宫同气";
 if(GENERATES[palace]===other)return "宫生星门";
 if(GENERATES[other]===palace)return "星门生宫";
 if(CONTROLS[palace]===other)return "宫克星门";
 return "星门克宫";
}
export interface QiMenCellInput { palace:QiMenPalace; star:QiMenStar; door:QiMenDoor; spirit?:QiMenSpirit; }
export interface QiMenCellAudit {
 palace:QiMenPalace; palaceElement:Element; star:QiMenStar; starElement:Element; door:QiMenDoor; doorElement:Element;
 starPalaceRelation:ElementRelation; doorPalaceRelation:ElementRelation; spirit?:QiMenSpirit;
 trace:string[];
}
export function auditQiMenCells(cells:readonly QiMenCellInput[]):{
 cells:QiMenCellAudit[];ruleVersion:"qimen-cell-five-element-relations-v1";warnings:string[]
} {
 if(!Array.isArray(cells)||cells.length<1||cells.length>9)throw new Error("奇门宫位资料必须为1至9项");
 const seen=new Set<number>();
 const result=cells.map((cell:QiMenCellInput)=>{
  if(!Number.isInteger(cell.palace)||cell.palace<1||cell.palace>9||seen.has(cell.palace))throw new Error("宫位必须为不重复的一至九宫");
  seen.add(cell.palace);
  if(!Object.prototype.hasOwnProperty.call(STAR_ELEMENT,cell.star))throw new Error("九星名称无效");
  if(!Object.prototype.hasOwnProperty.call(DOOR_ELEMENT,cell.door))throw new Error("八门名称无效");
  const palaceElement=PALACE_ELEMENT[cell.palace],starElement=STAR_ELEMENT[cell.star],doorElement=DOOR_ELEMENT[cell.door];
  const sr=relation(palaceElement,starElement),dr=relation(palaceElement,doorElement);
  return {palace:cell.palace,palaceElement,star:cell.star,starElement,door:cell.door,doorElement,starPalaceRelation:sr,doorPalaceRelation:dr,...(cell.spirit?{spirit:cell.spirit}:{}),trace:[`${cell.palace}宫${palaceElement}，${cell.star}${starElement}：${sr}。`,`${cell.door}${doorElement}：${dr}。`,...(cell.spirit?[`同宫八神：${cell.spirit}。`]:[])]};
 });
 return {cells:result,ruleVersion:"qimen-cell-five-element-relations-v1",warnings:["本层仅审计宫、星、门五行生克关系；不能单独据此定吉凶。","九星、八门、八神落宫必须来自已完成且符合指定流派的盘面。","尚未合参旺相休囚、门迫、击刑、入墓、空亡、马星、格局及用神。"]};
}
