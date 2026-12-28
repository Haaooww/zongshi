import type { LiuYaoChart } from "./liuyao";
import { BRANCHES, type Branch } from "./five-elements";

export interface LiuYaoGuaShenReport {
  version: "liuyao-gua-shen-classical-v2";
  status: "已自动推算" | "待排";
  methodLabel: string;
  branch?: Branch;
  position?: number;
  kin?: string;
  shiShenPosition?: number;
  shiShenBranch?: Branch;
  shiShenLineBranch?: Branch;
  judgement: string;
  explanation: string[];
}

/**
 * 月卦身：阳世从子起、阴世从午起，由初爻顺数至世爻。
 * This is deliberately kept distinct from 世身法; they are not interchangeable.
 */
export function resolveLiuYaoGuaShen(chart?: LiuYaoChart): LiuYaoGuaShenReport {
  const methodLabel = "月卦身法（《卜筮正宗》《卜筮全书》通行口诀）";
  if (!chart) {
    return {
      version: "liuyao-gua-shen-classical-v2",
      status: "待排",
      methodLabel,
      judgement: "请先完成六爻排盘，系统会自动推算；无需用户选择门派或填写爻位。",
      explanation: ["完成六爻排盘后，系统会按世爻阴阳自动推算月卦身。"]
    };
  }
  const shiLine = chart.lines.find(line => line.position === chart.shiPosition);
  if (!shiLine) {
    return {
      version: "liuyao-gua-shen-classical-v2",
      status: "待排",
      methodLabel,
      judgement: "当前排盘缺少必要的阴阳资料，系统不会猜测卦身；请重新生成卦盘。",
      explanation: ["当前卦盘缺少世爻原始阴阳信息，无法可靠推算月卦身；请检查排盘数据。"]
    };
  }
  const branches = BRANCHES as readonly Branch[];
  if (typeof shiLine.yang !== "boolean") {
    return { version: "liuyao-gua-shen-classical-v2", status: "待排", methodLabel, judgement: "当前排盘未保留世爻阴阳，系统不会猜测卦身；请重新起卦。", explanation: ["缺少原始阴阳资料，无法按传统口诀可靠推算。"] };
  }
  const start = shiLine.yang ? branches.indexOf("子") : branches.indexOf("午");
  const branch = branches[(start + chart.shiPosition - 1) % 12];
  const matchingLine = chart.lines.find(line => line.branch === branch);
  const shiShenPositionByBranch: Record<Branch, number> = {
    "子":1,"午":1,"丑":2,"未":2,"寅":3,"申":3,
    "卯":4,"酉":4,"辰":5,"戌":5,"巳":6,"亥":6
  };
  const shiShenPosition = shiShenPositionByBranch[shiLine.branch as Branch];
  const shiShenLine = chart.lines.find(line => line.position === shiShenPosition);
  const judgement = matchingLine
    ? "宗师判断：卦身落在第" + matchingLine.position + "爻，临" + matchingLine.kin + "，是事情主题的一条辅助线索。该爻" + (matchingLine.changing ? "正在发动，事情主题有变化迹象" : "目前安静，暂未显示主动变化") + "；仍须核对它的月日旺衰、冲合及变爻，再与主用神、世应交叉判断，不能单凭卦身定吉凶。"
    : "月卦身不上卦：事情主题可能暂时不够显露，需结合伏神、月日环境和动变继续查找；不上卦本身不等于坏结果。";
  const masterJudgement = "宗师综合判断：" + judgement + " 另按《卜筮全书》《易隐》世身法，世爻纳支为" + shiLine.branch + "，世身落在第" + shiShenPosition + "爻" + (shiShenLine ? "（" + shiShenLine.branch + "，" + shiShenLine.kin + "）" : "") + "。月卦身看所问事体的辅助线索，世身看世爻所系之身，两法不可混算。最终仍以所问事项的用神为核心，交叉核对世应、旺衰、动变、冲合及空破；卦身不单独决定吉凶。";
  return {
    version: "liuyao-gua-shen-classical-v2",
    status: "已自动推算",
    methodLabel,
    judgement: masterJudgement,
    branch,
    shiShenPosition,
    shiShenBranch: shiLine.branch as Branch,
    ...(shiShenLine ? { shiShenLineBranch: shiShenLine.branch as Branch } : {}),
    ...(matchingLine ? { position: matchingLine.position, kin: matchingLine.kin } : {}),
    explanation: [
      masterJudgement,
      "月卦身：" + branch + (matchingLine ? "，落在本卦第" + matchingLine.position + "爻" : "，本卦不上卦") + "。",
      "世身：" + shiLine.branch + "，按世身口诀落在第" + shiShenPosition + "爻" + (shiShenLine ? "（" + shiShenLine.branch + "爻）" : "") + "。",
      "世爻在第" + chart.shiPosition + "爻，属于" + (shiLine.yang ? "阳爻" : "阴爻") + "持世。",
      (shiLine.yang ? "阳世从子起数" : "阴世从午起数") + "，由初爻顺数至世爻，月卦身为" + branch + "。",
      matchingLine
        ? "卦身地支出现在本卦第" + matchingLine.position + "爻，临" + matchingLine.kin + "；需再结合旺衰、六神、动变及所问事项判断，不可单凭卦身定吉凶。"
        : "卦身地支未直接出现在本卦六爻，属于卦身不上卦；仍须结合日月旺衰、伏神与全卦证据，不可单凭不上卦断凶。",
      "本次采用古籍通行的月卦身法。世身是另一套取法，不能把两者混作同一结果。"
    ]
  };
}
