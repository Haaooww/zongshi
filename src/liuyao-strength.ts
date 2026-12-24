import { BRANCHES, BRANCH_ELEMENT, branchPairRelations, elementRelation, generates, controls, type Branch, type Element, type BranchRelation } from "./five-elements";

export type SeasonalStrength = "旺" | "相" | "休" | "囚" | "死";
export interface LiuYaoStrengthInput { position:number; branch:Branch; element:Element; }
export interface LiuYaoLineStrength {
  position:number; branch:Branch; element:Element; seasonalStrength:SeasonalStrength;
  monthElementRelation:string; dayElementRelation:string;
  monthBranchRelations:BranchRelation[]; dayBranchRelations:BranchRelation[]; notes:string[];
}
export interface LiuYaoStrengthReport {
  monthBranch:Branch; dayBranch:Branch; seasonElement:Element; monthElement:Element; dayElement:Element;
  ruleVersion:"liuyao-month-day-strength-v2"; lines:LiuYaoLineStrength[];
}
// Seasonal 旺相休囚死: the four Earth branches are treated as Earth months.
// This is an explicit convention; schools differ in how they handle the seasonal
// transition periods, so the report retains month-branch relations separately.
const SEASON_ELEMENT:Readonly<Record<Branch,Element>> = {
  寅:"木",卯:"木",辰:"土",巳:"火",午:"火",未:"土",
  申:"金",酉:"金",戌:"土",亥:"水",子:"水",丑:"土"
};
export function seasonalStrength(line:Element, season:Element):SeasonalStrength {
  if(line===season) return "旺";
  if(generates(season,line)) return "相";
  if(generates(line,season)) return "休";
  if(controls(line,season)) return "囚";
  return "死";
}
export function analyzeLiuYaoStrength(lines:readonly LiuYaoStrengthInput[], monthBranchInput:string, dayBranchInput:string):LiuYaoStrengthReport {
  if(!(BRANCHES as readonly string[]).includes(monthBranchInput)) throw new Error("月建地支必须是子丑寅卯辰巳午未申酉戌亥之一");
  if(!(BRANCHES as readonly string[]).includes(dayBranchInput)) throw new Error("日辰地支必须是子丑寅卯辰巳午未申酉戌亥之一");
  const monthBranch=monthBranchInput as Branch, dayBranch=dayBranchInput as Branch;
  const monthElement=BRANCH_ELEMENT[monthBranch], dayElement=BRANCH_ELEMENT[dayBranch], seasonElement=SEASON_ELEMENT[monthBranch];
  return {monthBranch,dayBranch,seasonElement,monthElement,dayElement,ruleVersion:"liuyao-month-day-strength-v2",
    lines:lines.map(line=>{
      if(!Number.isInteger(line.position)||line.position<1||line.position>6) throw new Error("爻位必须是 1 至 6");
      const monthBranchRelations=branchPairRelations(line.branch,monthBranch), dayBranchRelations=branchPairRelations(line.branch,dayBranch);
      const monthRelation=elementRelation(monthElement,line.element), dayRelation=elementRelation(dayElement,line.element);
      const notes:string[]=[];
      if(monthBranchRelations.includes("六冲")) notes.push("月建冲爻");
      if(monthBranchRelations.includes("六合")) notes.push("月建合爻");
      if(dayBranchRelations.includes("六冲")) notes.push("日辰冲爻");
      if(dayBranchRelations.includes("六合")) notes.push("日辰合爻");
      if(monthRelation==="生我") notes.push("月令五行生爻"); else if(monthRelation==="克我") notes.push("月令五行克爻");
      if(dayRelation==="生我") notes.push("日辰五行生爻"); else if(dayRelation==="克我") notes.push("日辰五行克爻");
      return {position:line.position,branch:line.branch,element:line.element,seasonalStrength:seasonalStrength(line.element,seasonElement),
        monthElementRelation:monthRelation,dayElementRelation:dayRelation,monthBranchRelations,dayBranchRelations,notes};
    })
  };
}
export const LIUYAO_STRENGTH_RULE_VERSION="liuyao-month-day-strength-v2";
