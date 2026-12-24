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

test("moving line reports transformed element generating original as 回头生", () => {
  const result=analyzeLiuYaoDynamics(chart("辰","土","午","火"));
  assert.equal(result.lines[0].effect,"回头生");
});
test("moving line reports transformed element controlling original as 回头克", () => {
  const result=analyzeLiuYaoDynamics(chart("申","金","午","火"));
  assert.equal(result.lines[0].effect,"回头克");
});
test("moving line distinguishes original generating transformed as 化泄", () => {
  const result=analyzeLiuYaoDynamics(chart("寅","木","巳","火"));
  assert.equal(result.lines[0].effect,"化泄");
});
test("moving line also reports branch clash independently", () => {
  const result=analyzeLiuYaoDynamics(chart("子","水","午","火"));
  assert.equal(result.lines[0].effect,"回头克");
  assert.deepEqual(result.lines[0].branchRelations,["六冲"]);
});
test("static lines are not reported as moving lines", () => {
  const result=analyzeLiuYaoDynamics({lines:[{position:1,branch:"子",element:"水",changing:false} as any]});
  assert.equal(result.movingLineCount,0);
});
test("incomplete transformed Na Jia is rejected", () => {
  assert.throws(()=>analyzeLiuYaoDynamics({lines:[{position:1,branch:"子",element:"水",changing:true} as any]}),/缺少变出纳甲/);
});
