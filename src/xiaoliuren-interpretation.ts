export type XiaoLiuRenPalace = "大安" | "留连" | "速喜" | "赤口" | "小吉" | "空亡";
export type XiaoLiuRenTendency = "偏吉" | "偏凶" | "中性偏滞" | "不定";
export interface XiaoLiuRenPalaceProfile {
 palace: XiaoLiuRenPalace;
 element: "木" | "火" | "土" | "金" | "水";
 tendency: XiaoLiuRenTendency;
 traditionalKeywords: string[];
 interpretationDomains: {
  general: string;
  people: string;
  travel: string;
  disputes: string;
 };
 caution: string;
}
export interface XiaoLiuRenInterpretation {
 palace: XiaoLiuRenPalace;
 profile: XiaoLiuRenPalaceProfile;
 ruleVersion: "xiaoliuren-six-palace-lexicon-v1";
 methodBoundary: string[];
}
const PROFILES: Readonly<Record<XiaoLiuRenPalace, XiaoLiuRenPalaceProfile>> = {
 大安:{palace:"大安",element:"木",tendency:"偏吉",traditionalKeywords:["平稳","守成","安定"],interpretationDomains:{general:"宜稳步推进，重视既有秩序。",people:"关系倾向平和，宜按常规沟通。",travel:"行程以平稳、按计划为主。",disputes:"宜缓和处理，避免主动激化。"},caution:"偏向稳定不等于事情必然成功，仍需结合所问事项。"},
 留连:{palace:"留连",element:"水",tendency:"中性偏滞",traditionalKeywords:["拖延","牵连","反复"],interpretationDomains:{general:"进展可能反复或延迟，宜预留时间。",people:"沟通容易出现等待或牵扯。",travel:"注意改期、等待及衔接问题。",disputes:"宜厘清责任与时间线，避免纠缠。"},caution:"延迟不等于失败，需区分可控流程与外部阻碍。"},
 速喜:{palace:"速喜",element:"火",tendency:"偏吉",traditionalKeywords:["迅速","喜讯","机会"],interpretationDomains:{general:"倾向较快出现消息或阶段性进展。",people:"适合及时回应、把握沟通窗口。",travel:"留意临时安排及快速变化。",disputes:"宜趁信息明确时沟通解决。"},caution:"快速消息不等于长期结果，须核实消息来源。"},
 赤口:{palace:"赤口",element:"金",tendency:"偏凶",traditionalKeywords:["口舌","争执","冲突"],interpretationDomains:{general:"注意沟通摩擦、误解及规则争议。",people:"表达宜克制，重要事项保留记录。",travel:"留意争执、投诉及手续问题。",disputes:"先核对事实和证据，避免情绪化回应。"},caution:"不应将传统凶象理解为必然发生伤害或冲突。"},
 小吉:{palace:"小吉",element:"水",tendency:"偏吉",traditionalKeywords:["小成","助力","渐进"],interpretationDomains:{general:"倾向有小幅助力，适合循序推进。",people:"可寻求熟人协助或建立合作。",travel:"适合预先安排，留意细节。",disputes:"以协商和小步解决为宜。"},caution:"小吉不等于重大目标自动达成。"},
 空亡:{palace:"空亡",element:"土",tendency:"不定",traditionalKeywords:["落空","不实","待定"],interpretationDomains:{general:"信息或结果尚不稳定，宜复核关键条件。",people:"承诺可能未落实，宜确认具体行动。",travel:"计划可能变化，先确认票务与安排。",disputes:"证据不足时不宜仓促下结论。"},caution:"空亡不等于绝对失败；需结合起课法、时令和具体事项。"}
};
/** A transparent interpretive lexicon; it does not alter the underlying 起课 calculation. */
export function interpretXiaoLiuRenPalace(palace: XiaoLiuRenPalace): XiaoLiuRenInterpretation {
 const profile=PROFILES[palace];
 if(!profile) throw new Error("小六壬宫位无效");
 return {
  palace, profile, ruleVersion:"xiaoliuren-six-palace-lexicon-v1",
  methodBoundary:[
   "本层提供六宫传统象意词典，不代替月日起数、时辰计数或流派起课算法。",
   "未输入事项类别、起课时间和流派时，不生成具体事件断语或应期。",
   "吉凶标签是传统象意分类，不是现实事件概率。"
  ]
 };
}
export function listXiaoLiuRenPalaces(): XiaoLiuRenPalaceProfile[] {
 return (["大安","留连","速喜","赤口","小吉","空亡"] as const).map(key=>PROFILES[key]);
}
