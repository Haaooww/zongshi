import { BRANCHES, branchGroupRelations, branchPairRelations, type Branch, type BranchRelation } from "./five-elements";
import type { LiuYaoChart } from "./liuyao";

export type LiuYaoBranchNodeKind = "本卦爻" | "变爻" | "月建" | "日辰";
export interface LiuYaoBranchNode {
  id: string;
  kind: LiuYaoBranchNodeKind;
  label: string;
  branch: Branch;
  position?: number;
}
export interface LiuYaoBranchPair {
  left: LiuYaoBranchNode;
  right: LiuYaoBranchNode;
  relations: BranchRelation[];
}
export interface LiuYaoBranchGroup {
  relation: "三合" | "三会" | "三刑";
  branches: readonly Branch[];
  members: LiuYaoBranchNode[];
}
export interface LiuYaoBranchNetworkReport {
  ruleVersion: "liuyao-branch-network-v1";
  nodes: LiuYaoBranchNode[];
  pairs: LiuYaoBranchPair[];
  groups: LiuYaoBranchGroup[];
  notes: string[];
}
export interface LiuYaoBranchNetworkOptions {
  monthBranch?: string;
  dayBranch?: string;
  includeChangedLines?: boolean;
}

function asBranch(value: string, label: string): Branch {
  if (!(BRANCHES as readonly string[]).includes(value)) throw new Error(label + "必须是有效地支");
  return value as Branch;
}

/**
 * Builds an auditable branch-interaction network for original lines, optional
 * transformed lines, month construction and day branch. It reports symbolic
 * pair/group correspondences only; it does not decide whether a combination
 * transforms, is broken, is useful, or produces an auspicious result.
 */
export function analyzeLiuYaoBranchNetwork(
  chart: Pick<LiuYaoChart, "lines">,
  options: LiuYaoBranchNetworkOptions = {}
): LiuYaoBranchNetworkReport {
  const positions = new Set<number>();
  const nodes: LiuYaoBranchNode[] = [];
  for (const line of chart.lines) {
    if (!Number.isInteger(line.position) || line.position < 1 || line.position > 6) {
      throw new Error("爻位必须是 1 至 6");
    }
    if (positions.has(line.position)) throw new Error("爻位不可重复：" + line.position);
    positions.add(line.position);
    nodes.push({
      id: "original-" + line.position,
      kind: "本卦爻",
      label: "本卦第" + line.position + "爻",
      branch: asBranch(line.branch, "本卦爻支"),
      position: line.position
    });
    if (options.includeChangedLines && line.changing) {
      if (!line.changedBranch) throw new Error("动爻缺少变爻地支：" + line.position);
      nodes.push({
        id: "changed-" + line.position,
        kind: "变爻",
        label: "变卦第" + line.position + "爻",
        branch: asBranch(line.changedBranch, "变爻地支"),
        position: line.position
      });
    }
  }
  if (positions.size !== 6) throw new Error("六爻资料必须包含完整六个爻位");
  if (options.monthBranch !== undefined) {
    nodes.push({ id: "month", kind: "月建", label: "月建", branch: asBranch(options.monthBranch, "月建") });
  }
  if (options.dayBranch !== undefined) {
    nodes.push({ id: "day", kind: "日辰", label: "日辰", branch: asBranch(options.dayBranch, "日辰") });
  }

  const pairs: LiuYaoBranchPair[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const relations = branchPairRelations(nodes[i].branch, nodes[j].branch);
      if (relations.length) pairs.push({ left: nodes[i], right: nodes[j], relations });
    }
  }

  const uniqueBranches = [...new Set(nodes.map(node => node.branch))];
  const groups = branchGroupRelations(uniqueBranches).map(group => ({
    relation: group.relation,
    branches: group.group,
    members: nodes.filter(node => group.group.includes(node.branch))
  }));

  return {
    ruleVersion: "liuyao-branch-network-v1",
    nodes,
    pairs,
    groups,
    notes: [
      "本报告只识别所列地支之间已编码的六合、六冲、六害、六破、自刑、子卯刑及完整三合、三会、三刑组合。",
      "本卦爻、变爻、月建、日辰作为不同来源节点保留；相同地支可有多个来源，不会合并其爻位身份。",
      "关系成立不等于合化、冲散或吉凶；仍须结合旺衰、动静、空破、用神、流派及具体占事判断。",
      "三合、三会、三刑组局要求所需地支齐全；缺一不报完整成局。"
    ]
  };
}
