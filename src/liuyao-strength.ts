import { BRANCHES, BRANCH_ELEMENT, branchPairRelations, elementRelation, generates, controls, type Branch, type Element, type ElementRelation, type BranchRelation } from "./five-elements";

export type SeasonalStrength = "旺" | "相" | "休" | "囚" | "死";
export interface LiuYaoStrengthInput { position:number; branch:Branch; element:Element; }
export interface LiuYaoLineStrength {
  position:number; branch:Branch; element:Element; seasonalStrength:SeasonalStrength;
  monthElementRelation:ElementRelation; dayElementRelation:ElementRelation;
  monthBranchRelations:BranchRelation[]; dayBranchRelations:BranchRelation[]; notes:string[];
}
export interface LiuYaoStrengthReport {
  monthBranch:Branch; dayBranch:Branch; seasonElement:Element; monthElement:Element; dayElement:Element;
  ruleVersion:"liuyao-month-day-strength-v5"; lines:LiuYaoLineStrength[];
}
// Explicit convention: 寅卯木、巳午火、申酉金、亥子水; 辰戌丑未土.
// Seasonal transition-day details vary by school and are not inferred here.
const SEASON_ELEMENT:Readonly<Record<Branch,Element>> = {
  寅:"木",卯:"木",辰:"土",巳:"火",午:"火",未:"土",
  申:"金",酉:"金",戌:"土",亥:"水",子:"水",丑:"土"
};
/**
 * 旺相休囚死 is evaluated from the month-season element toward the line:
 * same = 旺; month generates line = 相; line generates month = 休;
 * line controls month = 囚; month controls line = 死.
 */
export function seasonalStrength(line:Element, season:Element):SeasonalStrength {
  if(line===season) return "旺";
  if(generates(season,line)) return "相";
  if(generates(line,season)) return "休";
  if(controls(line,season)) return "囚";
  return "死"; // the remaining distinct-element case is the month season controlling the line
}
export function analyzeLiuYaoStrength(lines:readonly LiuYaoStrengthInput[], monthBranchInput:string, dayBranchInput:string):LiuYaoStrengthReport {
  if(!(BRANCHES as readonly string[]).includes(monthBranchInput)) throw new Error("月建地支必须是子丑寅卯辰巳午未申酉戌亥之一");
  if(!(BRANCHES as readonly string[]).includes(dayBranchInput)) throw new Error("日辰地支必须是子丑寅卯辰巳午未申酉戌亥之一");
  const monthBranch=monthBranchInput as Branch, dayBranch=dayBranchInput as Branch;
  const monthElement=BRANCH_ELEMENT[monthBranch], dayElement=BRANCH_ELEMENT[dayBranch], seasonElement=SEASON_ELEMENT[monthBranch];
  const positions=new Set<number>();
  for(const line of lines){
    if(!Number.isInteger(line.position)||line.position<1||line.position>6) throw new Error("爻位必须是 1 至 6");
    if(!(BRANCHES as readonly string[]).includes(line.branch)) throw new Error("爻支必须是有效地支");
    if(line.element!==BRANCH_ELEMENT[line.branch]) throw new Error("爻支与爻五行不一致："+line.branch);
    if(positions.has(line.position)) throw new Error("爻位不可重复："+line.position);
    positions.add(line.position);
  }
  return {monthBranch,dayBranch,seasonElement,monthElement,dayElement,ruleVersion:"liuyao-month-day-strength-v5",
    lines:lines.map(line=>{
      const monthBranchRelations=branchPairRelations(line.branch,monthBranch), dayBranchRelations=branchPairRelations(line.branch,dayBranch);
      const monthRelation=elementRelation(monthElement,line.element), dayRelation=elementRelation(dayElement,line.element);
      const notes:string[]=[];
      const addBranchNotes=(label:string,relations:BranchRelation[])=>{
        if(relations.includes("六冲")) notes.push(label+"冲爻");
        if(relations.includes("六合")) notes.push(label+"合爻");
        if(relations.includes("六害")) notes.push(label+"害爻");
        if(relations.includes("六破")) notes.push(label+"破爻");
        if(relations.includes("相刑")||relations.includes("三刑")) notes.push(label+"与爻构成子卯相刑");
        if(relations.includes("自刑")) notes.push(label+"与爻同支自刑");
      };
      addBranchNotes("月建",monthBranchRelations);
      addBranchNotes("日辰",dayBranchRelations);
      if(monthRelation==="我生") notes.push("月令五行生爻"); else if(monthRelation==="我克") notes.push("月令五行克爻");
      if(dayRelation==="我生") notes.push("日辰五行生爻"); else if(dayRelation==="我克") notes.push("日辰五行克爻");
      return {position:line.position,branch:line.branch,element:line.element,seasonalStrength:seasonalStrength(line.element,seasonElement),
        monthElementRelation:monthRelation,dayElementRelation:dayRelation,monthBranchRelations,dayBranchRelations,notes};
    })
  };
}
export const LIUYAO_STRENGTH_RULE_VERSION="liuyao-month-day-strength-v5";
