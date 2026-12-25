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
      ? "盘中出现多个同类用神，尚未选定主用神。"
      : status === "MISSING_USEFUL_GOD"
        ? "盘中没有找到所选六亲的明爻或伏神。"
        : status === "INVALID_USEFUL_GOD_SELECTION"
          ? "当前用神爻位选择与候选资料不一致。"
          : "尚未完成用神选择。";
    return {
      ...base, status: "NEEDS_USEFUL_GOD", headline: "先确认用神，暂不下断语",
      verdict: "暂不能定",
      plainAnswer: reason + "六爻断事必须先明确这件事由哪一爻代表；未确认之前，直接说吉或凶会误导使用者。",
      why: [reason, "请检查占问是否具体，并结合事项类别、世应、动静和伏神，选定唯一主用神。"],
      practicalGuidance: ["确认唯一主用神后，再综合月建日辰、旺衰、动变、原神忌神及世应关系。"],
      timingGuidance: ["用神未确定，不给出应期。"],
      limitations: ["系统不会为了生成答案而擅自选择第一条候选用神。"]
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
  const originals = analysis.roleEvidence?.entries.filter(entry => entry.role === "原神") ?? [];
  const taboos = analysis.roleEvidence?.entries.filter(entry => entry.role === "忌神") ?? [];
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
    ...entry.movementEvidence.filter(x => /回头生|进神/.test(x)).map(x => "原神第" + entry.position + "爻：" + x)
  ]);
  const rolePressures = taboos.flatMap(entry => [
    ...(entry.seasonalStrength === "旺" || entry.seasonalStrength === "相" ? ["忌神第" + entry.position + "爻得令（" + entry.seasonalStrength + "）"] : []),
    ...entry.movementEvidence.filter(x => /回头生|进神/.test(x)).map(x => "忌神第" + entry.position + "爻：" + x)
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
    ...(useful.seasonalStrength === "旺" || useful.seasonalStrength === "相" ? ["用神得月令季节支持（" + useful.seasonalStrength + "）"] : []),
    ...roleSupportDirectEvidence,
    ...roleSupports,
    ...ledger.hiddenEmergence.filter(x => x.status !== "条件不足").flatMap(x => x.evidence.map(y => "伏神出伏线索：" + y))
  ]);
  const pressure = unique([
    ...useful.pressureSignals,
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
  const hasStrongSupport = (monthSupport && daySupport)
    || directSupportSignals.some(x => /回头生/.test(x))
    || roleSupportMovement.length > 0;
  const hasStrongPressure = (monthPressure && dayPressure)
    || directPressureSignals.some(x => /回头克|化泄|化制/.test(x))
    || rolePressureMovement.length > 0;
  let verdict: LiuYaoJudgementTone = "暂不能定";
  // Unresolved void/break conditions block a one-sided conclusion. They may
  // later prove to be 冲开、暗动、出空 or 真空/破败 depending on context.
  if (isVoid || hasBreak) {
    if (hasStrongSupport && hasStrongPressure) verdict = "吉凶参半";
  } else if (hasStrongSupport && hasStrongPressure) verdict = "吉凶参半";
  else if (hasStrongSupport && !hasStrongPressure) verdict = "偏向有利";
  else if (hasStrongPressure && !hasStrongSupport) verdict = "偏向受阻";

  const plainAnswer = verdict === "偏向有利"
    ? "从目前已确认的主用神证据看，事情发展偏向有利；关键依据是用神有支持条件，暂未发现同等明确的核心反向条件。仍要看世应互动和未裁定的冲合条件。"
    : verdict === "偏向受阻"
      ? "从目前已确认的主用神证据看，事情发展偏向受阻；关键问题在于用神失令或受到明显压力。若有动爻、原神或出空条件，仍可能改变过程，不能只凭单一信号断定最终结果。"
      : verdict === "吉凶参半"
        ? "这卦不是单纯的好或坏：主用神同时出现明确的生扶与制约线索，代表事情有机会但伴随阻力，结果取决于动变、世应和冲合条件如何落实。"
        : "现有证据不足以负责任地判断吉凶。旺相休囚只是背景，不能单独决定成败；目前尚未形成足够明确的月日生克或动变证据，暂不强行下断语。";

  const why = [
    "本次占问类别为「" + input.category + "」，主用神为第" + useful.position + "爻「" + useful.kin + "」，地支" + useful.branch + "，五行" + useful.element + "。",
    "卦属" + analysis.hexagramStructure.palace + "宫「" + analysis.hexagramStructure.palaceStage + "」，世爻第" + analysis.shiYing.shi.position + "爻，应爻第" + analysis.shiYing.ying.position + "爻。",
    "用神月令状态为「" + useful.seasonalStrength + "」，旬空状态为「" + useful.voidState + "」。",
    ...analysis.shiYing.signals.map(x => "世应关系：" + x),
    ...analysis.judgementLedger.interactions.slice(0, 5).map(x => "地支关系候选：" + x.relation + "（" + x.positions.join("、") + "爻），" + x.verdict + "；" + x.unresolved.slice(0, 2).join("、")),
    ...analysis.branchFormations.formations.slice(0, 4).map(x => "组合结构：" + x.kind + "（" + x.branches.join("、") + "），" + x.status + "；" + x.cautions[0]),
    ...profile.readingFocus.map(x => "事项取象提示：" + x),
    ...(useful.kin !== profile.primaryKin ? ["当前选定六亲为「" + useful.kin + "」，与此事项常见主用神「" + profile.primaryKin + "」不同；请确认是否因具体问法而调整。"] : []),
    ...roleSummary("原神", originals),
    ...roleSummary("忌神", taboos)
  ];
  const movingLineMeaning = ledger.lines.filter(line => line.moving).map(line =>
    "第" + line.position + "爻发动（" + line.kin + "，" + line.branch + "）： " +
    [...line.movementSignals, ...line.supportSignals, ...line.pressureSignals].join("；") +
    (line.changedBranch ? "；变至" + line.changedBranch : "")
  );
  const practicalGuidance = [
    "先把卦意当作趋势与条件分析，不要把它当成必然发生的结果。",
    "判断重点：主用神是否持续得生扶、忌神是否发动、世应关系是否支持事情落实。",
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
  return {
    ...base, status: verdict === "暂不能定" ? "NEEDS_MORE_EVIDENCE" : "READY",
    headline: verdict === "偏向有利" ? "主用神得助，趋势偏顺" : verdict === "偏向受阻" ? "主用神受压，过程偏阻" : verdict === "吉凶参半" ? "有利有阻，关键看后续条件" : "证据未齐，暂缓定论",
    verdict, plainAnswer, why, supportiveEvidence: support, opposingEvidence: pressure,
    movingLineMeaning: movingLineMeaning.length ? movingLineMeaning : ["本卦没有动爻，重点观察静卦用神、世应及月日作用。"],
    practicalGuidance, timingGuidance, limitations
  };
}
