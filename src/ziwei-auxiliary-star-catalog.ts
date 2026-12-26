import type { Element } from "./five-elements";

export type ZiweiAuxiliaryStar =
  | "左辅" | "右弼" | "文昌" | "文曲" | "天魁" | "天钺"
  | "禄存" | "擎羊" | "陀罗" | "火星" | "铃星"
  | "地空" | "地劫" | "天马" | "红鸾" | "天喜"
  | "天刑" | "天姚" | "孤辰" | "寡宿";

export type ZiweiStarNature = "辅佐" | "科名才艺" | "贵人" | "财禄" | "刑煞" | "空劫" | "动曜" | "桃花" | "孤寡";
export interface ZiweiAuxiliaryStarProfile {
  name: ZiweiAuxiliaryStar;
  nature: ZiweiStarNature;
  element?: Element;
  keywords: string[];
  readingPrompts: string[];
  caution: string;
}

const profiles: ZiweiAuxiliaryStarProfile[] = [
  { name:"左辅", nature:"辅佐", element:"土", keywords:["助力","协调","执行支援"], readingPrompts:["观察同辈协作、团队支援与实际助力。","结合右弼、主星及所在宫位判断助力性质。"], caution:"辅佐星不应脱离主星与宫位独立定吉凶。" },
  { name:"右弼", nature:"辅佐", element:"水", keywords:["辅助","人缘","弹性"], readingPrompts:["观察非正式支持、人际协调与弹性资源。","与左辅及煞曜同参。"], caution:"不可将单见右弼直接解释为必有贵人。" },
  { name:"文昌", nature:"科名才艺", element:"金", keywords:["条理","文书","考试"], readingPrompts:["观察制度化表达、学习、文书与逻辑能力。","结合文曲、化科及官禄宫。"], caution:"不代表考试或学历结果必然成功。" },
  { name:"文曲", nature:"科名才艺", element:"水", keywords:["表达","艺术","感受"], readingPrompts:["观察表达、艺术感受、修辞与沟通风格。","结合文昌及四化判断发挥方向。"], caution:"须避免把才艺象义等同现实成就。" },
  { name:"天魁", nature:"贵人", element:"火", keywords:["提携","公开助力","机会"], readingPrompts:["观察较公开、制度性或长辈型提携。","结合天钺及宫位事件主题。"], caution:"贵人象义是分析线索，不是事件保证。" },
  { name:"天钺", nature:"贵人", element:"火", keywords:["暗助","引荐","转圜"], readingPrompts:["观察间接引荐、关键时刻的转圜资源。","与天魁、左右及主星合参。"], caution:"不可单星推定贵人身份或出现时间。" },
  { name:"禄存", nature:"财禄", element:"土", keywords:["积累","资源","守成"], readingPrompts:["观察资源留存、累积与保守配置。","须同时检查擎羊陀罗夹制及宫位主题。"], caution:"禄存不等于现金收入，也不自动代表富贵。" },
  { name:"擎羊", nature:"刑煞", element:"金", keywords:["刚烈","阻力","切割"], readingPrompts:["观察冲突、切割、竞争及高压处理方式。","结合庙陷、主星制化和具体宫位。"], caution:"不得据此作疾病、伤害或事故的确定性预测。" },
  { name:"陀罗", nature:"刑煞", element:"金", keywords:["迟滞","纠缠","反复"], readingPrompts:["观察延迟、反复、牵制及长期磨合。","与擎羊及宫位主星共同判断。"], caution:"不应把迟滞象义直接等同失败。" },
  { name:"火星", nature:"刑煞", element:"火", keywords:["急迫","爆发","行动"], readingPrompts:["观察快速反应、急进与突发压力。","结合铃星、主星及宫位环境。"], caution:"不据单星断定暴力或事故。" },
  { name:"铃星", nature:"刑煞", element:"火", keywords:["隐性压力","骤变","敏感"], readingPrompts:["观察隐性紧张、突然变化与压力累积。","与火星及四化共同审视。"], caution:"须以现实信息校正，不作恐吓式解释。" },
  { name:"地空", nature:"空劫", element:"火", keywords:["落空","理想化","重估"], readingPrompts:["观察预期落差、资源虚化与重新定义价值。","结合地劫、禄存及宫位主题。"], caution:"不代表必然破财或一无所有。" },
  { name:"地劫", nature:"空劫", element:"火", keywords:["耗损","变数","重组"], readingPrompts:["观察资源耗损、计划变动与风险暴露。","结合地空及实际资源条件。"], caution:"不应脱离现实财务资料断言损失。" },
  { name:"天马", nature:"动曜", element:"火", keywords:["迁动","差旅","转换"], readingPrompts:["观察移动、跨域、工作转换与流动性。","结合命迁、官禄及禄权科忌。"], caution:"动象不必然代表搬迁或出国。" },
  { name:"红鸾", nature:"桃花", element:"水", keywords:["喜庆","关系","吸引"], readingPrompts:["观察关系吸引、社交喜庆与情感表达。","结合天喜、夫妻宫及现实关系状态。"], caution:"不可单星推定婚期或婚姻结果。" },
  { name:"天喜", nature:"桃花", element:"水", keywords:["愉悦","喜讯","社交"], readingPrompts:["观察愉悦互动、社交喜讯与关系气氛。","与红鸾及流年宫位合参。"], caution:"喜庆象义不等于特定事件必然发生。" },
  { name:"天刑", nature:"刑煞", element:"火", keywords:["规则","界限","裁断"], readingPrompts:["观察制度、边界、纪律与裁断议题。","结合官禄、父母及法律现实信息。"], caution:"不得据此判断必有官非。" },
  { name:"天姚", nature:"桃花", element:"水", keywords:["魅力","表现","情感互动"], readingPrompts:["观察个人魅力、表现欲与互动吸引。","结合主星及其他桃花曜。"], caution:"不应作道德标签或确定性情感判断。" },
  { name:"孤辰", nature:"孤寡", element:"土", keywords:["独立","独处","边界"], readingPrompts:["观察独立处理事务、独处需求与关系边界。","结合夫妻、福德及整体星系。"], caution:"不代表注定孤独或婚姻不顺。" },
  { name:"寡宿", nature:"孤寡", element:"土", keywords:["内敛","自处","慢热"], readingPrompts:["观察情感表达节奏、内在空间与慢热倾向。","结合孤辰及主星结构。"], caution:"不可单星断言无伴侣。" }
];

export const ZIWEI_AUXILIARY_STAR_PROFILES: Readonly<Record<ZiweiAuxiliaryStar, ZiweiAuxiliaryStarProfile>> =
  Object.fromEntries(profiles.map(profile => [profile.name, profile])) as Record<ZiweiAuxiliaryStar, ZiweiAuxiliaryStarProfile>;

export function getZiweiAuxiliaryStarProfile(star: ZiweiAuxiliaryStar): ZiweiAuxiliaryStarProfile {
  const profile = ZIWEI_AUXILIARY_STAR_PROFILES[star];
  if (!profile) throw new Error("紫微辅煞曜名称无效");
  return profile;
}

export const ZIWEI_AUXILIARY_STAR_CATALOG_VERSION = "ziwei-auxiliary-malefic-catalog-v1";
