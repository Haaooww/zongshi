import test from "node:test";
import assert from "node:assert/strict";
import { evaluateBinaryBacktest } from "./backtest-metrics";
const base={registeredAt:"2026-01-01T00:00:00Z",predictionAt:"2026-01-01T00:01:00Z",outcomeAt:"2026-02-01T00:00:00Z"};
test("computes forecast scores and calibration bins",()=>{
 const report=evaluateBinaryBacktest([
  {...base,id:"a",predictedProbability:0.9,outcome:true},
  {...base,id:"b",predictedProbability:0.1,outcome:false}
 ]);
 assert.equal(report.sampleCount,2);
 assert.equal(report.accuracyAtHalf,1);
 assert.ok(report.brierScore<0.02);
 assert.equal(report.observedEventRate,0.5);
 assert.equal(report.calibrationBins.reduce((s,b)=>s+b.count,0),2);
});
test("rejects hindsight and duplicate or invalid samples",()=>{
 assert.throws(()=>evaluateBinaryBacktest([{...base,id:"x",registeredAt:"2026-02-01T00:00:00Z",predictedProbability:0.8,outcome:true}]));
 assert.throws(()=>evaluateBinaryBacktest([{...base,id:"x",predictedProbability:1.1,outcome:true}]));
 assert.throws(()=>evaluateBinaryBacktest([{...base,id:"x",predictedProbability:0.5,outcome:true},{...base,id:"x",predictedProbability:0.5,outcome:false}]));
});
