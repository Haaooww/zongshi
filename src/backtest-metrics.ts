export interface BacktestSample {
  id: string;
  registeredAt: string;
  predictionAt: string;
  outcomeAt: string;
  predictedProbability: number;
  outcome: boolean;
}
export interface BacktestMetrics {
  sampleCount: number;
  accuracyAtHalf: number;
  meanPredictedProbability: number;
  observedEventRate: number;
  brierScore: number;
  logLoss: number;
  baselineBrierScore: number;
  skillVsClimatology: number;
  calibrationBins: Array<{ range: string; count: number; meanForecast: number; observedRate: number }>;
  ruleVersion: "binary-forecast-backtest-metrics-v1";
  warnings: string[];
}
function timestamp(value:string,label:string):number {
  const parsed=Date.parse(value);
  if(!Number.isFinite(parsed)) throw new Error(label+"必须是有效 ISO 日期时间");
  return parsed;
}
/** Scores preregistered binary forecasts; lower Brier/log loss is better. */
export function evaluateBinaryBacktest(samples:readonly BacktestSample[]):BacktestMetrics {
  if(!samples.length) throw new Error("至少需要一条已登记预测样本");
  const ids=new Set<string>();
  for(const sample of samples) {
    if(!sample.id.trim()||ids.has(sample.id)) throw new Error("样本 ID 必须非空且唯一");
    ids.add(sample.id);
    const registered=timestamp(sample.registeredAt,"登记时间");
    const predicted=timestamp(sample.predictionAt,"预测时间");
    const outcome=timestamp(sample.outcomeAt,"结果时间");
    if(predicted<registered) throw new Error("预测时间不得早于登记时间");
    if(outcome<predicted) throw new Error("结果时间不得早于预测时间，防止事后预测");
    if(!Number.isFinite(sample.predictedProbability)||sample.predictedProbability<0||sample.predictedProbability>1) throw new Error("预测概率必须在 0 至 1 之间");
    if(typeof sample.outcome!=="boolean") throw new Error("结果必须为布尔值");
  }
  const n=samples.length;
  const eventRate=samples.filter(s=>s.outcome).length/n;
  const meanForecast=samples.reduce((sum,s)=>sum+s.predictedProbability,0)/n;
  const brier=samples.reduce((sum,s)=>sum+(s.predictedProbability-(s.outcome?1:0))**2,0)/n;
  const eps=1e-15;
  const logLoss=samples.reduce((sum,s)=>{
    const p=Math.min(1-eps,Math.max(eps,s.predictedProbability));
    return sum-(s.outcome?Math.log(p):Math.log(1-p));
  },0)/n;
  const baselineBrier=samples.reduce((sum,s)=>sum+(eventRate-(s.outcome?1:0))**2,0)/n;
  const bins=Array.from({length:5},(_,i)=>{
    const low=i*0.2, high=(i+1)*0.2;
    const members=samples.filter(s=>s.predictedProbability>=low&&(i===4?s.predictedProbability<=high:s.predictedProbability<high));
    return {
      range:`${low.toFixed(1)}–${high.toFixed(1)}`,
      count:members.length,
      meanForecast:members.length?members.reduce((sum,s)=>sum+s.predictedProbability,0)/members.length:0,
      observedRate:members.length?members.filter(s=>s.outcome).length/members.length:0
    };
  });
  return {
    sampleCount:n,
    accuracyAtHalf:samples.filter(s=>(s.predictedProbability>=0.5)===s.outcome).length/n,
    meanPredictedProbability:meanForecast,
    observedEventRate:eventRate,
    brierScore:brier,
    logLoss,
    baselineBrierScore:baselineBrier,
    skillVsClimatology:baselineBrier===0?0:1-brier/baselineBrier,
    calibrationBins:bins,
    ruleVersion:"binary-forecast-backtest-metrics-v1",
    warnings:[
      "该模块只计算用户预先登记的二元概率预测指标，不验证术数理论本身。",
      "样本选择偏差、标签质量、预测时间窗及数据泄漏仍需独立审计。",
      "样本量较小时指标波动很大；必须同时报告样本数、基准和分层结果。"
    ]
  };
}
