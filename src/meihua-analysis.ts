import { hexagramFromBits, type HexagramInfo } from "./hexagrams";
import type { TrigramName } from "./iching";

const TRIGRAM_ORDER: readonly TrigramName[] = ["乾","兑","离","震","巽","坎","艮","坤"];
const TRIGRAM_BITS: Readonly<Record<TrigramName,string>> = {
  乾:"111",兑:"110",离:"101",震:"100",巽:"011",坎:"010",艮:"001",坤:"000"
};
export interface MeiHuaInput {
  upperNumber: number;
  lowerNumber: number;
  movingNumber: number;
  method: "数字起卦" | "时间起卦";
  sourceDescription: string;
}
export interface MeiHuaReport {
  input: MeiHuaInput;
  upperTrigram: TrigramName;
  lowerTrigram: TrigramName;
  original: HexagramInfo;
  changed: HexagramInfo;
  mutual: HexagramInfo;
  movingLine: number;
  body: "上卦" | "下卦";
  use: "上卦" | "下卦";
  bodyElement: string;
  useElement: string;
  bodyUseRelation: "体生用" | "用生体" | "体克用" | "用克体" | "比和";
  ruleVersion: "meihua-numbered-hexagram-mutual-changing-v1";
  trace: string[];
  warnings: string[];
}
const ELEMENT: Readonly<Record<TrigramName,string>> = {
  乾:"金",兑:"金",离:"火",震:"木",巽:"木",坎:"水",艮:"土",坤:"土"
};
const GENERATES: Readonly<Record<string,string>> = {木:"火",火:"土",土:"金",金:"水",水:"木"};
const CONTROLS: Readonly<Record<string,string>> = {木:"土",土:"水",水:"火",火:"金",金:"木"};
function mod(value:number, base:number):number { return ((value%base)+base)%base; }
function relation(body:string,use:string): MeiHuaReport["bodyUseRelation"] {
  if(body===use) return "比和";
  if(GENERATES[body]===use) return "体生用";
  if(GENERATES[use]===body) return "用生体";
  if(CONTROLS[body]===use) return "体克用";
  return "用克体";
}
export function analyzeMeiHua(input: MeiHuaInput): MeiHuaReport {
  for(const [name,value] of [["上卦数",input.upperNumber],["下卦数",input.lowerNumber]] as const) {
    if(!Number.isInteger(value)||value<1) throw new Error(name+"必须是正整数");
  }
  if(!Number.isInteger(input.movingNumber)||input.movingNumber<1) throw new Error("动爻数必须是正整数");
  if(input.method!=="数字起卦"&&input.method!=="时间起卦") throw new Error("起卦方法无效");
  if(!input.sourceDescription.trim()) throw new Error("必须记录起卦数值来源");
  const upper=TRIGRAM_ORDER[mod(input.upperNumber-1,8)];
  const lower=TRIGRAM_ORDER[mod(input.lowerNumber-1,8)];
  const movingLine=mod(input.movingNumber-1,6)+1;
  const originalBits=TRIGRAM_BITS[lower]+TRIGRAM_BITS[upper];
  const bits=originalBits.split("");
  bits[movingLine-1]=bits[movingLine-1]==="1"?"0":"1";
  const changedBits=bits.join("");
  const mutualBits=originalBits.slice(1,4)+originalBits.slice(2,5);
  const original=hexagramFromBits(originalBits);
  const changed=hexagramFromBits(changedBits);
  const mutual=hexagramFromBits(mutualBits);
  const body=movingLine<=3?"上卦":"下卦";
  const use=movingLine<=3?"下卦":"上卦";
  const bodyTrigram=body==="上卦"?upper:lower;
  const useTrigram=use==="上卦"?upper:lower;
  const bodyElement=ELEMENT[bodyTrigram], useElement=ELEMENT[useTrigram];
  return {
    input,upperTrigram:upper,lowerTrigram:lower,original,changed,mutual,movingLine,body,use,
    bodyElement,useElement,bodyUseRelation:relation(bodyElement,useElement),
    ruleVersion:"meihua-numbered-hexagram-mutual-changing-v1",
    trace:[
      `上卦数 ${input.upperNumber} 取余八，得${upper}。`,
      `下卦数 ${input.lowerNumber} 取余八，得${lower}。`,
      `动爻数 ${input.movingNumber} 取余六，得第${movingLine}爻（自下而上）。`,
      `本卦为${original.name}，互卦为${mutual.name}，变卦为${changed.name}。`,
      `按动爻所在卦体用：体为${body}（${bodyElement}），用为${use}（${useElement}），关系为${relation(bodyElement,useElement)}。`
    ],
    warnings:[
      "本模块实现数字输入起卦的基础规则；时间起卦的年月日时取数需由调用方按选定历法转换为数字后输入。",
      "体用上下卦归属采用动爻在上卦则下卦为体、在下卦则上卦为体的常见口径；不同流派请配置独立版本。",
      "尚未推断旺衰、外应、应期或事件吉凶；体用关系不是完整断卦。"
    ]
  };
}
