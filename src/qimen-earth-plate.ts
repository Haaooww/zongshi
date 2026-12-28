import type { Stem } from "./five-elements";
export type DunType = "阳遁" | "阴遁";
export interface QiMenInput { dunType:DunType; juNumber:number; }
export interface QiMenPalace {
  number:number;
  row:number;
  column:number;
  earthPlateStem:Stem;
}
export interface QiMenGroundPlateReport {
  input:QiMenInput;
  palaces:QiMenPalace[];
  sequence:Stem[];
  ruleVersion:"qimen-nine-palace-earth-plate-explicit-ju-v1";
  trace:string[];
  warnings:string[];
}
const LUSHU:readonly {number:number;row:number;column:number}[]=[
 {number:4,row:0,column:0},{number:9,row:0,column:1},{number:2,row:0,column:2},
 {number:3,row:1,column:0},{number:5,row:1,column:1},{number:7,row:1,column:2},
 {number:8,row:2,column:0},{number:1,row:2,column:1},{number:6,row:2,column:2}
];
const SIX_YI:readonly Stem[]=["戊","己","庚","辛","壬","癸","丁","丙","乙"];
export function buildQiMenEarthPlate(input:QiMenInput):QiMenGroundPlateReport {
 if(input.dunType!=="阳遁"&&input.dunType!=="阴遁") throw new Error("遁局必须明确为阳遁或阴遁");
 if(!Number.isInteger(input.juNumber)||input.juNumber<1||input.juNumber>9) throw new Error("局数必须为 1 至 9");
 const direction=input.dunType==="阳遁"?1:-1;
 const palaces=LUSHU.map(cell=>{
  const distance=((cell.number-input.juNumber)*direction%9+9)%9;
  return {...cell,earthPlateStem:SIX_YI[distance]};
 });
 return {
  input,palaces,sequence:[...SIX_YI],
  ruleVersion:"qimen-nine-palace-earth-plate-explicit-ju-v1",
  trace:[
   `采用${input.dunType}${input.juNumber}局，戊从地盘${input.juNumber}宫起。`,
   `${input.dunType}按${input.dunType==="阳遁"?"九宫顺布":"九宫逆布"}，依次布戊己庚辛壬癸丁丙乙。`
  ],
  warnings:[
   "本层只排九宫地盘三奇六仪；局数必须由已核验的节气定局规则提供。",
   "尚未计算天盘九星、八门、人盘八神、值符值使、空亡、马星、击刑、入墓及格局。",
   "拆补、置闰、茅山等定局流派必须分别实现和用黄金盘例验证，不可混用。"
  ]
 };
}
