import type { BaziAnalysisReport } from "./bazi-analysis";
import { twelveGrowthStage } from "./bazi-twelve-growth";
import { STEMS, BRANCHES, type Stem, type Branch } from "./five-elements";
import { stemPairRelation } from "./bazi-stem-relations";
import { HIDDEN_STEMS, tenGod } from "./bazi-foundation";

export interface BaziSpecialPatternCandidate {
  name: string;
  status: "出现排查条件" | "仅作候选" | "当前未见直接条件";
  evidence: string[];
  requiredChecks: string[];
}
export interface BaziSpecialPatternAudit {
  monthStage: string;
  candidates: BaziSpecialPatternCandidate[];
  stemCombinations: Array<{pair:string;traditionalElement:string;warning:string}>;
  branchGroups: Array<{relation:string;branches:string[];warning:string}>;
  warnings: string[];
  ruleVersion: "bazi-special-pattern-audit-v1";
}
/** Screens special structures and transformations; it never declares a special格 as established. */
export function auditBaziSpecialPatterns(report:BaziAnalysisReport):BaziSpecialPatternAudit {
  const c=report.chart, dm=c.day.stem as Stem, month=c.month.branch as Branch;
  const stage=twelveGrowthStage(dm,month);
  const candidates:BaziSpecialPatternCandidate[]=[];
  if(stage==="临官") candidates.push({
    name:"建禄格排查",
    status:"出现排查条件",
    evidence:["日主"+dm+"在月支"+month+"处于临官。"],
    requiredChecks:["月令是否确为建禄取格所用位置","财官食伤是否透出并有根","印比是否过重或形成其他格局","月令司令深浅与刑冲合会是否改变格局"]
  });
  if(stage==="帝旺"&&["甲","丙","戊","庚","壬"].includes(dm)) candidates.push({
    name:"羊刃格排查",
    status:"出现排查条件",
    evidence:["阳日主"+dm+"在月支"+month+"处于帝旺。"],
    requiredChecks:["是否符合所用门派羊刃定义","官杀制刃、食伤泄秀与财印配置","全局根气、透干、刑冲会合","不可单凭羊刃标签断凶"]
  });
  const allStems=[c.year.stem,c.month.stem,c.day.stem,c.hour.stem] as Stem[];
  const combos=[];
  for(let i=0;i<allStems.length;i++) for(let j=i+1;j<allStems.length;j++) {
    const relation=stemPairRelation(allStems[i],allStems[j]);
    if(relation) combos.push({pair:allStems[i]+allStems[j],traditionalElement:relation.traditionalTransformationElement,warning:"五合关系已出现，但合化需要月令、透干、根气、位置与制化条件，当前不判合化。"});
  }
  if(combos.some(x=>x.pair.includes(dm))) candidates.push({
    name:"日主天干五合／化气格排查",
    status:"仅作候选",
    evidence:combos.filter(x=>x.pair.includes(dm)).map(x=>"日主参与"+x.pair+"五合，传统化"+x.traditionalElement+"。"),
    requiredChecks:["化神是否得令、透出并有根","日主是否失去原五行根气与生扶","是否有争合、妒合、破合或克制","全局是否满足所选化气格的严格条件"]
  });
  const support=report.strengthEvidence.supportEvidence.length;
  const roots=report.strengthEvidence.roots.length;
  const nonSupport=report.pillars.flatMap(p=>[p.stemTenGod,...p.hiddenStems.map(x=>x.tenGod)]).filter(g=>["食神","伤官","正财","偏财","正官","七杀"].includes(g)).length;
  if(roots===0&&support<=1&&nonSupport>=5) candidates.push({
    name:"从势／从弱格排查",
    status:"出现排查条件",
    evidence:["日主同类根气未见或极少，支持线索较少，而泄耗克制线索较集中。"],
    requiredChecks:["确认日主是否真无根，不能漏查暗根与余气","月令司令、透干与全局气势是否一致","是否有印比破从、合化改变日主属性","区分从财、从官杀、从儿及从势等不同门类"]
  });
  if(candidates.length===0) candidates.push({
    name:"特殊格局筛查",
    status:"当前未见直接条件",
    evidence:["当前已编码的建禄、羊刃、日主五合与从势初筛未触发明显条件。"],
    requiredChecks:["仍需检查专旺、化气、从格、月劫等门派特殊规则；未触发初筛不等于排除所有特殊格局。"]
  });
  const branchGroups=report.branchGroups.map(x=>({relation:x.relation,branches:[...x.group],warning:"组合完整仅代表结构候选；是否成局、化局及力量强弱仍需月令与透干审查。"}));
  return {
    monthStage:stage,candidates,stemCombinations:combos,branchGroups,
    warnings:[
      "特殊格局门槛高；本模块只筛查候选，不自动认定从格、化气格、建禄格或羊刃格成立。",
      "日主有无根气须检查四支全部藏干，不可只看天干。",
      "天干五合与地支三合三会不等于成功合化；不可直接把五行改写为化神。"
    ],
    ruleVersion:"bazi-special-pattern-audit-v1"
  };
}
