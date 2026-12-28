import { BRANCH_ELEMENT, branchPairRelations, elementRelation, type Branch, type Element } from "./five-elements";
import type { LiuYaoChart } from "./liuyao";

export interface LiuYaoShiYingReport {
  ruleVersion: "liuyao-shi-ying-relations-v1";
  shi: { position:number; branch:Branch; element:Element; kin:string; moving:boolean };
  ying: { position:number; branch:Branch; element:Element; kin:string; moving:boolean };
  elementRelation: ReturnType<typeof elementRelation>;
  branchRelations: ReturnType<typeof branchPairRelations>;
  positionDistance: number;
  signals: string[];
  cautions: string[];
}
/** Audits 世应 positions and branch/element relations; it does not decide closeness or outcome. */
export function analyzeLiuYaoShiYing(chart:Pick<LiuYaoChart,"lines">):LiuYaoShiYingReport {
 const shiLines=chart.lines.filter(line=>line.shi), yingLines=chart.lines.filter(line=>line.ying);
 if(shiLines.length!==1||yingLines.length!==1) throw new Error("世爻与应爻必须各有且仅有一位");
 const shi=shiLines[0],ying=yingLines[0];
 if(shi.position===ying.position) throw new Error("世爻与应爻不可为同一爻位");
 const shiBranch=shi.branch as Branch,yingBranch=ying.branch as Branch;
 if(BRANCH_ELEMENT[shiBranch]!==shi.element||BRANCH_ELEMENT[yingBranch]!==ying.element) throw new Error("世应爻支与五行不一致");
 const relation=elementRelation(shi.element as Element,ying.element as Element);
 const branchRelations=branchPairRelations(shiBranch,yingBranch);
 const signals:string[]=[];
 signals.push("世爻"+shi.position+"爻："+shiBranch+shi.element+"（"+shi.kin+"）"+(shi.changing?"动":"静"));
 signals.push("应爻"+ying.position+"爻："+yingBranch+ying.element+"（"+ying.kin+"）"+(ying.changing?"动":"静"));
 signals.push("世应五行关系："+relation);
 if(branchRelations.length) signals.push("世应地支关系："+branchRelations.join("、"));
 if(shi.changing||ying.changing) signals.push("世应至少一方发动；须联合变爻回头生克与动变爻关系。");
 return {
  ruleVersion:"liuyao-shi-ying-relations-v1",
  shi:{position:shi.position,branch:shiBranch,element:shi.element as Element,kin:shi.kin,moving:shi.changing},
  ying:{position:ying.position,branch:yingBranch,element:ying.element as Element,kin:ying.kin,moving:ying.changing},
  elementRelation:relation,branchRelations,positionDistance:Math.abs(shi.position-ying.position),signals,
  cautions:[
   "世应生克只是一组关系证据，不能脱离用神、月日旺衰、动静及占事作吉凶判断。",
   "应爻取对方、环境或所应之事，必须按问题类型解释，不固定等同某一个人。",
   "位置远近不直接等于关系亲疏、成功概率或应期长短。"
  ]
 };
}
export const LIUYAO_SHIYING_VERSION="liuyao-shi-ying-relations-v1";
