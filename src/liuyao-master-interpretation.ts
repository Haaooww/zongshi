import type { LiuYaoAnalysisReport } from "./liuyao-analysis";
import { getLiuYaoQuestionProfile, type LiuYaoQuestionCategory } from "./liuyao-question-profiles";

export type LiuYaoJudgementTone = "偏向有利" | "偏向受阻" | "吉凶参半" | "暂不能定";

export interface LiuYaoMasterInterpretation {
  version: "liuyao-master-interpretation-v3";
  status: "READY" | "NEEDS_USEFUL_GOD" | "NEEDS_MORE_EVIDENCE";
  question: string;
  category: LiuYaoQuestionCategory;
  headline: string;
  verdict: LiuYaoJudgementTone;
  plainAnswer: string;
  why: string[];
  supportiveEvidence: string[];
  opposingEvidence: string[];
  movingLineMeaning: string[];
  practicalGuidance: string[];
  timingGuidance: string[];
  topicEvidence: string[];
  limitations: string[];
}

const unique = (items: string[]) => [...new Set(items.filter(Boolean))];

/**
 * Turns the rule engine's auditable evidence into a readable, question-led
 * interpretation. It deliberately uses qualitative conditions rather than
 * an additive 吉凶 score and refuses to invent a verdict when the useful god
 * is ambiguous or the core evidence is incomplete.
 */
export function interpretLiuYaoForUser(input: {
  question: string;
  category: LiuYaoQuestionCategory;
  analysis: LiuYaoAnalysisReport;
  hexagramName?: string;
  changedHexagramName?: string;
}): LiuYaoMasterInterpretation {
  const { analysis } = input;
  const base = {
    version: "liuyao-master-interpretation-v3" as const,
    question: input.question.trim() || "未填写具体问题",
    category: input.category,
    supportiveEvidence: [] as string[],
    opposingEvidence: [] as string[],
    movingLineMeaning: [] as string[],
    timingGuidance: [] as string[],
    topicEvidence: [] as string[],
    limitations: [] as string[]
  };
  const profile = getLiuYaoQuestionProfile(input.category);
  if (!input.question.trim()) {
    return {
      ...base, status: "NEEDS_MORE_EVIDENCE", headline: "先写清楚要问的事情",
      verdict: "暂不能定",
      plainAnswer: "目前没有具体占问内容。请写明你真正想知道的结果，例如「这次面试能否获得录取」或「这笔交易能否按期回款」。同一卦象必须围绕一个明确问题解释。",
      why: ["缺少具体占问，无法判断六亲取用是否与现实问题对应。", ...profile.readingFocus],
      practicalGuidance: ["一次只问一件事，并说明你在事情中的身份、对象和时间范围。"],
      timingGuidance: ["问题未明确，不给应期。"],
      limitations: [...profile.cautions, "未提供具体问题，因此不生成吉凶结论。"]
    };
  }
  const status = analysis.usefulGod?.status;
  if (status !== "READY") {
    const reason = status === "MULTIPLE_USEFUL_GOD"
      ? "卦中有多个同类对象，需要结合问题问法分辨主次。"
      : status === "MISSING_USEFUL_GOD"
        ? "卦中没有直接出现所选类别的代表爻，须检查伏神及问题类别。"
        : status === "INVALID_USEFUL_GOD_SELECTION"
          ? "当前选择的爻位与卦中候选不一致。"
          : "尚未完成代表事项的爻位确认。";
    const candidates = analysis.usefulGod?.usefulCandidates ?? [];
    const candidateDescriptions = candidates.map(candidate =>
      "从下往上第" + candidate.position + "条线" +
      (candidate.source === "明爻" ? "直接出现相关线索" : "下方藏有相关线索") +
      (candidate.changing ? "，目前正在变化" : "，目前暂时稳定")
    );
    const candidateAuditDescriptions = candidates.map(candidate =>
      (candidate.source === "明爻" ? "明爻" : "伏神") + "第" + candidate.position + "爻，" +
      candidate.branch + "，" + candidate.element + "，" +
      (candidate.changing ? "发动" : "安静")
    );
    const movingDescriptions = analysis.judgementLedger.lines.filter(line => line.moving).map(line =>
      "第" + line.position + "爻发动，" + line.kin + "临" + line.branch +
      (line.changedBranch ? "，变化后到" + line.changedBranch : "")
    );
    const isMultiple = status === "MULTIPLE_USEFUL_GOD";
    return {
      ...base, status: "NEEDS_MORE_EVIDENCE",
      headline: isMultiple ? "卦象已成：有多个相关对象，先看主次" : "卦象已成：代表事项的线索需要核对",
      verdict: "暂不能定",
      plainAnswer: isMultiple
        ? "这卦并不是没有结果可看，而是出现了多个可能代表这件事关键对象的线索。它们分别是：" +
          (candidateDescriptions.length ? candidateDescriptions.join("；") : "候选资料尚未完整") +
          "。目前不能随便挑一个来断成败。先结合你问的是哪一个具体对象、谁主动、哪一方正在行动，以及事情处于什么阶段，分清主次后才能作更明确判断。"
        : reason + "但卦象的整体结构仍可分析；当前先保留为条件判断，不把缺少直接代表爻误说成事情必然不好。",
      why: [
        reason,
        ...candidateAuditDescriptions.map(x => "相关候选：" + x),
        "世爻在第" + analysis.shiYing.shi.position + "爻，应爻在第" + analysis.shiYing.ying.position + "爻。",
        ...analysis.shiYing.signals.map(x => "世应关系：" + x),
    ...analysis.advanceRetreat.entries.map(x => "第" + x.position + "爻动化" + x.kind + "（" + x.originalBranch + "变" + x.changedBranch + "），需结合该爻六亲身份及旺衰判断。"),
        ...movingDescriptions,
        ...profile.readingFocus
      ],
      supportiveEvidence: candidateDescriptions.length
        ? candidateDescriptions.map(x => "卦中出现相关线索：" + x)
        : ["目前没有可直接确认的代表爻；这不等于事情没有机会。"],
      opposingEvidence: [
        "代表事项的爻位尚未唯一确认，因此不同候选可能对应不同人物或环节。",
        ...(analysis.warnings.slice(0, 2))
      ],
      movingLineMeaning: movingDescriptions.length ? movingDescriptions : ["本卦没有明确发动的爻；仍可结合世应和静爻观察当前关系。"],
      practicalGuidance: [
        "先把问题限定为一个对象或一个结果，避免同时问几个人、几件事。",
        "核对候选爻分别对应谁或哪个环节，再观察现实中的主动方、回应和实际行动。",
        ...profile.cautions
      ],
      timingGuidance: ["目前不强行给日期；先分清代表对象，再结合动爻、日月和空破条件判断时间。"],
      limitations: [
        "本次保留多个候选，不会为了给出吉凶而随意挑选第一爻。",
        "当前结论是条件性分析，不代表整卦所有规则已经完成最终裁定。",
        ...analysis.judgementBoundary.slice(0, 2)
      ]
    };
  }

  const ledger = analysis.judgementLedger;
  const selectedCandidate = analysis.usefulGod?.selectedCandidate;
  const hiddenUsefulEvidence = selectedCandidate?.source === "伏神"
    ? analysis.roleEvidence?.entries.find(entry =>
        entry.source === "伏神" && entry.position === selectedCandidate.position && entry.role === "用神"
      )
    : undefined;
  const hiddenUsefulKin = selectedCandidate?.source === "伏神"
    ? analysis.usefulGod?.entries.find(entry =>
        entry.source === "伏神" && entry.position === selectedCandidate.position && entry.role === "用神"
      )
    : undefined;
  const hiddenRelationSignals = hiddenUsefulEvidence?.monthDayEvidence ?? [];
  const hiddenUseful = hiddenUsefulEvidence && hiddenUsefulKin ? {
    position: hiddenUsefulEvidence.position,
    kin: hiddenUsefulKin.kin,
    branch: hiddenUsefulKin.branch,
    element: hiddenUsefulKin.element,
    seasonalStrength: hiddenUsefulEvidence.seasonalStrength,
    voidState: hiddenUsefulEvidence.voidState,
    supportSignals: [
      ...hiddenRelationSignals.filter(x => /^(月令|日辰)(我生|同我)$/.test(x))
        .map(x => x.replace(/^月令/, "月令五行 ").replace(/^日辰/, "日辰五行 ")),
      ...hiddenUsefulEvidence.movementEvidence.filter(x => /回头生/.test(x))
    ],
    pressureSignals: [
      ...hiddenRelationSignals.filter(x => /^(月令|日辰)我克$/.test(x))
        .map(x => x.replace(/^月令/, "月令五行克爻").replace(/^日辰/, "日辰五行克爻")),
      ...hiddenUsefulEvidence.movementEvidence.filter(x => /回头克|化泄|化制/.test(x))
    ],
    movementSignals: hiddenUsefulEvidence.movementEvidence,
    conditionalSignals: [...hiddenUsefulEvidence.hiddenFlyingEvidence, ...hiddenUsefulEvidence.unresolved],
    unresolved: hiddenUsefulEvidence.unresolved
  } : undefined;
  const useful = ledger.lines.find(line => line.usefulRole === "用神")
    ?? hiddenUseful
    ?? ledger.lines.find(line => line.position === selectedCandidate?.position && line.kin === analysis.input.selectedKin);
  const toBeginnerLanguage = (item: string) => item
    .replace(/用神/g, "这件事的关键").replace(/原神/g, "帮助这件事的力量").replace(/忌神/g, "造成阻碍的因素").replace(/仇神/g, "间接阻力")
    .replace(/月令/g, "当月环境").replace(/日辰/g, "当天状况").replace(/我生/g, "得到帮助").replace(/同我/g, "得到支持").replace(/我克/g, "受到压制")
    .replace(/回头生/g, "变化后反而得到帮助").replace(/回头克/g, "变化后反而受到压制").replace(/化泄/g, "变化后力量减弱").replace(/化制/g, "变化后受到牵制")
    .replace(/旬空|静空|动空/g, "暂时未落实").replace(/月破/g, "受到当月冲击").replace(/日冲/g, "受到当天冲击")
    .replace(/得令/g, "处于有利时令").replace(/季节强度/g, "季节环境力量")
    .replace(/进神/g, "发展趋势向前推进").replace(/退神/g, "发展趋势有退缩或减弱迹象")
    .replace(/旺衰/g, "力量强弱").replace(/动静/g, "是否发动").replace(/候选/g, "可能迹象")
    .replace(/冲散/g, "冲击而减弱").replace(/冲开/g, "冲击而显现").replace(/暗动/g, "表面安静但可能暗中变化")
    .replace(/入墓|墓库/g, "受到限制或暂时受困").replace(/飞伏关系/g, "隐藏线索与表面线索的关系")
    .replace(/伏神/g, "隐藏的线索").replace(/飞神/g, "表面对应的线索")
    .replace(/六冲/g, "明显冲突").replace(/六合/g, "相互牵连").replace(/六害/g, "暗中不利").replace(/六破/g, "破损或不稳定").replace(/自刑/g, "内部反复或自我牵制").replace(/相刑/g, "彼此牵制")
    .replace(/旺相/g, "力量较足").replace(/休囚/g, "力量偏弱").replace(/旺/g, "较有力").replace(/相/g, "有支持").replace(/囚|死/g, "偏弱");
  const topicMeaning: Partial<Record<LiuYaoQuestionCategory, Partial<Record<string, string>>>> = {
    "求财": { "子孙":"收入来源与业务机会", "兄弟":"竞争、分利与资金消耗", "父母":"合同、单据与经营成本" },
    "求职": { "父母":"简历、资格、通知与聘用文件", "妻财":"薪酬与待遇", "子孙":"个人发挥与工作适应" },
    "事业职位": { "父母":"制度、文件与上级安排", "妻财":"资源与经营成果", "兄弟":"同事竞争与团队协作" },
    "考试学业": { "官鬼":"名次、资格与考核压力", "子孙":"发挥状态与临场表现", "兄弟":"同场竞争" },
    "婚姻感情": { "官鬼":"关系对象与责任", "兄弟":"外部竞争或关系摩擦", "子孙":"相处感受与关系缓和" },
    "合作合伙": { "妻财":"出资、利润与分配", "父母":"合同、制度与交付", "官鬼":"责任、风险与约束" },
    "买卖交易": { "父母":"合同、单据与交付", "兄弟":"竞争、成本与分利", "子孙":"需求、销售渠道与收益来源" },
    "房屋田宅": { "妻财":"价格、资金与付款", "兄弟":"议价竞争与共同权益", "官鬼":"产权风险与限制条件" },
    "官非诉讼": { "父母":"证据、文件与程序", "兄弟":"对方立场与争议", "妻财":"费用与赔偿" },
    "出行": { "子孙":"行程顺畅与舒适度", "官鬼":"阻碍、规则与风险", "妻财":"费用与资源" },
    "失物": { "父母":"物品属性与存放线索", "子孙":"寻回过程的助力", "兄弟":"遗失、被拿取或竞争线索" },
    "寻人行人": { "父母":"联络信息与消息", "官鬼":"阻碍与安全顾虑", "子孙":"行程活动线索" },
    "子女孕育": { "父母":"照护、安排与相关手续", "官鬼":"压力与需留意事项" },
    "疾病健康": { "子孙":"传统象义中的缓解与照护线索", "父母":"检查、治疗安排与医疗文件" },
    "其他": { "兄弟":"相关人员或竞争因素", "子孙":"进展与缓解因素", "妻财":"资源与实际成本", "官鬼":"责任与压力" }
  };
  const secondaryEntries = (analysis.roleEvidence?.entries ?? [])
    .filter(entry => profile.secondaryKin.includes(entry.kin as typeof profile.primaryKin))
    .sort((a, b) => profile.secondaryKin.indexOf(a.kin as typeof profile.primaryKin) - profile.secondaryKin.indexOf(b.kin as typeof profile.primaryKin));
  const topicEvidence = secondaryEntries.flatMap(entry => {
    const meaning = topicMeaning[input.category]?.[entry.kin];
    if (!meaning) return [];
    const line = entry.source === "明爻"
      ? analysis.judgementLedger.lines.find(item => item.position === entry.position)
      : undefined;
    const signs = [
      ...(line?.moving ? ["该位置正在变化"] : []),
      ...(entry.seasonalStrength === "旺" || entry.seasonalStrength === "相" ? ["当下环境对这条线索较有利"] : []),
      ...(entry.seasonalStrength === "囚" || entry.seasonalStrength === "死" ? ["当下环境对这条线索较不利"] : []),
      ...(line?.monthElementRelation === "我生" || line?.monthElementRelation === "同我" ? ["当月环境有助力"] : []),
      ...(line?.monthElementRelation === "我克" ? ["当月环境形成压制"] : []),
      ...(line?.dayElementRelation === "我生" || line?.dayElementRelation === "同我" ? ["当天状况有助力"] : []),
      ...(line?.dayElementRelation === "我克" ? ["当天状况形成压制"] : []),
      ...(line && line.voidState !== "不空" && line.voidState !== "未知" ? ["目前存在暂未落实的因素"] : []),
      ...(line?.movementSignals.filter(signal => /回头生|回头克|化泄|化制|进神|退神/.test(signal)).map(toBeginnerLanguage) ?? []),
      ...(entry.source === "伏神" ? entry.hiddenFlyingEvidence.filter(signal => /飞神|伏神|出伏|回头生|回头克|月建|日辰/.test(signal)).map(toBeginnerLanguage) : [])
    ];
    if (!signs.length) return [];
    const sourceText = entry.source === "伏神" ? "伏藏的" : "";
    return ["辅助观察" + meaning + "：" + sourceText + "第" + entry.position + "爻" + signs.join("，") + "。"];
  }).slice(0, 2);
  const originals = analysis.roleEvidence?.entries.filter(entry => entry.role === "原神") ?? [];
  const taboos = analysis.roleEvidence?.entries.filter(entry => entry.role === "忌神") ?? [];
  const advanceAt = (position: number, source: "明爻" | "伏神" = "明爻") => source === "明爻" ? analysis.advanceRetreat.entries.find(entry => entry.position === position) : undefined;
  const usefulAdvance = useful && selectedCandidate?.source === "明爻" ? advanceAt(useful.position) : undefined;
  const roleSummary = (label: string, entries: typeof originals) => entries.map(entry =>
    label + "（" + entry.source + "）第" + entry.position + "爻（" + entry.branch + "），" +
    "季令" + entry.seasonalStrength + "；" +
    [...entry.monthDayEvidence, ...entry.movementEvidence, ...entry.hiddenFlyingEvidence].join("、")
  );
  const roleSupportDirectEvidence = originals.flatMap(entry =>
    entry.monthDayEvidence.filter(x => /^(月令|日辰)(我生|同我)$/.test(x))
      .map(x => "原神第" + entry.position + "爻：" + x)
  );
  const rolePressureDirectEvidence = taboos.flatMap(entry =>
    entry.monthDayEvidence.filter(x => /^(月令|日辰)我克$/.test(x))
      .map(x => "忌神第" + entry.position + "爻：" + x)
  );
  const roleSupports = originals.flatMap(entry => [
    ...(entry.seasonalStrength === "旺" || entry.seasonalStrength === "相" ? ["原神第" + entry.position + "爻得令（" + entry.seasonalStrength + "）"] : []),
    ...entry.movementEvidence.filter(x => /回头生|进神/.test(x)).map(x => "原神第" + entry.position + "爻：" + x),
    ...(advanceAt(entry.position, entry.source)?.kind === "进神" ? ["原神第" + entry.position + "爻动化进神"] : [])
  ]);
  const rolePressures = taboos.flatMap(entry => [
    ...(entry.seasonalStrength === "旺" || entry.seasonalStrength === "相" ? ["忌神第" + entry.position + "爻得令（" + entry.seasonalStrength + "）"] : []),
    ...entry.movementEvidence.filter(x => /回头生|进神/.test(x)).map(x => "忌神第" + entry.position + "爻：" + x),
    ...(advanceAt(entry.position)?.kind === "进神" ? ["忌神第" + entry.position + "爻动化进神"] : [])
  ]);
  if (!useful) {
    return {
      ...base, status: "NEEDS_MORE_EVIDENCE", headline: "主用神资料未能对应",
      verdict: "暂不能定",
      plainAnswer: "虽然已选择用神，但分析账本中找不到对应爻位。请重新确认用神来源和爻位。",
      why: ["用神选择与逐爻证据账本未能对应。"],
      practicalGuidance: ["重新选择用神候选后再生成解卦。"],
      timingGuidance: ["暂不判断应期。"],
      limitations: ["系统不以其他爻位代替主用神。"]
    };
  }

  const support = unique([
    ...useful.supportSignals,
    ...(usefulAdvance?.kind === "进神" ? ["用神动化进神"] : []),
    ...(useful.seasonalStrength === "旺" || useful.seasonalStrength === "相" ? ["用神得月令季节支持（" + useful.seasonalStrength + "）"] : []),
    ...roleSupportDirectEvidence,
    ...roleSupports,
    ...ledger.hiddenEmergence.filter(x => x.status !== "条件不足").flatMap(x => x.evidence.map(y => "伏神出伏线索：" + y))
  ]);
  const pressure = unique([
    ...useful.pressureSignals,
    ...(usefulAdvance?.kind === "退神" ? ["用神动化退神"] : []),
    ...(useful.seasonalStrength === "囚" || useful.seasonalStrength === "死" ? ["用神失令（" + useful.seasonalStrength + "）"] : []),
    ...rolePressureDirectEvidence,
    ...rolePressures,
    ...useful.movementSignals.filter(x => /回头克|化泄|化制/.test(x))
  ]);
  const unresolved = unique([
    ...useful.unresolved,
    ...useful.conditionalSignals,
    ...ledger.unresolved
  ]);
  const isVoid = useful.voidState === "动空" || useful.voidState === "静空";
  const hasBreak = useful.conditionalSignals.some(x => /月破|日冲/.test(x));
  if (isVoid) pressure.push("用神处于" + useful.voidState + "状态，须辨动空、出空或填实条件");
  if (hasBreak) pressure.push("用神涉及月破或日冲候选，须结合旺衰及动静辨冲散、冲开或暗动");
  // Seasonal strength is context, not a standalone verdict. Require a direct
  // month/day generation or same-element signal, or a moving-line response.
  // Void, break and clash remain conditional until their school-specific
  // treatment is resolved; they must not be counted as automatic 凶.
  const directSupportSignals = useful.supportSignals.filter(x =>
    /月令五行 (我生|同我)|日辰五行 (我生|同我)|回头生/.test(x)
  );
  const directPressureSignals = useful.pressureSignals.filter(x =>
    /月令五行克爻|日辰五行克爻|回头克|化泄|化制/.test(x)
  );
  const roleSupportMovement = roleSupports.filter(x => /回头生|进神/.test(x));
  // A taboo line that itself receives 生扶 (回头生/进神) strengthens the obstacle.
  const rolePressureMovement = rolePressures.filter(x => /回头生|进神/.test(x));
  // Seasonal strength and the month-element relation can describe the same
  // influence, so they are not counted twice. Require both month and day
  // support/pressure, or an explicit moving-line transformation.
  const monthSupport = useful.supportSignals.some(x => /月令五行 (我生|同我)/.test(x))
    || originals.some(entry => entry.monthDayEvidence.some(x => /^月令(我生|同我)$/.test(x)));
  const daySupport = useful.supportSignals.some(x => /日辰五行 (我生|同我)/.test(x))
    || originals.some(entry => entry.monthDayEvidence.some(x => /^日辰(我生|同我)$/.test(x)));
  const monthPressure = useful.pressureSignals.some(x => /月令五行克爻/.test(x))
    || taboos.some(entry => entry.monthDayEvidence.includes("月令我克"));
  const dayPressure = useful.pressureSignals.some(x => /日辰五行克爻/.test(x))
    || taboos.some(entry => entry.monthDayEvidence.includes("日辰我克"));
  // Do not demand BOTH month and day to point in the same direction in every
  // case: that made ordinary charts fall through to 暂不能定 too often.
  // A day-level relation corroborated by the month-season strength (or the
  // inverse for pressure) is two distinct layers of evidence. Month relation
  // and seasonal strength alone are the same source and are never double-counted.
  const usefulHasIndependentSupport = daySupport
    && (useful.seasonalStrength === "旺" || useful.seasonalStrength === "相");
  const usefulHasIndependentPressure = dayPressure
    && (useful.seasonalStrength === "囚" || useful.seasonalStrength === "死");
  const hasStrongSupport = (monthSupport && daySupport)
    || usefulHasIndependentSupport
    || directSupportSignals.some(x => /回头生/.test(x))
    || roleSupportMovement.length > 0
    || usefulAdvance?.kind === "进神";
  const hasStrongPressure = (monthPressure && dayPressure)
    || usefulHasIndependentPressure
    || directPressureSignals.some(x => /回头克|化泄|化制/.test(x))
    || rolePressureMovement.length > 0
    || usefulAdvance?.kind === "退神";
  const hasAnySupport = monthSupport || daySupport || useful.supportSignals.some(x => /回头生/.test(x));
  const hasAnyPressure = monthPressure || dayPressure || useful.pressureSignals.some(x => /回头克|化泄|化制/.test(x));
  let verdict: LiuYaoJudgementTone = "暂不能定";
  // Void and break remain genuine blockers for a one-sided conclusion.
  // If both sides have evidence, report the mixed picture instead of hiding it
  // behind a generic undetermined label.
  if (isVoid || hasBreak) {
    if ((hasStrongSupport && hasStrongPressure) || (hasAnySupport && hasAnyPressure)) verdict = "吉凶参半";
  } else if (hasStrongSupport && hasStrongPressure) verdict = "吉凶参半";
  else if (hasStrongSupport && !hasStrongPressure) verdict = "偏向有利";
  else if (hasStrongPressure && !hasStrongSupport) verdict = "偏向受阻";

  const topicLabel: Record<LiuYaoQuestionCategory, string> = {
    "求财":"这笔钱或这次收入","求职":"这次求职","事业职位":"这次工作发展",
    "考试学业":"这次考试或学习目标","婚姻感情":"你们这段关系","合作合伙":"这次合作",
    "买卖交易":"这笔交易","房屋田宅":"这次房屋事项","出行":"这趟行程",
    "疾病健康":"目前的健康安排","官非诉讼":"这次纠纷","寻人行人":"寻找或联系对方",
    "子女孕育":"这件家庭计划","失物":"寻找失物","其他":"你问的这件事"
  };
  const subject = topicLabel[input.category] ?? "你问的这件事";
  const plainEvidence = (items: string[], empty: string) => items.length
    ? items.slice(0, 2).map(toBeginnerLanguage)
    : [empty];
  const helpfulText = plainEvidence(support, "目前没有看到明确、直接的助力信号。").slice(0, 2).join("；");
  const obstacleText = plainEvidence(pressure, "目前没有看到明确、直接的阻碍信号。").slice(0, 2).join("；");
  const userFacingUnresolved = unique([
    ...useful.unresolved,
    ...useful.conditionalSignals.filter(signal => /旬空|静空|动空|月破|日冲|入墓|墓库|伏神|飞神/.test(signal))
  ]);
  const unresolvedText = userFacingUnresolved.length
    ? "仍需留意：" + userFacingUnresolved.slice(0, 2).map(toBeginnerLanguage).join("；") + "。"
    : "";
  const usefulLine = ledger.lines.find(line => line.usefulRole === "用神");
  const lineContext = usefulLine
    ? "卦象中代表核心事项的线索，落在从下往上第" + usefulLine.position + "条线上，" +
      (usefulLine.moving ? "这一爻正在发动，说明事情有变化点，后续发展值得重点观察。" : "这一爻目前没有发动，暂时看不到它主动改变的迹象。")
    : selectedCandidate?.source === "伏神"
      ? "代表核心事项的线索目前伏在从下往上第" + selectedCandidate.position + "条线之下，没有直接显现在明面；要结合外部条件和后续变化观察它能否发挥作用。"
      : "";
  const movingSummary = ledger.lines.filter(line => line.moving).map(line => {
    const effects = line.movementSignals.filter(signal =>
      /回头生|回头克|化泄|化制|进神|退神|伏吟|反吟/.test(signal)
    );
    const effectText = effects.length ? "，" + effects.slice(0, 2).map(toBeginnerLanguage).join("、") : "";
    return "第" + line.position + "爻（" + line.kin + "，" + line.branch + "）发动" +
      (line.changedBranch ? "，变至" + line.changedBranch : "") + effectText;
  });
  const movementText = movingSummary.length
    ? "另外，卦中具体变化为：" + movingSummary.join("；") + "。"
    : "目前没有明显发动的爻，判断重点放在关键事项、双方关系及当下条件能否持续。";
  const topicEvidenceText = topicEvidence.length ? "另外，" + topicEvidence.join("；") : "";
  const plainAnswer = verdict === "偏向有利"
    ? subject + "目前偏向有利。卦中较明确的帮助是：" + helpfulText + "。 " + lineContext + movementText + "这代表事情具备推进条件，但还不等于结果已经落实；仍要核实对方回应、资源和实际安排。" + topicEvidenceText
    : verdict === "偏向受阻"
      ? subject + "目前偏向受阻。主要压力来自：" + obstacleText + "。 " + lineContext + movementText + "这表示推进时较容易遇到卡点，建议先处理最明显的障碍，再决定是否继续投入时间或成本。" + topicEvidenceText
      : verdict === "吉凶参半"
        ? subject + "目前利弊并存。较有利的一面是：" + helpfulText + "；需要处理的一面是：" + obstacleText + "。 " + lineContext + movementText + "现阶段适合小步推进、逐项核实，不宜孤注一掷。" + topicEvidenceText
        : subject + "目前还不能可靠地断定成败，但卦象仍提供了可参考的方向。有利线索：" + helpfulText + "；不利线索：" + obstacleText + "。 " + lineContext + movementText + (unresolvedText ? unresolvedText : "") + "因此暂时只能说明趋势和条件，不能把它说成必成或必败。接下来重点观察现实进展、明确回应，以及承诺是否兑现。" + topicEvidenceText;


  const why = [
    "本次占问类别为「" + input.category + "」，主用神为第" + useful.position + "爻「" + useful.kin + "」，地支" + useful.branch + "，五行" + useful.element + "。",
    "卦属" + analysis.hexagramStructure.palace + "宫「" + analysis.hexagramStructure.palaceStage + "」，世爻第" + analysis.shiYing.shi.position + "爻，应爻第" + analysis.shiYing.ying.position + "爻。",
    "用神月令状态为「" + useful.seasonalStrength + "」，旬空状态为「" + useful.voidState + "」。",
    ...analysis.shiYing.signals.map(x => "世应关系：" + x),
    ...analysis.judgementLedger.interactions.slice(0, 5).map(x => "地支关系候选：" + x.relation + "（" + x.positions.join("、") + "爻），" + x.verdict + "；" + x.unresolved.slice(0, 2).join("、")),
    ...analysis.branchFormations.formations.slice(0, 4).map(x => "组合结构：" + x.kind + "（" + x.branches.join("、") + "），" + x.status + "；" + x.cautions[0]),
    ...profile.readingFocus.map(x => "事项取象提示：" + x),
    ...topicEvidence,
    ...(useful.kin !== profile.primaryKin ? ["当前选定六亲为「" + useful.kin + "」，与此事项常见主用神「" + profile.primaryKin + "」不同；请确认是否因具体问法而调整。"] : []),
    ...roleSummary("原神", originals),
    ...roleSummary("忌神", taboos)
  ];
  const movingLineMeaning = ledger.lines.filter(line => line.moving).map(line =>
    "第" + line.position + "爻发动（" + line.kin + "，" + line.branch + "）： " +
    [...line.movementSignals, ...line.supportSignals, ...line.pressureSignals, ...(advanceAt(line.position) ? ["动化" + advanceAt(line.position)!.kind] : [])].join("；") +
    (line.changedBranch ? "；变至" + line.changedBranch : "")
  );
  const practicalGuidance = [
    "先把卦意当作趋势与条件分析，不要把它当成必然发生的结果。",
    "接下来重点观察：事情有没有实质进展、相关人员是否给出明确回应、承诺和安排是否真正落实。",
    ...profile.cautions.map(x => "事项提醒：" + x),
    ...(input.category === "求财" ? ["落实到现实：核对现金流、付款能力、合同条款与回款节点，不因卦象扩大投资或借贷。"] : []),
    ...(input.category === "求职" || input.category === "事业职位" ? ["落实到现实：继续跟进招聘方/主管，核对职位职责、薪酬、书面 offer 与决策时间。"] : []),
    ...(input.category === "婚姻感情" ? ["落实到现实：以双方明确沟通、意愿和实际行动为准，不用卦象替对方作决定。"] : []),
    ...(input.category === "买卖交易" || input.category === "合作合伙" ? ["落实到现实：核对对方资信、合同责任、付款条件、交付及退出机制。"] : []),
    ...(input.category === "疾病健康" ? ["卦象不能诊断疾病或判断治疗结果；症状与治疗请以合格医疗人员意见为准。"] : []),
    ...(input.category === "官非诉讼" ? ["法律结果应以证据、程序和律师意见为准，卦象不能代替法律判断。"] : [])
  ];
  const timingGuidance = analysis.timing?.signals.length
    ? analysis.timing.signals.map(x => x.signal + "：" + x.evidence.join("；") + "（" + x.status + "）")
    : ["目前没有足够条件给出可靠日期；不把单一地支候选直接换算成确定日期。"];
  const limitations = unique([
    "这是依据当前已实现规则生成的传统术数解释，不是客观概率模型，也不能保证事件发生。",
    ...unresolved.slice(0, 8),
    ...analysis.judgementBoundary.slice(0, 3)
  ]);
  const hexagramContext = input.hexagramName
    ? "本卦《" + input.hexagramName + "》" +
      (input.changedHexagramName && input.changedHexagramName !== input.hexagramName
        ? "变为《" + input.changedHexagramName + "》；"
        : "未变；")
    : "";
  const shiYingRelationText: Record<string, string> = {
    "同我": "你这一方与外部条件呈同类关系，双方力量较接近。",
    "我生": "你这一方对外部条件有付出或推动，需留意投入是否过多。",
    "生我": "外部条件对你这一方有生扶，属于可利用的助力线索。",
    "我克": "你这一方对外部条件有主动掌控或制约的迹象。",
    "克我": "外部条件对你这一方形成压力，需要观察能否承受或化解。"
  };
  const shiYingText = "你这一方落在第" + analysis.shiYing.shi.position +
    "爻，外部或对方落在第" + analysis.shiYing.ying.position + "爻。" +
    (shiYingRelationText[analysis.shiYing.elementRelation] ?? "双方关系仍需结合具体事项判断") +
    (analysis.shiYing.branchRelations.length
      ? "双方地支另有" + analysis.shiYing.branchRelations.join("、") + "关系，须结合双方力量和事情变化判断。"
      : "") +
    "世应关系只作辅助，不单独决定成败。";
  const completePlainAnswer = hexagramContext + plainAnswer + shiYingText;

  return {
    ...base, status: verdict === "暂不能定" ? "NEEDS_MORE_EVIDENCE" : "READY",
    headline: verdict === "偏向有利" ? "整体趋势偏顺" : verdict === "偏向受阻" ? "目前阻力较明显" : verdict === "吉凶参半" ? "有机会，也有需要处理的阻碍" : "暂时无法定成败，但可以看清当前线索",
    verdict, plainAnswer: completePlainAnswer, why: [ ...(hexagramContext ? [hexagramContext] : []), shiYingText, ...why ], supportiveEvidence: plainEvidence(support, "目前没有明显的有利迹象。"), opposingEvidence: plainEvidence(pressure, "目前没有明显的阻碍迹象。"),
    movingLineMeaning: movingLineMeaning.length ? movingLineMeaning : ["本卦没有动爻，重点观察静卦用神、世应及月日作用。"],
    practicalGuidance, timingGuidance, limitations
  };
}
