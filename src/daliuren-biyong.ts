import type { DaLiuRenFourLessonsReport } from "./daliuren-foundation";
import { BRANCHES, BRANCH_POLARITY, STEM_POLARITY, type Branch, type Stem } from "./five-elements";

export type BiYongCandidateKind = "上克下" | "下贼上";
export interface BiYongCandidate {
 name:string;
 lower:Branch;
 upper:Branch;
 kind:BiYongCandidateKind;
}
export interface DaLiuRenBiYongReport {
 status:"RESOLVED"|"NO_POLARITY_MATCH"|"MULTIPLE_POLARITY_MATCHES"|"MIXED_CANDIDATE_TYPES"|"NO_CANDIDATES";
 dayStem:Stem;
 targetPolarity:"阳"|"阴";
 selected?:BiYongCandidate;
 initialBranch?:Branch;
 candidates: Array<BiYongCandidate & { takeBranch:Branch; polarity:"阳"|"阴"; matchesDayPolarity:boolean }>;
 ruleVersion:"daliuren-biyong-polarity-v1";
 trace:string[];
 warnings:string[];
}
/**
 * Applies the common 比用 polarity filter to a single homogeneous 克/贼 candidate
 * set. For 上克下 the upper branch is the 取用支; for 下贼上 the lower
 * branch is the 取用支. Mixed 克/贼 sets are deliberately not ranked here.
 */
export function resolveDaLiuRenBiYong(dayStem:Stem,candidates:readonly BiYongCandidate[]):DaLiuRenBiYongReport {
 if(!(Object.keys(STEM_POLARITY) as string[]).includes(dayStem)) throw new Error("日干无效");
 if(!candidates.length) return {
  status:"NO_CANDIDATES",dayStem,targetPolarity:STEM_POLARITY[dayStem],candidates:[],
  ruleVersion:"daliuren-biyong-polarity-v1",trace:["没有输入克贼候选。"],
  warnings:["无克贼候选时应转入遥克、昴星、别责、八专等课式判断；本函数不处理。"]
 };
 const normalized=candidates.map(item=>{
  if(!(BRANCHES as readonly string[]).includes(item.lower)||!(BRANCHES as readonly string[]).includes(item.upper)) throw new Error("比用候选地支无效");
  if(item.kind!=="上克下"&&item.kind!=="下贼上") throw new Error("克贼类型无效");
  const takeBranch=item.kind==="上克下"?item.upper:item.lower;
  const polarity=BRANCH_POLARITY[takeBranch];
  return {...item,takeBranch,polarity,matchesDayPolarity:polarity===STEM_POLARITY[dayStem]};
 });
 const kinds=new Set(normalized.map(item=>item.kind));
 const base={
  dayStem,targetPolarity:STEM_POLARITY[dayStem],candidates:normalized,
  ruleVersion:"daliuren-biyong-polarity-v1" as const,
  trace:[
   `日干${dayStem}为${STEM_POLARITY[dayStem]}性。`,
   "上克下取上神，下贼上取下神，比较取用支与日干阴阳。",
   ...normalized.map(item=>`${item.name}：取用支${item.takeBranch}（${item.polarity}），${item.matchesDayPolarity?"与日干相比":"与日干不比"}。`)
  ]
 };
 if(kinds.size>1) return {...base,status:"MIXED_CANDIDATE_TYPES" as const,warnings:["同时存在上克下与下贼上候选；克贼优先次序必须先按课式规则裁定，不能直接混合比用。"]};
 const matches=normalized.filter(item=>item.matchesDayPolarity);
 if(matches.length===1) return {...base,status:"RESOLVED" as const,selected:matches[0],initialBranch:matches[0].takeBranch,warnings:["本结果仅为同类多候选中的比用筛选；仍需与涉害、课体及所选流派规则交叉核对。"]};
 if(matches.length===0) return {...base,status:"NO_POLARITY_MATCH" as const,warnings:["没有候选取用支与日干阴阳相同；需进入涉害或相应特殊规则，不可强行选取。"]};
 return {...base,status:"MULTIPLE_POLARITY_MATCHES" as const,warnings:["仍有多个候选与日干阴阳相同；比用未能唯一取传，需进入涉害或其他专门规则。"]};
}

/** Adapts the four-lessons report to 比用 candidates without changing the original lesson evidence. */
export function resolveDaLiuRenBiYongFromFourLessons(
 report:DaLiuRenFourLessonsReport
):DaLiuRenBiYongReport {
 const candidates:BiYongCandidate[]=[
  ...report.keCandidates.map(item=>({name:item.name,lower:item.lower,upper:item.upper,kind:"上克下" as const})),
  ...report.zeiCandidates.map(item=>({name:item.name,lower:item.lower,upper:item.upper,kind:"下贼上" as const}))
 ];
 return resolveDaLiuRenBiYong(report.dayStem,candidates);
}
