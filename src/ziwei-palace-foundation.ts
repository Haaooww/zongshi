import { BRANCHES, STEMS, type Branch, type Stem } from "./five-elements";

export interface ZiWeiPalaceInput {
  lunarMonth: number;
  hourBranch: Branch;
  yearStem: Stem;
}
export type ZiWeiPalaceName = "命宫" | "兄弟" | "夫妻" | "子女" | "财帛" | "疾厄" | "迁移" | "交友" | "官禄" | "田宅" | "福德" | "父母";
export interface ZiWeiPalace {
  name: ZiWeiPalaceName;
  branch: Branch;
  stem: Stem;
  ganzhi: string;
}
export interface ZiWeiPalaceFoundationReport {
  input: ZiWeiPalaceInput;
  monthPalace: Branch;
  lifePalace: Branch;
  bodyPalace: Branch;
  palaces: ZiWeiPalace[];
  ruleVersion: "ziwei-life-body-palaces-wuhudun-v1";
  trace: string[];
  warnings: string[];
}
const PALACE_NAMES: readonly ZiWeiPalaceName[] = ["命宫","兄弟","夫妻","子女","财帛","疾厄","迁移","交友","官禄","田宅","福德","父母"];
const TIGER_STEM: Readonly<Record<Stem,Stem>> = {
  甲:"丙",己:"丙",乙:"戊",庚:"戊",丙:"庚",辛:"庚",丁:"壬",壬:"壬",戊:"甲",癸:"甲"
};
function indexOfBranch(branch:Branch):number {
  const index=BRANCHES.indexOf(branch);
  if(index<0) throw new Error("地支无效");
  return index;
}
/** Foundation only: 寅起正月; 子时起月宫，逆安命、顺安身；十二宫逆布。 */
export function buildZiWeiPalaceFoundation(input:ZiWeiPalaceInput):ZiWeiPalaceFoundationReport {
  if(!Number.isInteger(input.lunarMonth)||input.lunarMonth<1||input.lunarMonth>12) throw new Error("农历月份必须为 1 至 12");
  if(!(STEMS as readonly string[]).includes(input.yearStem)) throw new Error("年干无效");
  const monthPalaceIndex=(BRANCHES.indexOf("寅")+input.lunarMonth-1)%12;
  const hourIndex=indexOfBranch(input.hourBranch);
  const lifeIndex=(monthPalaceIndex-hourIndex+12)%12;
  const bodyIndex=(monthPalaceIndex+hourIndex)%12;
  const lifeBranch=BRANCHES[lifeIndex];
  const bodyBranch=BRANCHES[bodyIndex];
  const tigerIndex=STEMS.indexOf(TIGER_STEM[input.yearStem]);
  const palaces=PALACE_NAMES.map((name,i)=>{
    const branch=BRANCHES[(lifeIndex-i+12)%12];
    const branchDistance=(indexOfBranch(branch)-BRANCHES.indexOf("寅")+12)%12;
    const stem=STEMS[(tigerIndex+branchDistance)%10];
    return {name,branch,stem,ganzhi:stem+branch};
  });
  return {
    input,monthPalace:BRANCHES[monthPalaceIndex],lifePalace:lifeBranch,bodyPalace:bodyBranch,palaces,
    ruleVersion:"ziwei-life-body-palaces-wuhudun-v1",
    trace:[
      `寅宫起正月，顺数农历第${input.lunarMonth}月，月宫落${BRANCHES[monthPalaceIndex]}。`,
      `以月宫起子时，按逆数至${input.hourBranch}时，命宫落${lifeBranch}。`,
      `以月宫起子时，按顺数至${input.hourBranch}时，身宫落${bodyBranch}。`,
      `按年干${input.yearStem}使用五虎遁起寅宫天干，再逆布十二宫。`
    ],
    warnings:[
      "本模块只排命宫、身宫、十二宫支及宫干；尚未安紫微星系、天府星系、辅煞星及四化。",
      "农历月份、闰月处理、早晚子时和时辰换日须由经核验的历法输入层提供。",
      "五虎遁与宫位布列需按选定紫微流派黄金盘例复核；本报告不是完整紫微命盘。"
    ]
  };
}
