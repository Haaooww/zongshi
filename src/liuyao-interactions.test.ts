import test from "node:test";
import assert from "node:assert/strict";
import { auditLiuYaoInteractions } from "./liuyao-interactions";
import type { LiuYaoChart } from "./liuyao";

function chart():Pick<LiuYaoChart,"lines"> {
 const branches=["子","午","丑","未","寅","亥"] as const;
 const elements=["水","火","土","土","木","水"] as const;
 return {lines:branches.map((branch,index)=>({
  position:index+1,stem:"甲",branch,element:elements[index],kin:"兄弟" as const,
  shi:index===0,ying:index===3,changing:index===1,void:index===0,
  ...(index===1?{changedStem:"甲",changedBranch:"子",changedElement:"水"}:{})
 }))};
}
test("records line-line, month/day and original-changed relation candidates",()=>{
 const report=auditLiuYaoInteractions(chart(),"丑","午");
 assert.ok(report.candidates.some(item=>item.source==="爻与爻"&&item.relation==="六冲"));
 assert.ok(report.candidates.some(item=>item.source==="爻与月建"));
 assert.ok(report.candidates.some(item=>item.source==="本爻与变爻"));
 assert.ok(report.candidates.every(item=>item.status==="待条件裁定"));
});
test("rejects invalid branch and incomplete chart",()=>{
 assert.throws(()=>auditLiuYaoInteractions(chart(),"未知","午"),/月建/);
 assert.throws(()=>auditLiuYaoInteractions({lines:[]},"丑","午"),/六爻资料/);
});
