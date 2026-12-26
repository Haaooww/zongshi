import type { BaziCaseSnapshot } from "./bazi-case-snapshot";

export interface BaziCaseOutcome {
  id:string;
  recordedAt:string;
  result:string;
  evidence:string;
  confidence:"已核实"|"部分核实"|"主观反馈";
}
export interface BaziCaseRecord {
  snapshot:BaziCaseSnapshot;
  outcomes:BaziCaseOutcome[];
  status:"待复盘"|"已有复盘";
}
/** Appends outcomes without mutating the original birth chart or pre-registered reading. */
export function appendBaziCaseOutcome(record:BaziCaseRecord,outcome:BaziCaseOutcome):BaziCaseRecord {
  if(!outcome.id.trim()||Number.isNaN(Date.parse(outcome.recordedAt))) throw new Error("复盘编号或时间无效");
  if(!outcome.result.trim()) throw new Error("请填写实际结果");
  if(!outcome.evidence.trim()) throw new Error("请填写可核实依据或说明为何没有客观证据");
  return {...record,outcomes:[...record.outcomes,{...outcome}],status:"已有复盘"};
}
