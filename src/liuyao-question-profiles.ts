import type { SixKin } from "./liuyao";

export type LiuYaoQuestionCategory =
  | "求财" | "求职" | "事业职位" | "考试学业" | "婚姻感情"
  | "疾病健康" | "官非诉讼" | "房屋田宅" | "买卖交易"
  | "寻人行人" | "子女孕育" | "失物" | "出行" | "合作合伙" | "其他";

export interface LiuYaoQuestionProfile {
  category: LiuYaoQuestionCategory;
  primaryKin: SixKin;
  secondaryKin: SixKin[];
  inspectPositions: Array<"世爻" | "应爻" | "动爻" | "伏神">;
  readingFocus: string[];
  cautions: string[];
  sourceNote: string;
}
const profiles: Record<LiuYaoQuestionCategory,LiuYaoQuestionProfile> = {
  求财:{category:"求财",primaryKin:"妻财",secondaryKin:["子孙","兄弟","父母"],inspectPositions:["世爻","应爻","动爻","伏神"],readingFocus:["妻财为主要财务用神候选","子孙作为财源线索","兄弟作为耗财、竞争线索","父母作为合同、票据、手续或成本线索"],cautions:["须区分正财、偏财、经营收入、投资与借贷；不同事项取象不可混用。"],sourceNote:"常见六爻求财取用框架；最终由占问具体内容确认。"},
  求职:{category:"求职",primaryKin:"官鬼",secondaryKin:["父母","妻财","子孙"],inspectPositions:["世爻","应爻","动爻"],readingFocus:["官鬼观察职位、岗位与录用条件","父母观察简历、合同、资格及通知","世应观察求职者与招聘方关系"],cautions:["已在职求升迁与失业求职的取象重点不同。"],sourceNote:"常见求职取用框架。"},
  事业职位:{category:"事业职位",primaryKin:"官鬼",secondaryKin:["父母","妻财","兄弟"],inspectPositions:["世爻","应爻","动爻","伏神"],readingFocus:["官鬼观察职权、岗位、责任与压力","父母观察制度、文件、组织与上级安排","妻财观察资源及经营成果"],cautions:["创业经营、公司营运与个人升职应拆成不同问题。"],sourceNote:"常见事业类取用框架。"},
  考试学业:{category:"考试学业",primaryKin:"父母",secondaryKin:["官鬼","子孙","兄弟"],inspectPositions:["世爻","应爻","动爻"],readingFocus:["父母观察成绩、文书、录取凭证与知识基础","官鬼观察名次、资格、纪律及竞争压力","世爻观察应试者状态"],cautions:["考试、升学、资格认证和论文审查须分别描述。"],sourceNote:"常见考试取用框架。"},
  婚姻感情:{category:"婚姻感情",primaryKin:"妻财",secondaryKin:["官鬼","应爻" as unknown as SixKin,"兄弟","子孙"],inspectPositions:["世爻","应爻","动爻","伏神"],readingFocus:["传统男女取用法可能以妻财/官鬼分别取配偶象","现代关系分析应同时观察世应、双方意愿及互动","桃花、兄弟、子孙等须按具体问题辅助判断"],cautions:["此类传统取用带有历史性别角色假设；须允许用户指定自身与对象角色，不可据此评判性取向或关系价值。"],sourceNote:"传统婚姻取用存在性别与门派差异；本 profile 仅给出可编辑起点。"},
  疾病健康:{category:"疾病健康",primaryKin:"官鬼",secondaryKin:["子孙","父母"],inspectPositions:["世爻","动爻","伏神"],readingFocus:["传统象义常以官鬼观察病患之象、子孙观察解忧/医药线索","世爻只用于描述问事主体位置","现实症状、检查及医疗意见必须独立处理"],cautions:["六爻不能诊断疾病、预测生死或替代医疗；出现症状应寻求合格医疗人员。"],sourceNote:"仅为传统象义资料，不是医疗工具。"},
  官非诉讼:{category:"官非诉讼",primaryKin:"官鬼",secondaryKin:["父母","兄弟","妻财"],inspectPositions:["世爻","应爻","动爻"],readingFocus:["官鬼观察官方程序、压力与争议","父母观察文件、证据、法规与程序","世应观察双方立场"],cautions:["不得据卦象替代律师意见或作法律结果保证。"],sourceNote:"常见诉讼取用框架。"},
  房屋田宅:{category:"房屋田宅",primaryKin:"父母",secondaryKin:["妻财","兄弟","官鬼"],inspectPositions:["世爻","应爻","动爻"],readingFocus:["父母观察房屋、产权、契约及固定资产","妻财观察资金、价格与支付","应爻观察卖方、买方或外部条件"],cautions:["购房须以产权查册、结构检查、估价及合同审查为准。"],sourceNote:"常见田宅取用框架。"},
  买卖交易:{category:"买卖交易",primaryKin:"妻财",secondaryKin:["父母","兄弟","子孙"],inspectPositions:["世爻","应爻","动爻"],readingFocus:["妻财观察交易标的与资金","父母观察合同、单据及交付文件","兄弟观察竞争、成本或分利争议"],cautions:["应明确自己是买方、卖方、中介还是供货方。"],sourceNote:"常见交易取用框架。"},
  寻人行人:{category:"寻人行人",primaryKin:"子孙",secondaryKin:["父母","官鬼"],inspectPositions:["世爻","应爻","动爻","伏神"],readingFocus:["以具体人物关系和占问内容确定用神","应爻、动爻与六亲组合仅作线索","优先使用现实联络与安全渠道"],cautions:["不得将卦象当作人员实时定位或安全状态证明。"],sourceNote:"传统寻人取用差异较大，须人工确认。"},
  子女孕育:{category:"子女孕育",primaryKin:"子孙",secondaryKin:["父母","官鬼"],inspectPositions:["世爻","应爻","动爻","伏神"],readingFocus:["子孙作为子女象义候选","父母可辅助观察孕育、照护与文书主题","具体问题需区分备孕、怀孕、生产与子女状况"],cautions:["不用于判断是否怀孕、胎儿性别、妊娠结局或医疗风险。"],sourceNote:"传统子女类取用框架；非医学判断。"},
  失物:{category:"失物",primaryKin:"妻财",secondaryKin:["父母","子孙","兄弟"],inspectPositions:["世爻","应爻","动爻","伏神"],readingFocus:["先确定失物性质及其在六亲中的常见取象","世应、动爻与伏神只提供象义线索","结合最后出现地点与现实搜寻"],cautions:["不输出精确位置或保证寻回。"],sourceNote:"传统失物取用需按物品性质调整。"},
  出行:{category:"出行",primaryKin:"父母",secondaryKin:["子孙","官鬼","妻财"],inspectPositions:["世爻","应爻","动爻"],readingFocus:["父母观察交通工具、行程文件与计划","子孙观察顺畅与舒适线索","官鬼观察压力、阻碍或规则要求"],cautions:["交通安全、天气和官方警示优先于卦象。"],sourceNote:"出行事项的六亲取象须按问题细分。"},
  合作合伙:{category:"合作合伙",primaryKin:"兄弟",secondaryKin:["妻财","父母","官鬼"],inspectPositions:["世爻","应爻","动爻"],readingFocus:["兄弟观察伙伴、同业与竞争关系","妻财观察资金、利润及分配","父母观察合同、制度与交付文件"],cautions:["须明确合作方、股权、出资与职责，不用单一六亲代替尽调。"],sourceNote:"常见合作事项取象框架。"},
  其他:{category:"其他",primaryKin:"父母",secondaryKin:["兄弟","子孙","妻财","官鬼"],inspectPositions:["世爻","应爻","动爻"],readingFocus:["先把问题改写成单一、可验证的具体问题","由占断者按问题性质人工选定用神"],cautions:["系统不应在问题不清时自动认定用神。"],sourceNote:"通用占事模板。"}
};
export const LIUYAO_QUESTION_PROFILES: Readonly<Record<LiuYaoQuestionCategory,LiuYaoQuestionProfile>> = profiles;
export function getLiuYaoQuestionProfile(category:LiuYaoQuestionCategory):LiuYaoQuestionProfile {
 const profile=profiles[category];
 if(!profile) throw new Error("六爻事项类别无效");
 return profile;
}
export const LIUYAO_QUESTION_PROFILE_VERSION="liuyao-question-profiles-v1";
