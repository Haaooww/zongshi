import type { Element } from "./five-elements";
export type ZiweiMainStar="紫微"|"天机"|"太阳"|"武曲"|"天同"|"廉贞"|"天府"|"太阴"|"贪狼"|"巨门"|"天相"|"天梁"|"七杀"|"破军";
export type ZiweiStarGroup="紫微星系"|"天府星系";
export interface ZiweiMainStarProfile {
 name:ZiweiMainStar;element:Element;group:ZiweiStarGroup;keywords:string[];analysisPrompts:string[];
}
export const ZIWEI_MAIN_STAR_PROFILES:Readonly<Record<ZiweiMainStar,ZiweiMainStarProfile>>={
 紫微:{name:"紫微",element:"土",group:"紫微星系",keywords:["统筹","主导","组织","尊贵意识"],analysisPrompts:["观察命主如何承担责任与组织资源。","结合辅弼、煞曜及所在宫位判断主导力的表达方式。"]},
 天机:{name:"天机",element:"木",group:"紫微星系",keywords:["思考","策划","变化","机巧"],analysisPrompts:["观察思考、规划、学习及变化适应能力。","结合四化与煞曜区分灵活应变和思虑过度。"]},
 太阳:{name:"太阳",element:"火",group:"紫微星系",keywords:["外显","照顾","付出","名望"],analysisPrompts:["观察公开表达、责任承担及对外付出。","须结合庙旺、昼夜盘及所在宫位判断表现强弱。"]},
 武曲:{name:"武曲",element:"金",group:"紫微星系",keywords:["执行","财务","纪律","决断"],analysisPrompts:["观察执行、资源管理、财务纪律与决断方式。","结合财帛、官禄及四化判断资源运用主题。"]},
 天同:{name:"天同",element:"水",group:"紫微星系",keywords:["协调","享受","亲和","缓和"],analysisPrompts:["观察人际协调、舒适需求与冲突缓和方式。","结合煞曜及化忌判断安逸倾向或压力来源。"]},
 廉贞:{name:"廉贞",element:"火",group:"紫微星系",keywords:["原则","关系","规则","表达欲"],analysisPrompts:["观察规则意识、关系边界及个人表达。","结合所在宫位和四化辨别管理、社交或情感主题。"]},
 天府:{name:"天府",element:"土",group:"天府星系",keywords:["守成","管理","储备","稳定"],analysisPrompts:["观察管理、储备、承载与稳定资源的能力。","结合财库结构及对宫三方判断守成与扩张的平衡。"]},
 太阴:{name:"太阴",element:"水",group:"天府星系",keywords:["内在","细致","规划","积累"],analysisPrompts:["观察内在安全感、细节处理、长期积累与照料。","结合庙旺、昼夜盘及四化判断表达方式。"]},
 贪狼:{name:"贪狼",element:"木",group:"天府星系",keywords:["欲望","交际","才艺","探索"],analysisPrompts:["观察兴趣、社交、才艺及资源拓展方向。","结合桃花曜、四化和宫位避免单星标签化。"]},
 巨门:{name:"巨门",element:"水",group:"天府星系",keywords:["语言","研究","辨析","疑问"],analysisPrompts:["观察语言表达、研究、质疑与信息辨析。","结合化禄化忌及辅煞判断沟通优势与争议来源。"]},
 天相:{name:"天相",element:"水",group:"天府星系",keywords:["协调","制度","辅助","公正"],analysisPrompts:["观察制度协作、协调支持及公平意识。","结合紫微、府库及官禄宫判断辅助与管理角色。"]},
 天梁:{name:"天梁",element:"土",group:"天府星系",keywords:["原则","庇护","经验","规范"],analysisPrompts:["观察经验传承、保护、规范与原则。","结合化科、化权及煞曜判断责任与压力。"]},
 七杀:{name:"七杀",element:"金",group:"天府星系",keywords:["开创","决断","竞争","突破"],analysisPrompts:["观察面对竞争、风险与重大决策的方式。","结合制化、辅佐及三方四正判断开创是否有支援。"]},
 破军:{name:"破军",element:"水",group:"天府星系",keywords:["改革","重组","突破","更新"],analysisPrompts:["观察旧结构拆解、改革及重新建立的能力。","结合禄存、四化及三方判断变动成本与资源承接。"]}
};
export function getZiweiMainStarProfile(star:ZiweiMainStar):ZiweiMainStarProfile {
 const profile=ZIWEI_MAIN_STAR_PROFILES[star];if(!profile)throw new Error("紫微主星名称无效");return profile;
}
export const ZIWEI_MAIN_STAR_CATALOG_VERSION="ziwei-fourteen-main-star-profile-v1";
