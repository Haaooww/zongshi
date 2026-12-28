import type { SixGod } from "./liuyao";

export interface LiuYaoSixGodProfile {
  name: SixGod;
  keywords: string[];
  traditionalImagery: string[];
  readingPrompts: string[];
  caution: string;
}
const profiles: Record<SixGod,LiuYaoSixGodProfile> = {
 青龙:{name:"青龙",keywords:["喜庆","生发","文雅","宴饮"],traditionalImagery:["喜事、礼仪、酒食、贵气与较温和的助力"],readingPrompts:["结合用神六亲与所在宫位，观察喜庆、礼仪或资源支持线索。","若临用神或发动，仍须检查旺衰、空破及变爻。"],caution:"青龙不保证喜事，也不应把酒色等象义机械套用于个人。"},
 朱雀:{name:"朱雀",keywords:["言语","文书","消息","争辩"],traditionalImagery:["口舌、表达、讯息、文书、传播与争议"],readingPrompts:["结合父母爻观察文件、申请、合同与通知。","结合官鬼或兄弟观察争论、沟通压力及公开表达。"],caution:"朱雀不等于必有诉讼或口舌灾祸。"},
 勾陈:{name:"勾陈",keywords:["土地","迟滞","固定","牵连"],traditionalImagery:["田土、房产、固定资产、拖延与牵连"],readingPrompts:["结合父母、妻财及田宅事项观察固定资产与手续。","结合月日冲合及动静判断拖延线索。"],caution:"勾陈不直接证明土地纠纷或事务停滞。"},
 螣蛇:{name:"螣蛇",keywords:["疑虑","反复","虚惊","缠绕"],traditionalImagery:["疑虑、反复、复杂纠缠、惊惧与不确定"],readingPrompts:["检查是否有重复沟通、信息不完整或预期焦虑。","须由现实证据区分真实阻碍与主观担忧。"],caution:"不得用螣蛇制造恐惧或推断精神疾病。"},
 白虎:{name:"白虎",keywords:["压力","刚猛","损耗","执行"],traditionalImagery:["强硬、压力、损耗、执法与行动"],readingPrompts:["结合官鬼、兄弟及具体事项观察竞争、强制或高压环节。","涉及健康与安全时只作为文化象义，不作诊断或事故预测。"],caution:"白虎不等于伤病、死亡或灾祸。"},
 玄武:{name:"玄武",keywords:["隐情","暗处","流动","疑点"],traditionalImagery:["隐蔽、秘密、暗中活动、流动与信息差"],readingPrompts:["结合妻财、父母及失物问题观察资料不透明或信息缺口。","先寻找可验证事实，不把象义直接指认为欺骗。"],caution:"玄武不证明某人撒谎、出轨或犯罪。"}
};
export const LIUYAO_SIX_GOD_PROFILES: Readonly<Record<SixGod,LiuYaoSixGodProfile>> = profiles;
export function getLiuYaoSixGodProfile(god:SixGod):LiuYaoSixGodProfile {
 const profile=profiles[god]; if(!profile) throw new Error("六神名称无效"); return profile;
}
export const LIUYAO_SIX_GODS_VERSION="liuyao-six-gods-interpretation-v1";
