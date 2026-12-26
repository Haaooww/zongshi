export interface CaseOutcomeEntry {
  value:string;
  recordedAt:string;
}
export interface CaseLifecycleRecord {
  id:string;
  createdAt:string;
  prediction:string;
  outcome?:string;
  outcomeAt?:string;
  outcomeHistory?:CaseOutcomeEntry[];
}
/** Appends a review entry without changing the original prediction or snapshot. */
export function recordCaseOutcome<T extends CaseLifecycleRecord>(
  item:T, outcome:string, recordedAt:string
):T {
  if(!outcome.trim()) throw new Error("实际结果不能为空");
  const created=Date.parse(item.createdAt), at=Date.parse(recordedAt);
  if(!Number.isFinite(created)||!Number.isFinite(at)) throw new Error("案例登记时间或复盘时间无效");
  if(at<created) throw new Error("复盘时间不得早于预测登记时间");
  const history=[...(item.outcomeHistory??[])];
  history.push({value:outcome.trim(),recordedAt});
  return {...item,outcome:outcome.trim(),outcomeAt:recordedAt,outcomeHistory:history};
}
