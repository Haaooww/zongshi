import type { BaziAnalysisReport } from "./bazi-analysis";
import type { BaziStrengthAdjudication } from "./bazi-strength-adjudication";
import type { BaziClimateAudit } from "./bazi-climate-audit";
import { HIDDEN_STEMS } from "./bazi-foundation";
import { STEM_ELEMENT, branchPairRelations, type Element } from "./five-elements";

export interface BaziUsefulGodScore {
 element:Element; score:number; route:"扶身"|"泄秀"|"耗身"|"制身"|"调候"|"观察";
 visibleStems:string[]; roots:string[]; available:boolean; reasons:string[];
}
export interface BaziUsefulGodDecision {
 primaryDirection:"扶抑候选"|"泄秀制衡候选"|"调候优先复核"|"多路并存，暂不定";
 favourableCandidates:Element[]; cautionCandidates:Element[];
 rationale:string[]; unresolved:string[]; scorecard:BaziUsefulGodScore[];
 ruleVersion:"bazi-useful-god-evidence-score-v1";
}
const ELEMENTS:Element[]=["木","火","土","金","水"];
const GENERATES:Record<Element,Element>={木:"火",火:"土",土:"金",金:"水",水:"木"};
const CONTROLS:Record<Element,Element>={木:"土",土:"水",水:"火",火:"金",金:"木"};
const PREVIOUS_CONTROL=(element:Element)=>ELEMENTS.find(x=>CONTROLS[x]===element)!;

/**
 * Evidence ledger for useful-element candidates. It ranks only classical routes
 * supported by the current chart; it does not turn element counts into certainty.
 */
export function adjudicateBaziUsefulGod(
 report:BaziAnalysisReport,
 strength:BaziStrengthAdjudication,
 climate:BaziClimateAudit,
 options:{specialPatternUnresolved?:boolean}={}
):BaziUsefulGodDecision {
 const chart=report.chart, dm=STEM_ELEMENT[chart.day.stem];
 const branchKeys=["year","month","day","hour"] as const;
 const damagedBranches=new Set<string>();
 for(let i=0;i<branchKeys.length;i++) for(let j=i+1;j<branchKeys.length;j++) {
  const a=chart[branchKeys[i]].branch,b=chart[branchKeys[j]].branch;
  const relations=branchPairRelations(a,b);
  if(relations.some(x=>["六冲","六害","六破","相刑","自刑"].includes(x))) {damagedBranches.add(a);damagedBranches.add(b);}
 }
 const pillars=[["year","年柱"],["month","月柱"],["day","日柱"],["hour","时柱"]] as const;
 const ledger=ELEMENTS.map(element=>{
  const visibleStems:string[]=[],roots:string[]=[];
  let score=0;
  for(const [key,label] of pillars){
   const p=chart[key];
   if(STEM_ELEMENT[p.stem]===element){visibleStems.push(label+p.stem);score+=1.5;}
   for(const hidden of HIDDEN_STEMS[p.branch]) if(hidden.element===element){
    const weight=hidden.role==="本气"?2.5:hidden.role==="中气"?1.5:0.75;
    const positional=key==="month"?1.0:key==="day"?0.5:0;
    const damaged=damagedBranches.has(p.branch);
    roots.push(label+p.branch+"藏"+hidden.stem+"（"+hidden.role+"）"+(damaged?"，该支另受冲害破刑":""));
    score+=Math.max(0.25,weight+positional-(damaged?1.25:0));
   }
  }
  return {element,visibleStems,roots,availability:visibleStems.length>0||roots.some(x=>!x.includes("另受冲害破刑")),baseScore:score};
 });
 const isWeak=strength.verdict==="偏弱倾向",isStrong=strength.verdict==="偏旺倾向";
 const resource=ELEMENTS.find(e=>GENERATES[e]===dm)!;
 const output=GENERATES[dm],wealth=CONTROLS[dm],officer=PREVIOUS_CONTROL(dm);
 const routeElements:Record<Element,{route:BaziUsefulGodScore["route"];base:number}>={木:{route:"观察",base:0},火:{route:"观察",base:0},土:{route:"观察",base:0},金:{route:"观察",base:0},水:{route:"观察",base:0}};
 if(isWeak){routeElements[dm]={route:"扶身",base:3};routeElements[resource]={route:"扶身",base:4};}
 else if(isStrong){routeElements[output]={route:"泄秀",base:4};routeElements[wealth]={route:"耗身",base:2.5};routeElements[officer]={route:"制身",base:3};}
 else {routeElements[dm]={route:"扶身",base:1};routeElements[resource]={route:"扶身",base:1};routeElements[output]={route:"泄秀",base:1};routeElements[wealth]={route:"耗身",base:1};routeElements[officer]={route:"制身",base:1};}
 const season=climate.season;
 const climateFire=(season==="冬"||season==="冬末土")&&climate.warmth.visible.length+climate.warmth.principalRoot.length===0;
 const climateWater=(season==="夏"||season==="夏末土")&&climate.moisture.visible.length+climate.moisture.principalRoot.length===0;
 const dryAutumn=(season==="秋"||season==="秋末土")&&climate.moisture.visible.length+climate.moisture.principalRoot.length===0;
 const scorecard:BaziUsefulGodScore[]=ledger.map(item=>{
  const route=routeElements[item.element];
  let score=route.base+item.baseScore*0.35;
  const reasons:string[]=[];
  if(route.base) reasons.push("该元素属于当前旺衰路线的"+route.route+"候选。");
  if(item.visibleStems.length) reasons.push("天干可见："+item.visibleStems.join("、")+"。");
  if(item.roots.length) reasons.push("地支有根："+item.roots.join("、")+"。");
  if(!item.availability) {score-=1.5;reasons.push("原局没有明显透干或藏干根气，暂不视为原局有力用神。");}
  if(item.element==="火"&&climateFire){score+=2.5;reasons.push("冬令寒象明显且原局火线索弱，加入调候复核权重。");}
  if(item.element==="水"&&climateWater){score+=2.5;reasons.push("夏令热象明显且原局水线索弱，加入调候复核权重。");}
  if(item.element==="水"&&dryAutumn){score+=1.5;reasons.push("秋令燥象需复核，水作为润燥候选加权。");}
  if(!reasons.length) reasons.push("当前未形成明确取用路径，仅保留观察。");
  const effectiveRoute=(climateFire&&item.element==="火"||climateWater&&item.element==="水"||dryAutumn&&item.element==="水")?"调候":route.route;
  return {element:item.element,score:Number(score.toFixed(2)),route:effectiveRoute,visibleStems:item.visibleStems,roots:item.roots,available:item.availability,reasons};
 }).sort((a,b)=>b.score-a.score);
 const special=Boolean(options.specialPatternUnresolved);
 const unresolved:string[]=[];
 if(strength.monthCommandUnresolved) unresolved.push("出生时刻对应的月令分日司令尚未核定，旺衰评分保留不确定性。");
 if(strength.verdict==="证据交错，暂不定") unresolved.push("日主旺衰证据交错，不能把扶抑路线直接定为喜用。");
 if(special) unresolved.push("特殊格局仍有成立或破格条件待核验，普通扶抑取用暂不作最终裁定。");
 if(climateFire||climateWater||dryAutumn) unresolved.push("调候候选已单独加权，但仍须核对全局寒暖燥湿、根气与制化。");
 const climatePriority=climateFire||climateWater||dryAutumn;
 const direction:BaziUsefulGodDecision["primaryDirection"]=climatePriority?"调候优先复核":isWeak?"扶抑候选":isStrong?"泄秀制衡候选":"多路并存，暂不定";
 const candidateRanked=scorecard.filter(x=>x.route!=="观察"&&x.score>0);
 const usable=candidateRanked.slice(0,3).map(x=>x.element);
 const cautions=isWeak?[output,wealth,officer]:isStrong?[dm,resource]:[];
 const rationale=[
  "候选排序同时参考天干透出、藏干本中余气、所在柱位、地支冲害破刑、旺衰路线与调候线索；不是按五行数量简单投票。",
  ...candidateRanked.slice(0,3).map(x=>x.element+"："+x.route+"候选，证据权重 "+x.score+"；"+x.reasons.join("")),
  "候选元素在原局无根或受制时，不能仅因理论生克关系就称为有力用神。"
 ];
 if(special||strength.verdict==="证据交错，暂不定") {
  return {primaryDirection:climatePriority?"调候优先复核":"多路并存，暂不定",favourableCandidates:usable,cautionCandidates:[...new Set(cautions)],rationale,unresolved,scorecard,ruleVersion:"bazi-useful-god-evidence-score-v1"};
 }
 return {primaryDirection:direction,favourableCandidates:usable,cautionCandidates:[...new Set(cautions)],rationale,unresolved,scorecard,ruleVersion:"bazi-useful-god-evidence-score-v1"};
}
