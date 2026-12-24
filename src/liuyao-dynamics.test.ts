import test from "node:test";
import assert from "node:assert/strict";
import { analyzeLiuYaoDynamics } from "./liuyao-dynamics";
import type { LiuYaoChart } from "./liuyao";

function chart(originalBranch:string, originalElement:string, changedBranch:string, changedElement:string): LiuYaoChart {
  return { lines:[{
    position:1,stem:"甲",branch:originalBranch,element:originalElement,kin:"妻财",
    shi:false,ying:false,changing:true,changedStem:"乙",changedBranch,changedElement,changedKin:"兄弟"
  } as any] } as LiuYaoChart;
}

test("transformed element generating original is 回头生", () => {
  assert.equal(analyzeLiuYaoDynamics(chart("辰","土","午","火")).lines[0].effect,"回头生");
});
test("transformed element controlling original is 回头克", () => {
  assert.equal(analyzeLiuYaoDynamics(chart("申","金","午","火")).lines[0].effect,"回头克");
});
test("original generating transformed is 化泄", () => {
  assert.equal(analyzeLiuYaoDynamics(chart("寅","木","巳","火")).lines[0].effect,"化泄");
});
test("original controlling transformed is 化制 and branch clash is reported independently", () => {
  const result=analyzeLiuYaoDynamics(chart("子","水","午","火"));
  assert.equal(result.lines[0].effect,"化制");
  assert.deepEqual(result.lines[0].branchRelations,["六冲"]);
});
test("static lines are not reported as moving lines", () => {
  const result=analyzeLiuYaoDynamics({lines:[{position:1,branch:"子",element:"水",changing:false} as any]});
  assert.equal(result.movingLineCount,0);
});
test("incomplete transformed Na Jia is rejected", () => {
  assert.throws(()=>analyzeLiuYaoDynamics({lines:[{position:1,branch:"子",element:"水",changing:true} as any]}),/缺少变出纳甲/);
});
