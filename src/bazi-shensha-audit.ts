import type { BaziAnalysisReport, BaziPillarKey } from "./bazi-analysis";
import { type Stem, type Branch } from "./five-elements";
import { analyzeBaziNaYin } from "./bazi-nayin";

export type BaziShenShaName="天乙贵人"|"文昌贵人"|"禄神"|"羊刃"|"驿马"|"桃花"|"华盖"|"将星"|"太极贵人"|"福星贵人"|"天厨贵人"|"国印贵人"|"金舆"|"天德贵人"|"月德贵人"|"天德合"|"月德合"|"亡神"|"劫煞"|"灾煞"|"红鸾"|"天喜"|"孤辰"|"寡宿"|"魁罡"|"空亡"|"咸池"|"天医"|"红艳煞"|"阴差阳错"|"十恶大败"|"四废"|"飞刃"|"流霞"|"孤鸾煞"|"天赦"|"学堂"|"词馆"|"金神";
export interface BaziShenShaHit {name:BaziShenShaName;targetPillar:BaziPillarKey;targetBranch:Branch;basis:"日干"|"年干"|"月支"|"年支"|"日支"|"日柱"|"年柱";basisValue:string;note:string;}
export interface BaziShenShaAudit {hits:BaziShenShaHit[];byPillar:Record<BaziPillarKey,BaziShenShaHit[]>;trace:string[];beginnerSummary?:string[];warnings:string[];ruleVersion:"bazi-shensha-common-profile-v1"|"bazi-shensha-expanded-common-profile-v2";}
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
function auditBaziShenShaBase(report:BaziAnalysisReport):BaziShenShaAudit {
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


/** Expanded common-school supplement. Each lookup basis remains visible so users can distinguish different traditions. */
export function auditBaziShenSha(report:BaziAnalysisReport):BaziShenShaAudit {
 const base=auditBaziShenShaBase(report), c=report.chart;
 const keys:BaziPillarKey[]=["year","month","day","hour"];
 const hits=[...base.hits];
 const groups=[
  {members:["申","子","辰"],taoHua:"酉",wang:"亥",jie:"巳",zai:"午"},
  {members:["寅","午","戌"],taoHua:"卯",wang:"巳",jie:"亥",zai:"子"},
  {members:["巳","酉","丑"],taoHua:"午",wang:"申",jie:"寅",zai:"卯"},
  {members:["亥","卯","未"],taoHua:"子",wang:"寅",jie:"申",zai:"酉"}
 ] as const;
 const add=(name:BaziShenShaName,target:Branch,basis:BaziShenShaHit["basis"],basisValue:string,note:string)=>{
  for(const key of keys) if(c[key].branch===target && !hits.some(x=>x.name===name&&x.targetPillar===key&&x.basis===basis))
   hits.push({name,targetPillar:key,targetBranch:target,basis,basisValue,note});
 };
 const addStem=(name:BaziShenShaName,target:Stem,basis:BaziShenShaHit["basis"],basisValue:string,note:string)=>{
  for(const key of keys) if(c[key].stem===target && !hits.some(x=>x.name===name&&x.targetPillar===key&&x.basis===basis))
   hits.push({name,targetPillar:key,targetBranch:c[key].branch,basis,basisValue,note});
 };
 const dayStem=c.day.stem as Stem, yearBranch=c.year.branch as Branch, dayBranch=c.day.branch as Branch, monthBranch=c.month.branch as Branch;
 const taiJi:Record<Stem,Branch[]>={甲:["子","午"],乙:["子","午"],丙:["卯","酉"],丁:["卯","酉"],戊:["辰","戌","丑","未"],己:["辰","戌","丑","未"],庚:["寅","亥"],辛:["寅","亥"],壬:["巳","申"],癸:["巳","申"]};
 const fuXing:Record<Stem,Branch>={甲:"寅",乙:"丑",丙:"子",丁:"亥",戊:"申",己:"未",庚:"午",辛:"巳",壬:"辰",癸:"卯"};
 const tianChu:Record<Stem,Branch>={甲:"巳",乙:"午",丙:"巳",丁:"午",戊:"申",己:"酉",庚:"亥",辛:"子",壬:"寅",癸:"卯"};
 const guoYin:Record<Stem,Branch>={甲:"戌",乙:"亥",丙:"丑",丁:"寅",戊:"丑",己:"寅",庚:"辰",辛:"巳",壬:"未",癸:"申"};
 const jinYu:Record<Stem,Branch>={甲:"辰",乙:"巳",丙:"未",丁:"申",戊:"未",己:"申",庚:"戌",辛:"亥",壬:"丑",癸:"寅"};
 for(const b of taiJi[dayStem]) add("太极贵人",b,"日干",dayStem,"按日干查太极贵人，传统取思辨、研究与领悟象义。");
 add("福星贵人",fuXing[dayStem],"日干",dayStem,"按常用日干表查福星；不同传本有异表。");
 add("天厨贵人",tianChu[dayStem],"日干",dayStem,"按日干查天厨，传统取饮食、照料与生活资源象义。");
 add("国印贵人",guoYin[dayStem],"日干",dayStem,"按日干查国印，传统取规则、信誉与管理象义。");
 add("金舆",jinYu[dayStem],"日干",dayStem,"按日干查金舆，传统取生活资源与出行条件象义。");
 const yearNayin=analyzeBaziNaYin(report).entries.find(x=>x.pillar==="year")!;
 const schoolStar:Record<string,{school:Branch;library:Branch}>={金:{school:"巳",library:"申"},木:{school:"亥",library:"寅"},水:{school:"申",library:"亥"},土:{school:"申",library:"亥"},火:{school:"寅",library:"巳"}};
 add("学堂",schoolStar[yearNayin.element].school,"年柱",c.year.ganzhi,"按年柱纳音五行查学堂；采用常见纳音查法，部分门派另有表。");
 add("词馆",schoolStar[yearNayin.element].library,"年柱",c.year.ganzhi,"按年柱纳音五行查词馆；采用常见纳音查法，部分门派另有表。");
 const yueDe:Record<Branch,Stem>={寅:"丙",午:"丙",戌:"丙",申:"壬",子:"壬",辰:"壬",亥:"甲",卯:"甲",未:"甲",巳:"庚",酉:"庚",丑:"庚"};
 const combine:Record<Stem,Stem>={甲:"己",乙:"庚",丙:"辛",丁:"壬",戊:"癸",己:"甲",庚:"乙",辛:"丙",壬:"丁",癸:"戊"};
 addStem("月德贵人",yueDe[monthBranch],"月支",monthBranch,"按月支所属三合季节查月德贵人。");
 addStem("月德合",combine[yueDe[monthBranch]],"月支",monthBranch,"月德天干五合对应月德合；仅作辅助线索。");
 const tianDe:Record<Branch,Stem|Branch>={寅:"丁",卯:"申",辰:"壬",巳:"辛",午:"亥",未:"甲",申:"癸",酉:"寅",戌:"丙",亥:"乙",子:"巳",丑:"庚"};
 const td=tianDe[monthBranch];
 if("甲乙丙丁戊己庚辛壬癸".includes(td)) addStem("天德贵人",td as Stem,"月支",monthBranch,"按常用月支天德表查得；个别月份以地支查法，流派有异。");
 else add("天德贵人",td as Branch,"月支",monthBranch,"按常用月支天德表查得；个别月份以天干查法，流派有异。");
 if(["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"].includes(td)) addStem("天德合",combine[td as Stem],"月支",monthBranch,"天德天干五合对应天德合；仅作辅助线索。");
 const findGroup=(b:Branch)=>groups.find(g=>(g.members as readonly string[]).includes(b))!;
 const groupDay=findGroup(dayBranch);
 for(const [basis,b] of [["年支",yearBranch],["日支",dayBranch]] as const){
  const g=findGroup(b);
  add("亡神",g.wang,basis,b,"按"+basis+"所属三合局查亡神；仅作传统象义线索。");
  add("劫煞",g.jie,basis,b,"按"+basis+"所属三合局查劫煞；不据此预测事故或破财。");
  add("灾煞",g.zai,basis,b,"按"+basis+"所属三合局查灾煞；不据此断定灾祸。");
 }
 const red:Record<Branch,Branch>={子:"卯",丑:"寅",寅:"丑",卯:"子",辰:"亥",巳:"戌",午:"酉",未:"申",申:"未",酉:"午",戌:"巳",亥:"辰"};
 const clash:Record<Branch,Branch>={子:"午",丑:"未",寅:"申",卯:"酉",辰:"戌",巳:"亥",午:"子",未:"丑",申:"寅",酉:"卯",戌:"辰",亥:"巳"};
 add("红鸾",red[yearBranch],"年支",yearBranch,"按年支查红鸾，传统取喜庆与关系机会象义。");
 add("天喜",clash[red[yearBranch]],"年支",yearBranch,"按红鸾对冲支查天喜，传统取喜庆氛围象义。");
 const gu:Record<Branch,Branch>={寅:"巳",卯:"巳",辰:"巳",巳:"申",午:"申",未:"申",申:"亥",酉:"亥",戌:"亥",亥:"寅",子:"寅",丑:"寅"};
 const gua:Record<Branch,Branch>={寅:"丑",卯:"丑",辰:"丑",巳:"辰",午:"辰",未:"辰",申:"未",酉:"未",戌:"未",亥:"戌",子:"戌",丑:"戌"};
 add("孤辰",gu[yearBranch],"年支",yearBranch,"按年支季节组查孤辰；不等于孤独或婚姻不顺。");
 add("寡宿",gua[yearBranch],"年支",yearBranch,"按年支季节组查寡宿；不等于孤独或婚姻不顺。");
 add("咸池",groupDay.taoHua,"日支",dayBranch,"按日支三合局查咸池（桃花异名）；不直接等同感情结果。");
 const monthOrder:Branch[]=["寅","卯","辰","巳","午","未","申","酉","戌","亥","子","丑"];
 const monthIndex=monthOrder.indexOf(monthBranch);
 add("天医",monthOrder[(monthIndex+11)%12],"月支",monthBranch,"按月令顺序查天医；只作传统养护意识象义，不能用于医学诊断。");
 const redYan:Record<Stem,Branch>={甲:"午",乙:"申",丙:"寅",丁:"未",戊:"辰",己:"辰",庚:"戌",辛:"酉",壬:"子",癸:"申"};
 add("红艳煞",redYan[dayStem],"日干",dayStem,"按日干查红艳；传统取人际吸引力象义，不作桃花吉凶定论。");
 const flyingBlade:Record<Branch,Branch>={子:"午",丑:"未",寅:"申",卯:"酉",辰:"戌",巳:"亥",午:"子",未:"丑",申:"寅",酉:"卯",戌:"辰",亥:"巳"};
 const yangRen:Record<Stem,Branch>={甲:"卯",乙:"寅",丙:"午",丁:"巳",戊:"午",己:"巳",庚:"酉",辛:"申",壬:"子",癸:"亥"};
 add("飞刃",flyingBlade[yangRen[dayStem]],"日干",dayStem,"按羊刃对冲支查飞刃；仅提示谨慎与冲动管理，不预测伤害。");
 const liuXia:Record<Stem,Branch>={甲:"酉",乙:"戌",丙:"未",丁:"申",戊:"巳",己:"午",庚:"辰",辛:"卯",壬:"亥",癸:"寅"};
 add("流霞",liuXia[dayStem],"日干",dayStem,"按日干查流霞；古法象义有异，不作健康或事故预测。");
 const yinYangBad=new Set(["丙子","丁丑","戊寅","辛卯","壬辰","癸巳","丙午","丁未","戊申","辛酉","壬戌","癸亥"]);
 const tenEvil=new Set(["甲辰","乙巳","丙申","丁亥","戊戌","己丑","庚辰","辛巳","壬申","癸亥"]);
 const lone=new Set(["乙巳","丁巳","辛亥","戊申","甲寅"]);
 const direct=(name:BaziShenShaName,note:string)=>hits.push({name,targetPillar:"day",targetBranch:dayBranch,basis:"日柱",basisValue:c.day.ganzhi,note});
 if(yinYangBad.has(c.day.ganzhi)) direct("阴差阳错","日柱属于常见阴差阳错日表；流派取象有差异，不据此断婚姻成败。");
 if(tenEvil.has(c.day.ganzhi)) direct("十恶大败","日柱属于常见十恶大败日表；须结合全局与门派条件，不代表必然破财。");
 if(lone.has(c.day.ganzhi)) direct("孤鸾煞","日柱属于常见孤鸾煞日表；不等于婚姻必败，需结合全盘关系结构。");
 if(new Set(["乙丑","己巳","癸酉"]).has(c.day.ganzhi)) direct("金神","日柱属于常见金神三日表；是否成格还须看时柱、月令与制化条件。");
 const seasonDay:Record<string,string[]>={春:["戊寅"],夏:["甲午"],秋:["戊申"],冬:["甲子"]};
 const season=monthIndex<3?"春":monthIndex<6?"夏":monthIndex<9?"秋":"冬";
 if(seasonDay[season].includes(c.day.ganzhi)) direct("天赦","按出生季节与日柱查常见天赦日；仅作传统宽解象义。");
 const fourWastes:Record<string,string[]>={春:["庚申","辛酉"],夏:["壬子","癸亥"],秋:["甲寅","乙卯"],冬:["丙午","丁巳"]};
 if(fourWastes[season].includes(c.day.ganzhi)) direct("四废","按出生季节与日柱查四废日；须结合全局，不作健康、寿命或成败断语。");

 if(["庚辰","庚戌","壬辰","戊戌"].includes(c.day.ganzhi)) hits.push({name:"魁罡",targetPillar:"day",targetBranch:dayBranch,basis:"日支",basisValue:c.day.ganzhi,note:"日柱属于常见魁罡四日；是否成格仍须结合全局，不单独断性格或吉凶。"});
 const stems=["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"], branches=["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
 const si=stems.indexOf(c.day.stem),bi=branches.indexOf(dayBranch),xun=(bi-si+12)%12;
 for(const v of [branches[(xun+10)%12],branches[(xun+11)%12]] as Branch[]) add("空亡",v,"日支",c.day.ganzhi,"按日柱所在旬查旬空；仅标记传统空亡位置，不等同现实失去或失败。");
 const unique=hits.filter((x,i,a)=>a.findIndex(y=>y.name===x.name&&y.targetPillar===x.targetPillar&&y.basis===x.basis)===i);
 const byPillar=Object.fromEntries(keys.map(k=>[k,unique.filter(x=>x.targetPillar===k)])) as BaziShenShaAudit["byPillar"];
 const plain:Record<string,string>={"天乙贵人":"遇到支持与协助的机会较容易出现，仍要主动经营人际。","文昌贵人":"学习、表达、写作或整理信息方面可多投入。","太极贵人":"适合深度研究、思考和持续学习。","天德贵人":"遇到支持、缓和矛盾或获得帮助的机会值得留意。","月德贵人":"处理人际与合作问题时，可多留意协调和缓冲机会。","福星贵人":"生活资源与支持条件值得珍惜，仍需主动经营。","天厨贵人":"饮食、照料与生活品质方面可多留意。","国印贵人":"适合重视专业信誉、制度流程与责任承担。","金舆":"生活资源、出行与照顾条件方面可多留意。","禄神":"适合建立稳定技能、收入来源与长期积累。","驿马":"人生阶段可能更常遇到出差、迁动或环境转换主题。","桃花":"人际吸引力与社交机会值得留意，不等于感情必顺。","华盖":"独立思考、专注钻研或艺术兴趣可能较突出。","将星":"适合承担责任、组织协调与带领团队。","红鸾":"关系、人际或喜庆主题可多留意。","天喜":"人际互动与喜庆氛围可多留意。","天德合":"关系协调与化解误会方面可多留意。","月德合":"合作中适合以沟通和缓和方式处理分歧。","羊刃":"行动力与冲劲可能较强，重要决定宜避免急躁。","劫煞":"涉及金钱、合作和风险时宜多做核对。","灾煞":"提醒重视安全与风险管理，不代表一定发生灾祸。","亡神":"做事宜保持专注，重要事项做好记录与复核。","孤辰":"需要平衡独处空间与关系经营，不代表孤独终身。","寡宿":"关系中宜主动沟通，不代表婚姻不顺。","咸池":"社交吸引力与人际互动可多留意。","天医":"适合主动建立规律作息与健康管理习惯，不是医学判断。","红艳煞":"人际吸引力与表达方式可多留意。","阴差阳错":"关系沟通宜减少误会，重要决定多确认。","十恶大败":"财务安排宜谨慎规划，不代表一定破财。","四废":"做事宜先建立节奏与持续性，不代表能力不足。","飞刃":"重要行动避免冲动，注意安全规范。","流霞":"健康与安全以现实检查和专业意见为准。","孤鸾煞":"关系中宜主动沟通，不代表婚姻必败。","天赦":"适合把握修正、和解与重新整理的机会。","学堂":"学习、训练和专业积累方面可多投入。","词馆":"文字表达、整理知识和专业呈现方面可多投入。","金神":"做事宜讲究规则与节制，是否成格需看全盘。","魁罡":"传统认为个性与行动较有主见，仍须结合全盘。","空亡":"某些事情可能有反复或落空感，不能单独断失败。"};
 const beginnerSummary=unique.filter(x=>plain[x.name]).slice(0,5).map(x=>plain[x.name]);
 return {...base,hits:unique,byPillar,beginnerSummary,trace:unique.map(x=>({year:"年柱",month:"月柱",day:"日柱",hour:"时柱"} as Record<BaziPillarKey,string>)[x.targetPillar]+x.targetBranch+"见"+x.name+"（按"+x.basis+" "+x.basisValue+"）"),
  warnings:[...base.warnings,"已扩展常用贵人、德合、福禄、红鸾天喜、亡劫灾、孤辰寡宿、魁罡与旬空等查法；神煞大全仍存在门派异表，未验证条目不会冒充已实现。","神煞仅为辅助象义，不得单独断婚姻、灾祸、财富或寿命。"],
  ruleVersion:"bazi-shensha-expanded-common-profile-v2"};
}
