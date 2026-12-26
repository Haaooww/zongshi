import type { BaziAnalysisReport, BaziPillarKey } from "./bazi-analysis";
import { STEMS, type Stem, type Branch } from "./five-elements";

export type BaziShenShaName="天乙贵人"|"文昌贵人"|"禄神"|"羊刃"|"驿马"|"桃花"|"华盖"|"将星";
export interface BaziShenShaHit {name:BaziShenShaName;targetPillar:BaziPillarKey;targetBranch:Branch;basis:"日干"|"年支"|"日支";basisValue:string;note:string;}
export interface BaziShenShaAudit {hits:BaziShenShaHit[];byPillar:Record<BaziPillarKey,BaziShenShaHit[]>;trace:string[];warnings:string[];ruleVersion:"bazi-shensha-common-profile-v1";}
const LABELS:Record<BaziPillarKey,string>={year:"年柱",month:"月柱",day:"日柱",hour:"时柱"};
const TIAN_YI:Record<Stem,Branch[]>={甲:["丑","未"],乙:["子","申"],丙:["亥","酉"],丁:["亥","酉"],戊:["丑","未"],己:["子","申"],庚:["丑","未"],辛:["午","寅"],壬:["卯","巳"],癸:["卯","巳"]};
const WEN_CHANG:Record<Stem,Branch>={甲:"巳",乙:"午",丙:"申",丁:"酉",戊:"申",己:"酉",庚:"亥",辛:"子",壬:"寅",癸:"卯"};
const LU:Record<Stem,Branch>={甲:"寅",乙:"卯",丙:"巳",丁:"午",戊:"巳",己:"午",庚:"申",辛:"酉",壬:"亥",癸:"子"};
const YANG_REN:Record<Stem,Branch>={甲:"卯",乙:"寅",丙:"午",丁:"巳",戊:"午",己:"巳",庚:"酉",辛:"申",壬:"子",癸:"亥"};
const GROUPS:{members:Branch[];yiMa:Branch;taoHua:Branch;huaGai:Branch;jiangXing:Branch}[]=[
 {members:["申","子","辰"],yiMa:"寅",taoHua:"酉",huaGai:"辰",jiangXing:"子"},
 {members:["寅","午","戌"],yiMa:"申",taoHua:"卯",huaGai:"戌",jiangXing:"午"},
 {members:["巳","酉","丑"],yiMa:"亥",taoHua:"午",huaGai:"丑",jiangXing:"酉"},
 {members:["亥","卯","未"],yiMa:"巳",taoHua:"子",huaGai:"未",jiangXing:"卯"}
];
export function auditBaziShenSha(report:BaziAnalysisReport):BaziShenShaAudit {
 const c=report.chart,dayStem=c.day.stem,yearBranch=c.year.branch,dayBranch=c.day.branch;
 const keys:BaziPillarKey[]=["year","month","day","hour"],hits:BaziShenShaHit[]=[];
 const push=(name:BaziShenShaName,target:Branch,basis:"日干"|"年支"|"日支",basisValue:string,note:string)=>{
  for(const key of keys)if(c[key].branch===target)hits.push({name,targetPillar:key,targetBranch:target,basis,basisValue,note});
 };
 for(const target of TIAN_YI[dayStem])push("天乙贵人",target,"日干",dayStem,"以日干查贵人支；只列命局出现位置，不代表现实中必有贵人相助。");
 push("文昌贵人",WEN_CHANG[dayStem],"日干",dayStem,"以日干查文昌支；传统取学习、表达与文书象义。");
 push("禄神",LU[dayStem],"日干",dayStem,"以日干查禄支；传统取禄位与自身资源象义。");
 push("羊刃",YANG_REN[dayStem],"日干",dayStem,"按常用阳刃表查支；不因出现羊刃便断凶。");
 const groupFor=(branch:Branch)=>GROUPS.find(g=>g.members.includes(branch))!;
 for(const [basis,basisBranch] of [["年支",yearBranch],["日支",dayBranch]] as const){
  const group=groupFor(basisBranch);
  push("驿马",group.yiMa,basis,basisBranch,"按"+basis+"所属三合局查驿马；年支与日支口径分别保留。");
  push("桃花",group.taoHua,basis,basisBranch,"按"+basis+"所属三合局查桃花；不直接等同感情结果。");
  push("华盖",group.huaGai,basis,basisBranch,"按"+basis+"所属三合局查华盖；仅作传统象义线索。");
  push("将星",group.jiangXing,basis,basisBranch,"按"+basis+"所属三合局查将星；不单独判定权位或成就。");
 }
 const unique=hits.filter((x,i,a)=>a.findIndex(y=>y.name===x.name&&y.targetPillar===x.targetPillar&&y.basis===x.basis)===i);
 const byPillar=Object.fromEntries(keys.map(key=>[key,unique.filter(x=>x.targetPillar===key)])) as BaziShenShaAudit["byPillar"];
 return {hits:unique,byPillar,trace:unique.map(x=>LABELS[x.targetPillar]+x.targetBranch+"见"+x.name+"（"+x.basis+" "+x.basisValue+"）"),warnings:["神煞采用常见表法，流派、查法（年支或日支）及取象权重可能不同；本模块将来源口径分别标明。","神煞只作为辅助象义，不得覆盖四柱结构、旺衰、格局、喜用及大运流年，也不得单凭一个神煞断吉凶。","此处不包含完整神煞系统，未列神煞不代表命局没有其他神煞。"],ruleVersion:"bazi-shensha-common-profile-v1"};
}
